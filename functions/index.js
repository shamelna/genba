const functions = require('firebase-functions');
const admin = require('firebase-admin');
const fetch = require('node-fetch');

admin.initializeApp();

// The authorize URL uses sso.teachable.com, so the token endpoint MUST match.
// developers.teachable.com is a separate OAuth system for the Teachable API —
// using it with an SSO authorization code is a mismatch and likely the root cause.
const SSO_TOKEN_URL_TEMPLATE = (schoolId) =>
  `https://sso.teachable.com/secure/${schoolId}/identity/oauth_provider/token`;
const SSO_USERINFO_URL_TEMPLATE = (schoolId) =>
  `https://sso.teachable.com/secure/${schoolId}/identity/oauth_provider/userinfo`;

// Fallback: the developer API token endpoint (kept for backward-compat logging)
const DEV_TOKEN_URL = 'https://developers.teachable.com/v1/current_user/oauth2/token';

// Courses that grant access to the Genba Ikigai app. TEACHABLE_COURSE_IDS may
// carry a comma-separated override; the default admits the full programme and
// the First Ground module because both include companion-app access.
const REQUIRED_COURSE_IDS = new Set(
  String(
    process.env.TEACHABLE_COURSE_IDS ||
    `${process.env.TEACHABLE_COURSE_ID || '2959484'},3034799`
  ).split(',').map((id) => id.trim()).filter(Boolean)
);
const REQUIRED_COURSE_ID = Array.from(REQUIRED_COURSE_IDS)[0] || '2959484';

// Notion integration for tracking assessment takers
const NOTION_TOKEN = process.env.NOTION_TOKEN;
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID;
const NOTION_API_BASE = 'https://api.notion.com/v1';
const NOTION_HEADERS = {
  Authorization: `Bearer ${NOTION_TOKEN}`,
  'Notion-Version': '2022-06-28',
  'Content-Type': 'application/json',
};
const PILLAR_NAME_MAP = {
  leading_self: 'Leading Self',
  leading_others: 'Leading the Tribe',
  leading_problem_solving: 'Leading Through Problem-Solving',
  leading_culture_change: 'Leading Organisational Culture Change',
};

// Collect any course IDs present on a Teachable user/userinfo payload.
function collectCourseIds(obj) {
  const ids = new Set();
  const push = (v) => { if (v !== undefined && v !== null && v !== '') ids.add(String(v)); };
  const scan = (arr) => {
    if (!Array.isArray(arr)) return;
    for (const c of arr) {
      if (c == null) continue;
      if (typeof c === 'object') push(c.course_id ?? c.id ?? c.courseId);
      else push(c);
    }
  };
  if (obj && typeof obj === 'object') {
    scan(obj.courses);
    scan(obj.enrollments);
    scan(obj.enrolled_courses);
    scan(obj.course_ids);
  }
  return ids;
}

// Determine whether a Teachable user is enrolled in REQUIRED_COURSE_ID.
// Returns { ok: boolean, reason: string }.
//   1. Use enrolment data embedded in the userinfo payload if present (no extra call).
//   2. Else, if TEACHABLE_API_KEY is configured, look the user up via the Admin API.
//   3. Else (cannot verify, no API key) allow but log — so existing logins aren't
//      silently broken. Set TEACHABLE_API_KEY to actually enforce the gate.
async function checkCourseEnrolment(userData, email, teachableId) {
  const hasRequiredCourse = (ids) => Array.from(ids).some((id) => REQUIRED_COURSE_IDS.has(String(id)));
  let resolvedUserId = null;

  // 1) Enrolment embedded in userinfo
  const embedded = collectCourseIds(userData);
  if (embedded.size > 0) {
    const ok = hasRequiredCourse(embedded);
    return { ok, reason: ok ? 'embedded' : 'embedded-not-enrolled', resolvedUserId: teachableId || null };
  }

  // 2) Teachable Admin API lookup
  const apiKey = process.env.TEACHABLE_API_KEY;
  if (apiKey) {
    try {
      let userId = teachableId;
      if (!userId && email) {
        const ures = await fetch(
          `https://developers.teachable.com/v1/users?email=${encodeURIComponent(email)}`,
          { headers: { apiKey, accept: 'application/json' } }
        );
        if (ures.ok) {
          const ujson = await ures.json();
          const u = (ujson.users || ujson.data || [])[0];
          userId = u && String(u.id || u.user_id || '');
        }
      }
      resolvedUserId = userId || null;
      if (userId) {
        const res = await fetch(`https://developers.teachable.com/v1/users/${userId}`, {
          headers: { apiKey, accept: 'application/json' },
        });
        if (res.ok) {
          const json = await res.json();
          const ids = collectCourseIds(json.user || json);
          const ok = hasRequiredCourse(ids);
          return { ok, reason: ok ? 'admin-api' : 'admin-api-not-enrolled', resolvedUserId };
        }
        console.warn(`[enrolment] admin API user lookup failed status=${res.status}`);
      } else {
        console.warn('[enrolment] could not resolve a Teachable user id for admin lookup');
      }
    } catch (e) {
      console.warn('[enrolment] admin API error:', e.message);
    }
    // API key configured but lookup indeterminate → fail closed for safety.
    return { ok: false, reason: 'admin-api-indeterminate', resolvedUserId };
  }

  // 3) No way to verify enrolment and no API key configured.
  console.warn('[enrolment] cannot verify enrolment and no TEACHABLE_API_KEY set — allowing sign-in');
  return { ok: true, reason: 'unverified-allow', resolvedUserId: null };
}

