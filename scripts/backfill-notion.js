import { execSync } from 'child_process';

const NOTION_TOKEN = process.env.NOTION_TOKEN;
const DATABASE_ID = '3b0f9314-d1f7-80e9-855d-eafc17587571';
const FIREBASE_PROJECT = 'genba-d778a';

if (!NOTION_TOKEN) {
  console.error('Set NOTION_TOKEN environment variable before running.');
  process.exit(1);
}

const PILLAR_OPTIONS = {
  leading_self: 'Leading Self',
  leading_others: 'Leading the Tribe',
  leading_problem_solving: 'Leading Through Problem-Solving',
  leading_culture_change: 'Leading Organisational Culture Change',
};

const NOTION_HEADERS = {
  Authorization: `Bearer ${NOTION_TOKEN}`,
  'Notion-Version': '2022-06-28',
  'Content-Type': 'application/json',
};

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getGcloudToken() {
  return execSync('gcloud auth print-access-token', { encoding: 'utf8' }).trim();
}

async function notionRequest(path, { method = 'GET', body } = {}) {
  const res = await fetch(`https://api.notion.com/v1${path}`, {
    method,
    headers: NOTION_HEADERS,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Notion API ${method} ${path} failed: ${res.status} ${text}`);
  }
  return res.json();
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
  if (field.integerValue !== undefined) return field.integerValue;
  if (field.doubleValue !== undefined) return String(field.doubleValue);
  if (field.booleanValue !== undefined) return String(field.booleanValue);
  if (field.timestampValue) return field.timestampValue;
  return '';
}

function getNumberValue(field) {
  if (!field) return null;
  if (field.doubleValue !== undefined) return field.doubleValue;
  if (field.integerValue !== undefined) return parseFloat(field.integerValue);
  return null;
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

function parseTeamSize(raw) {
  if (!raw && raw !== 0) return '';
  const t = String(raw).toLowerCase().replace(/\s/g, '');
  if (t.includes('1-10') || t.includes('1to10') || t === '1_10' || t.includes('small')) return '1-10';
  if (t.includes('10-20') || t.includes('10to20') || t === '10_20' || t.includes('medium')) return '10-20';
  if (t.includes('20+') || t.includes('morethan20') || t.includes('large') || (parseInt(raw, 10) >= 20)) return '20+';
  if (parseInt(raw, 10) > 0 && parseInt(raw, 10) <= 10) return '1-10';
  if (parseInt(raw, 10) > 10 && parseInt(raw, 10) <= 20) return '10-20';
  if (parseInt(raw, 10) > 20) return '20+';
  return '';
}

function parseFirestoreDoc(doc) {
  const id = doc.name.split('/').pop();
  const f = doc.fields || {};
  const profiling = getMapValue(f.profiling);
  const pillarScores = getMapValue(f.pillarScores);
  const type = profiling?.preferredSolution || 'individual';
  const isCorporate = type === 'corporate';

  let strongest = '';
  let growth = '';
  if (pillarScores && Object.keys(pillarScores).length) {
    const entries = Object.entries(pillarScores)
      .map(([k, v]) => ({ key: k, score: typeof v === 'number' ? v : parseFloat(v) || 0 }));
    entries.sort((a, b) => b.score - a.score);
    strongest = PILLAR_OPTIONS[entries[0].key] || '';
    growth = PILLAR_OPTIONS[entries[entries.length - 1].key] || '';
  }

  const tags = ['genba-assessment-completed'];
  if (isCorporate) tags.push('genba-corporate');
  else tags.push('genba-individual');

  const dateSubmitted = f.createdAt?.timestampValue
    ? f.createdAt.timestampValue.replace(/\.\d{3,}Z$/, 'Z')
    : null;

  return {
    name: getStringValue(f.name).trim() || 'Unknown',
    email: getStringValue(f.email).trim().toLowerCase(),
    type,
    company: profiling?.company || '',
    country: profiling?.country || '',
    teamSize: parseTeamSize(profiling?.teamSize),
    overallScore: getNumberValue(f.overallScore),
    strongestPillar: strongest,
    growthPillar: growth,
    convertKitTags: tags,
    status: 'new',
    nextAction: isCorporate ? 'book demo' : 'send enrolment email',
    assignedTo: null,
    assessmentId: id,
    dateSubmitted,
    notes: `Backfilled from Firestore assessment ${id}. Type: ${isCorporate ? 'corporate' : 'individual'}.`,
  };
}

async function updateDatabaseSchema() {
  const properties = {
    Email: { email: {} },
    Type: {
      select: {
        options: [
          { name: 'individual', color: 'blue' },
          { name: 'corporate', color: 'green' },
        ],
      },
    },
    Company: { rich_text: {} },
    Country: { rich_text: {} },
    'Team Size': {
      select: {
        options: [
          { name: '1-10', color: 'gray' },
          { name: '10-20', color: 'gray' },
          { name: '20+', color: 'gray' },
        ],
      },
    },
    'Overall Score': { number: { format: 'number' } },
    'Strongest Pillar': {
      select: {
        options: [
          { name: 'Leading Self', color: 'blue' },
          { name: 'Leading the Tribe', color: 'green' },
          { name: 'Leading Through Problem-Solving', color: 'purple' },
          { name: 'Leading Organisational Culture Change', color: 'yellow' },
        ],
      },
    },
    'Growth Pillar': {
      select: {
        options: [
          { name: 'Leading Self', color: 'blue' },
          { name: 'Leading the Tribe', color: 'green' },
          { name: 'Leading Through Problem-Solving', color: 'purple' },
          { name: 'Leading Organisational Culture Change', color: 'yellow' },
        ],
      },
    },
    'ConvertKit Tags': {
      multi_select: {
        options: [
          { name: 'genba-assessment-completed', color: 'orange' },
          { name: 'genba-individual', color: 'blue' },
          { name: 'genba-corporate', color: 'green' },
        ],
      },
    },
    Status: {
      select: {
        options: [
          { name: 'new', color: 'gray' },
          { name: 'emailed', color: 'blue' },
          { name: 'enrolled', color: 'green' },
          { name: 'demo booked', color: 'yellow' },
          { name: 'no response', color: 'red' },
          { name: 'closed', color: 'brown' },
        ],
      },
    },
    'Next Action': {
      select: {
        options: [
          { name: 'send enrolment email', color: 'blue' },
          { name: 'book demo', color: 'green' },
          { name: 'follow up', color: 'yellow' },
          { name: 'none', color: 'gray' },
        ],
      },
    },
    'Assigned To': { people: {} },
    'Assessment ID': { rich_text: {} },
    'Date Submitted': { date: {} },
    Notes: { rich_text: {} },
  };

  await notionRequest(`/databases/${DATABASE_ID}`, {
    method: 'PATCH',
    body: { properties },
  });
  console.log('Notion database schema updated with all required properties.');
}

function buildNotionProperties(record) {
  const props = {
    Name: { title: [{ text: { content: record.name } }] },
  };
  if (record.email) props.Email = { email: record.email };
  if (record.type) props.Type = { select: { name: record.type } };
  if (record.company) props.Company = { rich_text: [{ text: { content: record.company } }] };
  if (record.country) props.Country = { rich_text: [{ text: { content: record.country } }] };
  if (record.teamSize) props['Team Size'] = { select: { name: record.teamSize } };
  if (record.overallScore !== null) props['Overall Score'] = { number: record.overallScore };
  if (record.strongestPillar) props['Strongest Pillar'] = { select: { name: record.strongestPillar } };
  if (record.growthPillar) props['Growth Pillar'] = { select: { name: record.growthPillar } };
  if (record.convertKitTags?.length) {
    props['ConvertKit Tags'] = { multi_select: record.convertKitTags.map(name => ({ name })) };
  }
  if (record.status) props.Status = { select: { name: record.status } };
  if (record.nextAction) props['Next Action'] = { select: { name: record.nextAction } };
  if (record.assignedTo) props['Assigned To'] = { people: [{ id: record.assignedTo }] };
  if (record.assessmentId) props['Assessment ID'] = { rich_text: [{ text: { content: record.assessmentId } }] };
  if (record.dateSubmitted) props['Date Submitted'] = { date: { start: record.dateSubmitted } };
  if (record.notes) props.Notes = { rich_text: [{ text: { content: record.notes } }] };
  return props;
}

async function loadExistingNotionPagesByEmail() {
  const map = new Map();
  let nextCursor;
  do {
    const data = await notionRequest(`/databases/${DATABASE_ID}/query`, {
      method: 'POST',
      body: nextCursor ? { start_cursor: nextCursor } : {},
    });
    for (const page of data.results || []) {
      const emailProp = page.properties?.Email?.email;
      if (emailProp) {
        map.set(emailProp.toLowerCase(), page.id);
      }
    }
    nextCursor = data.next_cursor;
    if (nextCursor) await sleep(350);
  } while (nextCursor);
  return map;
}

async function main() {
  console.log('Updating Notion database schema...');
  await updateDatabaseSchema();

  console.log('Loading existing Notion pages...');
  const existingByEmail = await loadExistingNotionPagesByEmail();
  console.log(`Found ${existingByEmail.size} existing pages.`);

  console.log('Fetching assessments from Firestore...');
  const docs = await fetchFirestoreAssessments();
  console.log(`Found ${docs.length} Firestore assessment documents.`);

  // Group by email and keep the most recent submission per person
  const byEmail = new Map();
  for (const doc of docs) {
    const record = parseFirestoreDoc(doc);
    if (!record.email) continue;
    const existing = byEmail.get(record.email);
    if (!existing || (record.dateSubmitted && record.dateSubmitted > existing.dateSubmitted)) {
      byEmail.set(record.email, record);
    }
  }

  const records = Array.from(byEmail.values());
  console.log(`Backfilling ${records.length} unique assessment takers...`);

  let created = 0;
  let updated = 0;
  let errors = 0;

  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    const pageId = existingByEmail.get(record.email);
    const properties = buildNotionProperties(record);

    try {
      if (pageId) {
        await notionRequest(`/pages/${pageId}`, { method: 'PATCH', body: { properties } });
        updated++;
      } else {
        await notionRequest('/pages', {
          method: 'POST',
          body: {
            parent: { database_id: DATABASE_ID },
            properties,
          },
        });
        created++;
      }
      console.log(`${i + 1}/${records.length}: ${record.email} — ${pageId ? 'updated' : 'created'}`);
    } catch (err) {
      console.error(`Failed for ${record.email}: ${err.message}`);
      errors++;
    }

    if (i < records.length - 1) await sleep(400); // stay within Notion rate limits
  }

  console.log('\nDone.');
  console.log(`Created: ${created}`);
  console.log(`Updated: ${updated}`);
  console.log(`Errors:  ${errors}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
