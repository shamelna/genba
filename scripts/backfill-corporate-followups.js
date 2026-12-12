// One-off backfill: send the personal follow-up email (MS Forms link) to
// corporate assessment leads who predate the automated follow-up added to
// sendAssessmentEmail. Skips anyone who already submitted the cohort form
// (they got the same email via submitCohortLead) and dedupes by email.
//
// Run from repo root:  node scripts/backfill-corporate-followups.js
// Dry run (no sends): node scripts/backfill-corporate-followups.js --dry-run

import { execSync } from 'child_process';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const FIREBASE_PROJECT = 'genba-d778a';
const FORMS_URL = 'https://forms.cloud.microsoft/r/wvsKDaErx1';
const FROM = 'Kaizen Academy & Mark Forkun <learn@kaizenacademy.com.au>';
const CC = 'learn@kaizenacademy.com.au';
const SUBJECT = 'Following up on your Genba Ikigai assessment';
const DRY_RUN = process.argv.includes('--dry-run');

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const envText = readFileSync(join(repoRoot, 'functions', '.env'), 'utf8');
const RESEND_API_KEY = envText.match(/^RESEND_API_KEY=(.+)$/m)?.[1].trim();
if (!RESEND_API_KEY) {
  console.error('RESEND_API_KEY not found in functions/.env');
  process.exit(1);
}

function getGcloudToken() {
  return execSync('gcloud auth print-access-token', { encoding: 'utf8' }).trim();
}

async function fetchCollection(collection) {
  const token = getGcloudToken();
  const all = [];
  let pageToken;
  while (true) {
    let url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT}/databases/(default)/documents/${collection}?pageSize=1000`;
    if (pageToken) url += `&pageToken=${encodeURIComponent(pageToken)}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`Firestore list ${collection} failed: ${res.status} ${await res.text()}`);
    const data = await res.json();
    if (data.documents) all.push(...data.documents);
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return all;
}

function getString(field) {
  if (!field) return '';
  if (field.stringValue !== undefined) return field.stringValue;
  if (field.integerValue !== undefined) return field.integerValue;
  if (field.doubleValue !== undefined) return String(field.doubleValue);
  return '';
}

function getMap(field) {
  const out = {};
  const fields = field?.mapValue?.fields || {};
  for (const [k, v] of Object.entries(fields)) out[k] = getString(v) || getMap(v);
  return out;
}

function buildFollowUpEmailHtml({ fullName, company }) {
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
                      <p style="margin: 0 0 16px 0;">Thanks for completing the Genba Ikigai assessment and flagging corporate interest for <strong>${company}</strong>. Wanted to follow up on this one myself rather than through our usual list.</p>
                      <p style="margin: 0 0 16px 0;">I think there's a real conversation worth having about how the sixteen habits could fit against what your organisation is actually working through right now, not in general terms, but against your specific challenges and where you're trying to get to.</p>
                      <p style="margin: 0 0 16px 0;">Before I bring Mark Forkun into this, could you fill out this short form? It helps us understand your current priorities properly, so when the conversation with Mark happens, it starts from something real instead of a general introduction.</p>
                      <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 24px 0;">
                        <tr>
                          <td bgcolor="#F59E0B" style="background: #F59E0B; padding: 12px 28px;">
                            <a href="${FORMS_URL}" style="color: #0F172A; font-weight: bold; text-decoration: none; font-size: 15px;">Fill Out the Short Form</a>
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

async function main() {
  const [assessments, cohortLeads] = await Promise.all([
    fetchCollection('assessments'),
    fetchCollection('cohortLeads'),
  ]);

  const cohortEmails = new Set(
    cohortLeads.map(d => getString(d.fields?.email).trim().toLowerCase()).filter(Boolean)
  );

  // Latest assessment per corporate email wins.
  const leads = new Map();
  for (const doc of assessments) {
    const f = doc.fields || {};
    const profiling = getMap(f.profiling);
    if (profiling.preferredSolution !== 'corporate') continue;
    const email = getString(f.email).trim().toLowerCase();
    if (!email) continue;
    const createdAt = f.createdAt?.timestampValue || '';
    const prev = leads.get(email);
    if (prev && prev.createdAt > createdAt) continue;
    leads.set(email, {
      createdAt,
      email,
      name: getString(f.name).trim() || 'there',
      company: profiling.company || 'your organisation',
    });
  }

  const isTest = l => l.email.endsWith('@example.com');
  const toSend = [...leads.values()].filter(l => !cohortEmails.has(l.email) && !isTest(l));
  const skipped = [...leads.values()].filter(l => cohortEmails.has(l.email) || isTest(l));

  console.log(`Corporate leads found: ${leads.size}`);
  console.log(`Skipping (already got email via cohort form): ${skipped.length}`);
  skipped.forEach(l => console.log(`  skip ${l.email} (${l.name})`));
  console.log(`To send: ${toSend.length}`);
  toSend.forEach(l => console.log(`  ${l.email} — ${l.name} @ ${l.company}`));

  if (DRY_RUN) {
    console.log('Dry run — no emails sent.');
    return;
  }

  for (const lead of toSend) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM,
        to: lead.email,
        cc: CC,
        subject: SUBJECT,
        html: buildFollowUpEmailHtml({ fullName: lead.name, company: lead.company }),
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error(`FAIL ${lead.email}: ${res.status} ${JSON.stringify(body)}`);
    } else {
      console.log(`SENT ${lead.email} (${body.id})`);
    }
    await new Promise(r => setTimeout(r, 600));
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