function parseTeamSizeForNotion(raw) {
  if (!raw && raw !== 0) return '';
  const t = String(raw).toLowerCase().replace(/\s/g, '');
  if (t.includes('1-10') || t.includes('1to10') || t === '1_10' || t.includes('small')) return '1-10';
  if (t.includes('10-20') || t.includes('10to20') || t === '10_20' || t.includes('medium')) return '10-20';
  if (t.includes('20+') || t.includes('morethan20') || t.includes('large') || (parseInt(raw, 10) >= 20)) return '20+';
  const n = parseInt(raw, 10);
  if (n > 0 && n <= 10) return '1-10';
  if (n > 10 && n <= 20) return '10-20';
  if (n > 20) return '20+';
  return '';
}

async function notionRequest(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${NOTION_API_BASE}${path}`, {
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

async function findNotionPageByEmail(email) {
  try {
    const data = await notionRequest(`/databases/${NOTION_DATABASE_ID}/query`, {
      method: 'POST',
      body: {
        filter: {
          property: 'Email',
          email: { equals: email },
        },
      },
    });
    return data.results?.[0]?.id || null;
  } catch (e) {
    console.error('[notion] find page error:', e.message);
    return null;
  }
}

function buildNotionPropertiesForAssessment({
  name,
  email,
  profiling,
  overallScore,
  pillarScores,
  assessmentId,
  createdAt,
  status,
  nextAction,
}) {
  const type = profiling?.preferredSolution || 'individual';
  const isCorporate = type === 'corporate';
  const company = profiling?.company || '';
  const country = profiling?.country || '';
  const teamSize = parseTeamSizeForNotion(profiling?.teamSize);
  const tags = ['genba-assessment-completed'];
  if (isCorporate) tags.push('genba-corporate');
  else tags.push('genba-individual');

  let strongest = '';
  let growth = '';
  if (pillarScores && typeof pillarScores === 'object' && Object.keys(pillarScores).length) {
    const entries = Object.entries(pillarScores)
      .map(([k, v]) => ({ key: k, score: typeof v === 'number' ? v : parseFloat(v) || 0 }))
      .sort((a, b) => b.score - a.score);
    if (entries.length) {
      strongest = PILLAR_NAME_MAP[entries[0].key] || '';
      growth = PILLAR_NAME_MAP[entries[entries.length - 1].key] || '';
    }
  }

  const props = {
    Name: { title: [{ text: { content: name || 'Unknown' } }] },
  };
  if (email) props.Email = { email };
  if (type) props.Type = { select: { name: type } };
  if (company) props.Company = { rich_text: [{ text: { content: company } }] };
  if (country) props.Country = { rich_text: [{ text: { content: country } }] };
  if (teamSize) props['Team Size'] = { select: { name: teamSize } };
  if (overallScore !== null && overallScore !== undefined) props['Overall Score'] = { number: overallScore };
  if (strongest) props['Strongest Pillar'] = { select: { name: strongest } };
  if (growth) props['Growth Pillar'] = { select: { name: growth } };
  if (tags.length) props['ConvertKit Tags'] = { multi_select: tags.map(n => ({ name: n })) };
  if (status) props.Status = { select: { name: status } };
  if (nextAction) props['Next Action'] = { select: { name: nextAction } };
  if (assessmentId) props['Assessment ID'] = { rich_text: [{ text: { content: assessmentId } }] };
  if (createdAt) props['Date Submitted'] = { date: { start: createdAt } };
  props.Notes = { rich_text: [{ text: { content: `Live submission synced from assessment ${assessmentId}.` } }] };
  return props;
}

async function upsertNotionAssessmentPage({
  name,
  email,
  profiling,
  overallScore,
  pillarScores,
  assessmentId,
}) {
  if (!NOTION_TOKEN || !NOTION_DATABASE_ID) {
    console.log('[notion] NOTION_TOKEN or NOTION_DATABASE_ID not set; skipping');
    return;
  }
  try {
    const type = profiling?.preferredSolution || 'individual';
    const isCorporate = type === 'corporate';
    const status = 'new';
    const nextAction = isCorporate ? 'book demo' : 'send enrolment email';
    const createdAt = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    const props = buildNotionPropertiesForAssessment({
      name,
      email,
      profiling,
      overallScore,
      pillarScores,
      assessmentId,
      createdAt,
      status,
      nextAction,
    });
    const existingId = await findNotionPageByEmail(email);
    if (existingId) {
      await notionRequest(`/pages/${existingId}`, { method: 'PATCH', body: { properties: props } });
      console.log('[notion] updated page for', email);
    } else {
      await notionRequest('/pages', {
        method: 'POST',
        body: { parent: { database_id: NOTION_DATABASE_ID }, properties: props },
      });
      console.log('[notion] created page for', email);
    }
  } catch (err) {
    console.error('[notion] upsert error:', err.message);
  }
}

exports.teachableCallback = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { code, stateEmail } = req.body;
  if (!code) {
    res.status(400).json({ error: 'Missing authorization code' });
    return;
  }

  const clientId = process.env.TEACHABLE_CLIENT_ID;
  const clientSecret = process.env.TEACHABLE_CLIENT_SECRET;
  const redirectUri = process.env.TEACHABLE_REDIRECT_URI;
  const schoolId = process.env.TEACHABLE_SCHOOL_ID || '2020179';

  const tokenBody = {
    client_id: clientId,
    client_secret: clientSecret,
    code: code,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
  };

  try {
    // ── Step 1: Exchange the authorization code for a token ───────────────────
    // Try the SSO token endpoint first (matches the SSO authorize URL).
    // If that fails, fall back to the developer API endpoint.
    let tokenData = null;
    let usedSsoToken = false;

    const ssoTokenUrl = SSO_TOKEN_URL_TEMPLATE(schoolId);
    console.log(`[token] trying SSO endpoint: ${ssoTokenUrl}`);
    const ssoTokenRes = await fetch(ssoTokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tokenBody),
    });
    const ssoTokenText = await ssoTokenRes.text();
    console.log(`[token/sso] status=${ssoTokenRes.status} body=${ssoTokenText.slice(0, 400)}`);

    if (ssoTokenRes.ok) {
      tokenData = JSON.parse(ssoTokenText);
      usedSsoToken = true;
      console.log('[token/sso] SUCCESS — keys:', Object.keys(tokenData));
    } else {
      // Fallback to developer API token URL
      console.log(`[token] SSO failed, trying developer API: ${DEV_TOKEN_URL}`);
      const devTokenRes = await fetch(DEV_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tokenBody),
      });
      const devTokenText = await devTokenRes.text();
      console.log(`[token/dev] status=${devTokenRes.status} body=${devTokenText.slice(0, 400)}`);
      if (!devTokenRes.ok) {
        console.error('Both token endpoints failed');
        res.status(401).json({ error: 'Token exchange failed' });
        return;
      }
      tokenData = JSON.parse(devTokenText);
      console.log('[token/dev] SUCCESS — keys:', Object.keys(tokenData));
    }

    const accessToken = tokenData.access_token;

    // ── Step 2: Get user info ─────────────────────────────────────────────────
    let userData = null;

    // Check if user info is embedded in the token response
    if (tokenData.email || tokenData.user?.email) {
      userData = tokenData.user || tokenData;
      console.log('[userinfo] found in token response');
    }

    if (!userData) {
      // Build ordered list of userinfo attempts
      const attempts = [
        // ✅ When the SSO token endpoint was used, the matching userinfo endpoint
        // is the SSO one — NOT the developer API. Querying the dev API with an SSO
        // token returns no user, which is why teachableId came back empty.
        usedSsoToken
          ? {
              label: 'sso userinfo',
              url: SSO_USERINFO_URL_TEMPLATE(schoolId),
              headers: { 'Authorization': `Bearer ${accessToken}`, 'Accept': 'application/json' },
            }
          : null,
        // ✅ Official endpoint per Teachable OAuth docs:
        // https://docs.teachable.com/docs/oauth-quickstart-guide (step 6)
        // teachable.com/api/v1/current_user/me was the OLD url — it now serves
        // their Webflow marketing site. The correct URL is on developers.teachable.com
        {
          label: 'developers.teachable.com /v1/current_user/me (Bearer)',
          url: 'https://developers.teachable.com/v1/current_user/me',
          headers: { 'Authorization': `bearer ${accessToken}`, 'Accept': 'application/json' },
        },
      ].filter(Boolean);

      for (const attempt of attempts) {
        if (userData) break;
        try {
          const r = await fetch(attempt.url, { headers: attempt.headers });
          const text = await r.text();
          console.log(`[${attempt.label}] status=${r.status} body=${text.slice(0, 300)}`);
          if (r.ok) {
            const parsed = JSON.parse(text);
            const candidate = parsed.user || parsed;
            if (candidate?.email) {
              userData = candidate;
              console.log(`[${attempt.label}] SUCCESS — email=${userData.email}`);
            }
          }
        } catch (e) {
          console.log(`[${attempt.label}] fetch error:`, e.message);
        }
      }
    }

    // Final fallback: use the email passed through the OAuth state parameter.
    // The user still had to authenticate with Teachable — we're just trusting
    // them to supply their own email. This is safe because Teachable controls
    // who can authorize (enrolled students only).
    if (!userData && stateEmail) {
      console.warn('[userinfo] All API attempts failed — using stateEmail fallback:', stateEmail);
      userData = { email: stateEmail, name: stateEmail.split('@')[0] };
    }

    if (!userData) {
      console.error('All user-fetch attempts failed and no stateEmail provided. Token keys:', Object.keys(tokenData));
      res.status(401).json({ error: 'Failed to fetch Teachable user' });
      return;
    }

    const email = userData.email;
    let teachableId = String(userData.id || userData.user_id || userData.sub || '');
    console.log(`[teachableCallback] userinfo teachableId: "${teachableId}"`);
    const displayName = userData.name || userData.display_name || email;

    // ── Enrolment gate: only enrolled students of the required course get in ──
    const enrolment = await checkCourseEnrolment(userData, email, teachableId);
    console.log(`[enrolment] ok=${enrolment.ok} reason=${enrolment.reason} resolvedUserId=${enrolment.resolvedUserId} course=${REQUIRED_COURSE_ID}`);
    if (!enrolment.ok) {
      res.status(403).json({
        error:
          'Your Teachable account is not enrolled in the Genba Ikigai course. ' +
          'Please enrol in the course to access the app.',
      });
      return;
    }

    // If the userinfo payload did not include an id, use the one we resolved from the admin API.
    if (!teachableId && enrolment.resolvedUserId) {
      teachableId = String(enrolment.resolvedUserId);
      console.log(`[teachableCallback] using resolvedUserId as teachableId: ${teachableId}`);
    }

    let firebaseUid;

    try {
      const existingUser = await admin.auth().getUserByEmail(email);
      firebaseUid = existingUser.uid;
    } catch (e) {
      if (e.code === 'auth/user-not-found') {
        const newUser = await admin.auth().createUser({
          email,
          displayName,
          emailVerified: true,
        });
        firebaseUid = newUser.uid;
      } else {
        throw e;
      }
    }

    await admin.firestore().collection('users').doc(firebaseUid).set(
      {
        email,
        displayName,
        teachableId,
        teachableAccessToken: accessToken,
        authProvider: 'teachable',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    const customToken = await admin.auth().createCustomToken(firebaseUid, {
      teachableId,
    });

    res.status(200).json({ token: customToken });
  } catch (error) {
    console.error('teachableCallback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================== ASSESSMENT FUNCTIONS ====================

const Resend = require('resend').Resend;
const PDFDocument = require('pdfkit');

// Initialize Resend lazily to ensure env vars are loaded
let resend;
const getResend = () => {
  if (!resend) {
    resend = new Resend(process.env.RESEND_API_KEY);
  }
  return resend;
};

const HABITS_DATA = {
  leading_self: {
    pillarName: 'Leading Self',
    habits: ['Hansei', 'Humility', 'Integrity', 'Respect']
  },
  leading_others: {
    pillarName: 'Leading the Tribe',
    habits: ['Listen & Understand', 'Coach & Develop', 'Delegate with Purpose', 'Psychological Safety']
  },
  leading_problem_solving: {
    pillarName: 'Leading Through Problem-Solving',
    habits: ['See the Genba', 'Ask Why Five Times', 'Make Data Visible', 'Engage People in Solutions']
  },
  leading_culture_change: {
    pillarName: 'Leading Organisational Culture Change',
    habits: ['Establish Clear Direction', 'Culture of Continuous Improvement', 'Champion the Long View', 'Lead With Purpose & Meaning']
  }
};

const getScoreInterpretation = (score) => {
  if (score >= 4.5) return { color: '#10B981', advice: 'You embody the 16 habits with consistency and depth.' };
  if (score >= 3.8) return { color: '#3B82F6', advice: 'You demonstrate solid practice across the habits.' };
  if (score >= 3.0) return { color: '#F59E0B', advice: 'You are building the habits. Intentional practice will accelerate growth.' };
  if (score >= 2.0) return { color: '#F97316', advice: 'You are beginning the habit journey.' };
  return { color: '#EF4444', advice: 'You are at the beginning. Start with Hansei and build from there.' };
};

// ==================== CONVERTKIT INTEGRATION ====================

const KIT_BASE_URL = 'https://api.kit.com';
const KIT_TAG_NAMES = {
  completed: 'genba-assessment-completed',
  individual: 'genba-individual',
  corporate: 'genba-corporate'
};

const KIT_CUSTOM_FIELD_LABELS = {
  preferred_solution: 'Preferred solution',
  company: 'Company',
  country: 'Country',
  team_size: 'Team size'
};

let kitTagCache = null;
let kitCustomFieldCache = null;

function getKitHeaders() {
  const apiKey = process.env.KIT_API_KEY;
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Kit-Api-Key': apiKey
  };
}

async function kitRequest(path, options = {}) {
  const url = `${KIT_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: { ...getKitHeaders(), ...(options.headers || {}) }
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Kit API error ${response.status} for ${path}: ${text.slice(0, 500)}`);
  }
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

async function ensureKitTags() {
  if (kitTagCache) return kitTagCache;
  if (!process.env.KIT_API_KEY) {
    console.warn('KIT_API_KEY not configured');
    return {};
  }

  try {
    const listRes = await kitRequest('/v4/tags?per_page=1000');
    const existingByName = new Map();
    for (const tag of listRes.tags || []) {
      existingByName.set(tag.name, tag.id);
    }

    for (const [, name] of Object.entries(KIT_TAG_NAMES)) {
      if (!existingByName.has(name)) {
        try {
          const createRes = await kitRequest('/v4/tags', {
            method: 'POST',
            body: JSON.stringify({ name })
          });
          if (createRes.tag) {
            existingByName.set(createRes.tag.name, createRes.tag.id);
          }
        } catch (tagError) {
          console.error(`Failed to create tag ${name}:`, tagError);
        }
      }
    }

    const cache = {};
    for (const [key, name] of Object.entries(KIT_TAG_NAMES)) {
      cache[key] = existingByName.get(name);
    }
    kitTagCache = cache;
    return cache;
  } catch (error) {
    console.error('ensureKitTags error:', error);
    return {};
  }
}

async function ensureKitCustomFields() {
  if (kitCustomFieldCache) return kitCustomFieldCache;
  if (!process.env.KIT_API_KEY) {
    return {};
  }

  try {
    const listRes = await kitRequest('/v4/custom_fields?per_page=1000');
    const existingByKey = new Map();
    for (const field of listRes.custom_fields || []) {
      existingByKey.set(field.key, field.id);
    }

    for (const [desiredKey, label] of Object.entries(KIT_CUSTOM_FIELD_LABELS)) {
      if (!existingByKey.has(desiredKey)) {
        try {
          const createRes = await kitRequest('/v4/custom_fields', {
            method: 'POST',
            body: JSON.stringify({ label })
          });
          if (createRes.custom_field) {
            existingByKey.set(createRes.custom_field.key, createRes.custom_field.id);
          }
        } catch (cfError) {
          console.error(`Failed to create custom field ${label}:`, cfError);
        }
      }
    }

    const cache = {};
    for (const [key] of Object.entries(KIT_CUSTOM_FIELD_LABELS)) {
      cache[key] = existingByKey.get(key);
    }
    kitCustomFieldCache = cache;
    return cache;
  } catch (error) {
    console.error('ensureKitCustomFields error:', error);
    return {};
  }
}

async function syncToKit({ email, name, profiling }) {
  if (!process.env.KIT_API_KEY) {
    console.warn('KIT_API_KEY not configured; skipping ConvertKit sync');
    return;
  }

  const tags = await ensureKitTags();
  await ensureKitCustomFields();

  const preferredSolution = profiling?.preferredSolution || 'individual';
  const firstName = typeof name === 'string' ? name.trim().split(/\s+/)[0] : '';

  const fields = {};
  if (profiling?.preferredSolution) fields.preferred_solution = String(profiling.preferredSolution);
  if (profiling?.company) fields.company = String(profiling.company);
  if (profiling?.country) fields.country = String(profiling.country);
  if (profiling?.teamSize) fields.team_size = String(profiling.teamSize);

  // Upsert subscriber
  await kitRequest('/v4/subscribers', {
    method: 'POST',
    body: JSON.stringify({
      email_address: email,
      first_name: firstName || null,
      state: 'active',
      fields
    })
  });

  const routingTagKey = preferredSolution === 'corporate' ? 'corporate' : 'individual';
  const tagIds = [tags.completed, tags[routingTagKey]].filter(Boolean);

  for (const tagId of tagIds) {
    try {
      await kitRequest(`/v4/tags/${tagId}/subscribers`, {
        method: 'POST',
        body: JSON.stringify({ email_address: email })
      });
    } catch (tagError) {
      console.error(`Kit tag ${tagId} application error:`, tagError);
    }
  }
}

// Function 1: Save Assessment
exports.saveAssessment = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { name, email, responses, habitScores, pillarScores, overallScore, profiling } = req.body;

    const assessmentRef = admin.firestore().collection('assessments').doc();
    const assessmentData = {
      name,
      email,
      responses,
      habitScores,
      pillarScores,
      overallScore,
      profiling: profiling || null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await assessmentRef.set(assessmentData);

    // Update user record
    const userRef = admin.firestore().collection('users').doc(email);
    await userRef.set({
      name,
      email,
      preferredSolution: profiling?.preferredSolution || null,
      assessmentIds: admin.firestore.FieldValue.arrayUnion(assessmentRef.id),
      lastAssessmentAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    // Sync to ConvertKit
    try {
      await syncToKit({ email, name, profiling });
    } catch (kitError) {
      console.error('syncToKit error:', kitError);
    }

    // Sync to Notion CRM database
    try {
      await upsertNotionAssessmentPage({
        name,
        email,
        profiling,
        overallScore,
        pillarScores,
        assessmentId: assessmentRef.id,
      });
    } catch (notionError) {
      console.error('[notion] sync error:', notionError);
    }

    res.status(200).json({
      success: true,
      assessmentId: assessmentRef.id,
      message: 'Assessment saved successfully'
    });
  } catch (error) {
    console.error('saveAssessment error:', error);
    res.status(500).json({ error: 'Failed to save assessment' });
  }
});

// Function 2: Send Assessment Email
exports.sendAssessmentEmail = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { name, email, overallScore, assessmentId, habitScores, pillarScores, profiling } = req.body;
    const preferredSolution = profiling?.preferredSolution || 'individual';
    const isCorporate = preferredSolution === 'corporate';
    console.log('sendAssessmentEmail called:', { name, email, assessmentId, preferredSolution });
    const interpretation = getScoreInterpretation(overallScore);
    const fromAddress = 'Kaizen Academy <learn@kaizenacademy.com.au>';

    const ctaHtml = preferredSolution === 'individual'
      ? `<div style="text-align: center; margin: 20px 0;"><a href="https://genba.kaizenacademy.education/course/" class="cta-button">Enrol in Genba Ikigai Foundations</a></div>`
      : `<div style="text-align: center; padding: 20px; background: #f5f5f5; border-radius: 8px; margin: 20px 0;"><p style="font-size: 16px; font-weight: bold; color: #0F172A; margin: 0 0 10px;">Thank you for your interest.</p><p style="margin: 0 0 15px; color: #555;">Tell us a little about your team's priorities so we can follow up properly — it takes about five minutes.</p><a href="https://forms.cloud.microsoft/r/wvsKDaErx1" class="cta-button">Fill Out the Short Form</a></div>`;

    const userHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #F59E0B, #FCD34D); padding: 30px; color: #0F172A; text-align: center; border-radius: 8px; margin-bottom: 30px; }
            .score-box { background: #f5f5f5; padding: 20px; text-align: center; border-radius: 8px; margin-bottom: 30px; border-left: 4px solid #F59E0B; }
            .score-box .number { font-size: 48px; font-weight: bold; color: #0F172A; }
            .cta-button { display: inline-block; padding: 12px 30px; background: #F59E0B; color: white; text-decoration: none; border-radius: 4px; font-weight: bold; margin: 20px 0; }
            .quote { background: #f9f9f9; padding: 20px; border-left: 4px solid #F59E0B; margin: 30px 0; font-style: italic; color: #555; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Your Genba Ikigai Results</h1>
              <p>Personalized leadership habit assessment</p>
            </div>
            <p>Hi ${name},</p>
            <p>Your Genba Ikigai Habits Assessment is complete!</p>
            <div class="score-box">
              <div>OVERALL SCORE</div>
              <div class="number">${overallScore}</div>
              <div>/ 5.0</div>
              <p>${interpretation.advice}</p>
            </div>
            ${ctaHtml}
            <div style="text-align: center; margin-top: 20px;">
              <a href="https://genba.kaizenacademy.education/assessment?view=results&assessmentId=${assessmentId}&email=${encodeURIComponent(email)}" class="cta-button">View Full Results</a>
            </div>
            <div class="quote">
              "Habit is not born of knowledge. It is born of repetition and truth."
              <br><br>— Mark Forkun
            </div>
          </div>
        </body>
      </html>
    `;

    const userResult = await getResend().emails.send({
      from: fromAddress,
      to: email,
      subject: `Your Genba Ikigai Assessment Results — Score: ${overallScore}/5`,
      html: userHtml,
    });

    if (userResult.error) {
      console.error('User email Resend error:', userResult.error);
      throw new Error(userResult.error.message || 'Resend user email failed');
    }
    console.log('User email accepted:', userResult?.data?.id);

    if (isCorporate) {
      const HABIT_START_IDS = {
        leading_self: 1,
        leading_others: 5,
        leading_problem_solving: 9,
        leading_culture_change: 13
      };

      const pillarRows = Object.entries(HABITS_DATA).map(([key, data]) => `
        <tr>
          <td>${data.pillarName}</td>
          <td>${pillarScores?.[key] ?? 0}/5.0</td>
        </tr>
      `).join('');

      const habitRows = [];
      Object.entries(HABITS_DATA).forEach(([key, data]) => {
        const startId = HABIT_START_IDS[key];
        data.habits.forEach((habitName, idx) => {
          const id = startId + idx;
          habitRows.push(`
            <tr>
              <td>${habitName}</td>
              <td>${habitScores?.[id] ?? 0}/5.0</td>
            </tr>
          `);
        });
      });

      const corporateDetails = `
        <p><span class="info-label">Company:</span> ${profiling?.company || 'Not provided'}</p>
        <p><span class="info-label">Country:</span> ${profiling?.country || 'Not provided'}</p>
        <p><span class="info-label">Team size:</span> ${profiling?.teamSize || 'Not provided'}</p>
      `;

      const adminHtml = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #F59E0B, #FCD34D); padding: 30px; color: #0F172A; text-align: center; border-radius: 8px; margin-bottom: 30px; }
              .info-box { background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #F59E0B; }
              .info-box p { margin: 8px 0; }
              .info-label { font-weight: bold; color: #0F172A; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
              th, td { text-align: left; padding: 10px; border-bottom: 1px solid #ddd; }
              th { background: #f5f5f5; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Corporate Interest — Genba Ikigai Assessment</h1>
              </div>
              <div class="info-box">
                <p><span class="info-label">Name:</span> ${name}</p>
                <p><span class="info-label">Email:</span> ${email}</p>
                <p><span class="info-label">Overall Score:</span> ${overallScore}/5.0</p>
                <p><span class="info-label">Assessment ID:</span> ${assessmentId}</p>
                <p><span class="info-label">Submitted:</span> ${new Date().toLocaleString()}</p>
                ${corporateDetails}
              </div>
              <h2>Pillar Scores</h2>
              <table>
                <tr><th>Pillar</th><th>Score</th></tr>
                ${pillarRows}
              </table>
              <h2>Habit Scores</h2>
              <table>
                <tr><th>Habit</th><th>Score</th></tr>
                ${habitRows.join('')}
              </table>
            </div>
          </body>
        </html>
      `;

      const adminEmails = ['learn@kaizenacademy.com.au', 'mark.forkun@llw-institute.com'];
      for (const adminEmail of adminEmails) {
        try {
          const adminResponse = await getResend().emails.send({
            from: fromAddress,
            to: adminEmail,
            subject: `Corporate interest: ${name} from ${profiling?.company || 'unknown'}`,
            html: adminHtml,
          });
          if (adminResponse.error) {
            console.error(`Admin copy Resend error for ${adminEmail}:`, adminResponse.error);
          } else {
            console.log(`Admin copy accepted for ${adminEmail}:`, adminResponse?.data?.id);
          }
        } catch (adminError) {
          console.error(`Admin copy failed for ${adminEmail}:`, adminError);
        }
      }

      // Corporate leads get the same personal follow-up email as cohort form
      // leads (MS Forms link, discovery-call framing), so they are not left
      // waiting for manual outreach.
      try {
        await getResend().emails.send({
          from: 'Kaizen Academy & Mark Forkun <learn@kaizenacademy.com.au>',
          to: email,
          cc: 'learn@kaizenacademy.com.au',
          subject: 'Following up on your Genba Ikigai assessment',
          html: buildFollowUpEmailHtml({
            fullName: name,
            company: profiling?.company || 'your organisation',
            intro: 'Thanks for completing the Genba Ikigai assessment and flagging corporate interest',
          }),
        });
      } catch (followUpError) {
        console.error('Corporate follow-up email error:', followUpError);
      }
    }

    res.status(200).json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error('sendAssessmentEmail error:', error);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

// Function 2b: Get Assessment Results
exports.getAssessmentResults = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { assessmentId, email } = req.body;

    if (!assessmentId || !email) {
      res.status(400).json({ error: 'Missing assessmentId or email' });
      return;
    }

    const assessmentDoc = await admin.firestore().collection('assessments').doc(assessmentId).get();

    if (!assessmentDoc.exists) {
      res.status(404).json({ error: 'Assessment not found' });
      return;
    }

    const assessmentData = assessmentDoc.data();

    if (assessmentData.email.toLowerCase() !== email.toLowerCase().trim()) {
      res.status(403).json({ error: 'Email does not match assessment' });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        name: assessmentData.name,
        email: assessmentData.email,
        overallScore: assessmentData.overallScore,
        habitScores: assessmentData.habitScores,
        pillarScores: assessmentData.pillarScores,
        profiling: assessmentData.profiling || null,
        assessmentId: assessmentDoc.id,
        createdAt: assessmentData.createdAt
      }
    });
  } catch (error) {
    console.error('getAssessmentResults error:', error);
    res.status(500).json({ error: 'Failed to retrieve assessment' });
  }
});

