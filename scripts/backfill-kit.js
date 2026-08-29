import { execSync } from 'child_process';

const KIT_API_KEY = process.env.KIT_API_KEY;
const KIT_BASE_URL = 'https://api.kit.com';
const FIREBASE_PROJECT = 'genba-d778a';
const KIT_TAG_NAMES = {
  completed: 'genba-assessment-completed',
  individual: 'genba-individual',
  corporate: 'genba-corporate'
};

if (!KIT_API_KEY) {
  console.error('Set KIT_API_KEY environment variable before running.');
  process.exit(1);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getGcloudToken() {
  return execSync('gcloud auth print-access-token', { encoding: 'utf8' }).trim();
}

async function fetchFirestoreAssessments() {
  const token = getGcloudToken();
  const all = [];
  let pageToken;
  const pageSize = 1000;
  while (true) {
    let url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT}/databases/(default)/documents/assessments?pageSize=${pageSize}`;
    if (pageToken) url += `&pageToken=${encodeURIComponent(pageToken)}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Firestore list failed: ${res.status} ${text}`);
    }
    const data = await res.json();
    if (data.documents) all.push(...data.documents);
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return all;
}

function getStringValue(field) {
  if (!field) return '';
  if (field.stringValue !== undefined) return field.stringValue;
  if (field.integerValue !== undefined) return String(field.integerValue);
  if (field.doubleValue !== undefined) return String(field.doubleValue);
  if (field.booleanValue !== undefined) return String(field.booleanValue);
  return '';
}

function getMapValue(field) {
  if (!field || !field.mapValue || !field.mapValue.fields) return {};
  const map = {};
  for (const [k, v] of Object.entries(field.mapValue.fields)) {
    if (v.stringValue !== undefined) map[k] = v.stringValue;
    else if (v.integerValue !== undefined) map[k] = parseInt(v.integerValue, 10);
    else if (v.doubleValue !== undefined) map[k] = v.doubleValue;
    else if (v.mapValue) map[k] = getMapValue(v);
    else map[k] = v;
  }
  return map;
}

function parseFirestoreDoc(doc) {
  const f = doc.fields || {};
  const profiling = getMapValue(f.profiling);
  return {
    name: getStringValue(f.name).trim() || 'Unknown',
    email: getStringValue(f.email).trim().toLowerCase(),
    preferredSolution: profiling?.preferredSolution || 'individual',
    company: profiling?.company || '',
    country: profiling?.country || '',
    teamSize: profiling?.teamSize || '',
    createdAt: f.createdAt?.timestampValue || null,
  };
}

function getKitHeaders() {
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Kit-Api-Key': KIT_API_KEY
  };
}

async function kitRequest(path, options = {}) {
  const res = await fetch(`${KIT_BASE_URL}${path}`, {
    ...options,
    headers: { ...getKitHeaders(), ...(options.headers || {}) }
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Kit API error ${res.status} for ${path}: ${text.slice(0, 500)}`);
  }
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

async function ensureKitTags() {
  const listRes = await kitRequest('/v4/tags?per_page=1000');
  const existingByName = new Map();
  for (const tag of listRes.tags || []) {
    existingByName.set(tag.name, tag.id);
  }

  for (const [key, name] of Object.entries(KIT_TAG_NAMES)) {
    if (!existingByName.has(name)) {
      try {
        const createRes = await kitRequest('/v4/tags', {
          method: 'POST',
          body: JSON.stringify({ name })
        });
        if (createRes.tag) {
          existingByName.set(createRes.tag.name, createRes.tag.id);
        }
      } catch (err) {
        console.error(`Failed to create tag ${name}:`, err.message);
      }
      await sleep(200);
    }
  }

  const cache = {};
  for (const [key, name] of Object.entries(KIT_TAG_NAMES)) {
    cache[key] = existingByName.get(name);
  }
  return cache;
}

async function syncToKit(record, tags) {
  const routingTagKey = record.preferredSolution === 'corporate' ? 'corporate' : 'individual';
  const tagIds = [tags.completed, tags[routingTagKey]].filter(Boolean);

  const firstName = record.name ? record.name.trim().split(/\s+/)[0] : '';
  const fields = {};
  if (record.preferredSolution) fields.preferred_solution = String(record.preferredSolution);
  if (record.company) fields.company = String(record.company);
  if (record.country) fields.country = String(record.country);
  if (record.teamSize) fields.team_size = String(record.teamSize);

  // Upsert subscriber
  await kitRequest('/v4/subscribers', {
    method: 'POST',
    body: JSON.stringify({
      email_address: record.email,
      first_name: firstName || null,
      state: 'active',
      fields
    })
  });

  for (const tagId of tagIds) {
    try {
      await kitRequest(`/v4/tags/${tagId}/subscribers`, {
        method: 'POST',
        body: JSON.stringify({ email_address: record.email })
      });
    } catch (err) {
      console.error(`  Failed to apply tag ${tagId}:`, err.message);
    }
    await sleep(100);
  }
}

async function main() {
  console.log('Ensuring Kit tags exist...');
  const tags = await ensureKitTags();
  console.log('Tags:', tags);

  console.log('Fetching assessments from Firestore...');
  const docs = await fetchFirestoreAssessments();
  console.log(`Found ${docs.length} Firestore assessment documents.`);

  // Group by email and keep the most recent submission per person
  const byEmail = new Map();
  for (const doc of docs) {
    const record = parseFirestoreDoc(doc);
    if (!record.email) continue;
    const existing = byEmail.get(record.email);
    if (!existing || (record.createdAt && record.createdAt > existing.createdAt)) {
      byEmail.set(record.email, record);
    }
  }

  const records = Array.from(byEmail.values());
  console.log(`Backfilling ${records.length} unique assessment takers...`);

  let processed = 0;
  let errors = 0;

  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    try {
      await syncToKit(record, tags);
      processed++;
      console.log(`${i + 1}/${records.length}: ${record.email} — ${record.preferredSolution}`);
    } catch (err) {
      console.error(`Failed for ${record.email}:`, err.message);
      errors++;
    }
    if (i < records.length - 1) await sleep(400);
  }

  console.log('\nDone.');
  console.log(`Processed: ${processed}`);
  console.log(`Errors:    ${errors}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