// Shared personal follow-up email — sent to cohort form leads and to corporate
// assessment leads. Table-based layout + bgcolor attributes for Outlook Classic.
function buildFollowUpEmailHtml({ fullName, company, intro }) {
  return `
      <!DOCTYPE html>
      <html>
        <body style="margin: 0; padding: 0; background: #f5f5f5; font-family: Arial, sans-serif; color: #333333;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f5f5f5" style="background: #f5f5f5;">
            <tr>
              <td align="center" style="padding: 20px 10px;">
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width: 600px;">
                  <tr>
                    <td bgcolor="#0F172A" style="background: #0F172A; padding: 24px 30px;">
                      <div style="color: #F59E0B; font-size: 20px; font-weight: bold; letter-spacing: 2px;">GENBA IKIGAI</div>
                      <div style="color: #94A3B8; font-size: 11px; letter-spacing: 2px; padding-top: 4px;">LEADING TO SERVE</div>
                    </td>
                  </tr>
                  <tr>
                    <td bgcolor="#ffffff" style="background: #ffffff; padding: 30px; line-height: 1.6; font-size: 15px;">
                      <p style="margin: 0 0 16px 0;">Hi ${fullName},</p>
                      <p style="margin: 0 0 16px 0;">${intro} for <strong>${company}</strong>. Wanted to follow up on this one myself rather than through our usual list.</p>
                      <p style="margin: 0 0 16px 0;">I think there's a real conversation worth having about how the sixteen habits could fit against what your organisation is actually working through right now, not in general terms, but against your specific challenges and where you're trying to get to.</p>
                      <p style="margin: 0 0 16px 0;">Before I bring Mark Forkun into this, could you fill out this short form? It helps us understand your current priorities properly, so when the conversation with Mark happens, it starts from something real instead of a general introduction.</p>
                      <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 24px 0;">
                        <tr>
                          <td bgcolor="#F59E0B" style="background: #F59E0B; padding: 12px 28px;">
                            <a href="https://forms.cloud.microsoft/r/wvsKDaErx1" style="color: #0F172A; font-weight: bold; text-decoration: none; font-size: 15px;">Fill Out the Short Form</a>
                          </td>
                        </tr>
                      </table>
                      <p style="margin: 0 0 16px 0;">Once I've had a look through, I'll come back to you directly to set up a 45-minute discovery call with Mark. He'll want to understand where things stand and talk through where this could genuinely help, not a sales pitch, just a straight conversation about fit.</p>
                      <p style="margin: 0 0 16px 0;">Takes about five minutes. Let me know if anything's unclear.</p>
                      <p style="margin: 0;">Kaizen Academy Team</p>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding: 20px 0; color: #94A3B8; font-size: 12px;">
                      Genba Ikigai — Leading to Serve · Developed by Mark Forkun in partnership with Kaizen Academy
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;
}

// Function 3: Submit Cohort Lead Form
exports.submitCohortLead = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { fullName, email, phone, company } = req.body;

    // Validate required fields
    if (!fullName || !email || !company) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    // Store lead in Firestore
    const leadRef = admin.firestore().collection('cohortLeads').doc();
    await leadRef.set({
      fullName,
      email,
      phone: phone || '',
      company,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Send confirmation email to user — personal follow-up note on Genba Ikigai branding
    const userHtmlContent = buildFollowUpEmailHtml({
      fullName,
      company,
      intro: 'Thanks for your cohort inquiry',
    });

    await getResend().emails.send({
      from: 'Kaizen Academy & Mark Forkun <learn@kaizenacademy.com.au>',
      to: email,
      cc: 'learn@kaizenacademy.com.au',
      subject: 'Following up on your Genba Ikigai cohort inquiry',
      html: userHtmlContent,
    });

    // Send notification email to admins
    const adminHtmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #F59E0B, #FCD34D); padding: 30px; color: #0F172A; text-align: center; border-radius: 8px; margin-bottom: 30px; }
            .info-box { background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 30px; border-left: 4px solid #F59E0B; }
            .info-box p { margin: 8px 0; }
            .info-label { font-weight: bold; color: #0F172A; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New Cohort Lead</h1>
              <p>Genba Ikigai Foundations — Team & Organisation Pricing</p>
            </div>
            <p>A new cohort inquiry has been submitted via the course page.</p>
            <div class="info-box">
              <p><span class="info-label">Name:</span> ${fullName}</p>
              <p><span class="info-label">Email:</span> ${email}</p>
              <p><span class="info-label">Company:</span> ${company}</p>
              ${phone ? `<p><span class="info-label">Phone:</span> ${phone}</p>` : ''}
            </div>
            <p>Please follow up with this lead shortly.</p>
          </div>
        </body>
      </html>
    `;

    await getResend().emails.send({
      from: 'Kaizen Academy & Mark Forkun <learn@kaizenacademy.com.au>',
      to: 'learn@kaizenacademy.com.au',
      subject: `New Cohort Lead: ${fullName} from ${company}`,
      html: adminHtmlContent,
    });

    res.status(200).json({ success: true, message: 'Lead submitted successfully' });
  } catch (error) {
    console.error('submitCohortLead error:', error);
    res.status(500).json({ error: 'Failed to submit lead' });
  }
});

// Send exam pass email to student
exports.sendExamPassEmail = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set('Access-Control-Allow-Origin', '*');
  
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Methods', 'POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { email, displayName, score, percentage, uid } = req.body;

    if (!email || !displayName || score === undefined || percentage === undefined) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #F59E0B, #FCD34D); padding: 30px; color: #0F172A; text-align: center; border-radius: 8px; margin-bottom: 30px; }
            .score-box { background: #10B981; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px; }
            .score-number { font-size: 48px; font-weight: bold; }
            .info-box { background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #F59E0B; }
            .button { display: inline-block; background: #F59E0B; color: #0F172A; padding: 15px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 20px; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Congratulations!</h1>
              <p>You have passed the Genba Ikigai Foundations Final Exam</p>
            </div>
            
            <div class="score-box">
              <p>Your Score</p>
              <div class="score-number">${percentage}%</div>
              <p>${score}/20 questions correct</p>
            </div>

            <div class="info-box">
              <h3>Certificate Information</h3>
              <p>Your certificate will be issued within 3 working days. You will receive a separate email with your certificate attached.</p>
            </div>

            <div class="info-box">
              <h3>Share Your Feedback</h3>
              <p>We'd love to hear about your experience with the Genba Ikigai Foundations programme. Please take a moment to share your feedback:</p>
              <a href="https://genba.kaizenacademy.education/course/feedback" class="button">Share Your Feedback</a>
            </div>

            <div class="footer">
              <p>Genba Ikigai Foundations — Kaizen Academy</p>
              <p>Questions? Contact us at learn@kaizenacademy.com.au</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await getResend().emails.send({
      from: 'Kaizen Academy <learn@kaizenacademy.com.au>',
      to: email,
      cc: 'learn@kaizenacademy.com.au',
      bcc: 'mark.forkun@llw-institute.com',
      subject: `🎉 Congratulations! You Passed the Genba Ikigai Exam — ${percentage}%`,
      html: htmlContent,
    });

    console.log(`Exam pass email sent to ${email} for user ${uid}`);
    res.status(200).json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error('sendExamPassEmail error:', error);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

// Submit Feedback Form
exports.submitFeedback = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { 
      name, 
      rating, 
      habitText, 
      applyChoice, 
      applyStory, 
      improveText, 
      gapText, 
      enrolChoice, 
      teamSize, 
      cohortSize, 
      testimonial 
    } = req.body;

    // Validate required fields
    if (!name || !rating) {
      res.status(400).json({ error: 'Missing required fields: name and rating are required' });
      return;
    }

    // Store feedback in Firestore
    const feedbackRef = admin.firestore().collection('pilotFeedback').doc();
    await feedbackRef.set({
      name,
      rating,
      habitText: habitText || '',
      applyChoice: applyChoice || '',
      applyStory: applyStory || '',
      improveText: improveText || '',
      gapText: gapText || '',
      enrolChoice: enrolChoice || '',
      teamSize: teamSize || '',
      cohortSize: cohortSize || '',
      testimonial: testimonial || '',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Respond immediately so the user isn't left waiting; email is sent afterwards.
    res.status(200).json({ success: true, message: 'Feedback submitted successfully' });

    // Send notification email to admins asynchronously
    try {
      const ratingLabels = {
        1: 'Not what I expected',
        2: 'Below expectations',
        3: 'Met expectations',
        4: 'Above expectations',
        5: 'Exceeded expectations'
      };

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #F59E0B, #FCD34D); padding: 30px; color: #0F172A; text-align: center; border-radius: 8px; margin-bottom: 30px; }
              .info-box { background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #F59E0B; }
              .info-box p { margin: 8px 0; }
              .info-label { font-weight: bold; color: #0F172A; }
              .rating-box { background: linear-gradient(135deg, #F59E0B, #FCD34D); color: #0F172A; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px; }
              .rating-number { font-size: 48px; font-weight: bold; }
              .section-title { font-size: 16px; font-weight: bold; color: #0F172A; margin-bottom: 12px; border-bottom: 2px solid #F59E0B; padding-bottom: 8px; }
              .answer { background: #fff; padding: 12px; border-radius: 4px; margin-bottom: 16px; border: 1px solid #e0e0e0; }
              .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>New Feedback Received</h1>
                <p>Genba Ikigai Foundations — Pilot Programme</p>
              </div>
              
              <div class="rating-box">
                <div>Overall Rating</div>
                <div class="rating-number">${rating}/5</div>
                <div>${ratingLabels[rating] || 'Not rated'}</div>
              </div>

              <div class="info-box">
                <p><span class="info-label">Name:</span> ${name}</p>
                <p><span class="info-label">Submitted:</span> ${new Date().toLocaleString()}</p>
              </div>

              <div class="section-title">Section 1: Experience</div>
              
              <div class="answer">
                <p><strong>Q2. Which habit resonated most?</strong></p>
                <p>${habitText || 'Not answered'}</p>
              </div>

              <div class="answer">
                <p><strong>Q3. Applied habits at work?</strong></p>
                <p>${applyChoice || 'Not answered'}</p>
                ${applyStory ? `<p><strong>Story:</strong> ${applyStory}</p>` : ''}
              </div>

              <div class="answer">
                <p><strong>Q4. What would you change/improve?</strong></p>
                <p>${improveText || 'Not answered'}</p>
              </div>

              ${gapText ? `
              <div class="answer">
                <p><strong>Q5. Leadership challenge not covered?</strong></p>
                <p>${gapText}</p>
              </div>
              ` : ''}

              <div class="section-title">Section 2: Enrolment Interest</div>
              
              <div class="answer">
                <p><strong>Q6. Interested in enrolling?</strong></p>
                <p>${enrolChoice || 'Not answered'}</p>
                ${teamSize ? `<p><strong>Team size:</strong> ${teamSize}</p>` : ''}
                ${cohortSize ? `<p><strong>Cohort size:</strong> ${cohortSize}</p>` : ''}
              </div>

              ${testimonial ? `
              <div class="section-title">Section 3: Testimonial</div>
              <div class="answer">
                <p><strong>Testimonial:</strong></p>
                <p>${testimonial}</p>
              </div>
              ` : ''}

              <div class="footer">
                <p>Genba Ikigai Foundations — Feedback</p>
                <p>This feedback was submitted via the feedback form</p>
              </div>
            </div>
          </body>
        </html>
      `;

      await getResend().emails.send({
        from: 'Kaizen Academy <learn@kaizenacademy.com.au>',
        to: ['mark.forkun@llw-institute.com', 'learn@kaizenacademy.com.au'],
        subject: `Feedback Submitted: ${name} — Rating: ${rating}/5`,
        html: htmlContent,
      });

      console.log(`Feedback notification email sent for ${name}`);
    } catch (emailErr) {
      console.error('Feedback notification email failed:', emailErr);
    }
  } catch (error) {
    console.error('submitFeedback error:', error);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

// Leadership Challenge — per-section + closing Sensei feedback (see senseiFeedback.js)
exports.senseiFeedback = require('./senseiFeedback').senseiFeedback;

const stripeCheckout = require('./stripeCheckout');
exports.createStripeCheckoutSession = functions.https.onRequest(stripeCheckout.createStripeCheckoutSession);
exports.verifyStripeCheckoutSession = functions.https.onRequest(stripeCheckout.verifyStripeCheckoutSession);
exports.stripeWebhook = functions.https.onRequest(stripeCheckout.stripeWebhook);
