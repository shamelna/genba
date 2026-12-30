const crypto = require('crypto');
const admin = require('firebase-admin');
const fetch = require('node-fetch');
const { Resend } = require('resend');

let resendClient;
const getResend = () => {
  if (!resendClient) resendClient = new Resend(process.env.RESEND_API_KEY);
  return resendClient;
};

const db = () => admin.firestore();

function intEnv(name, fallback) {
  const n = parseInt(process.env[name] || '', 10);
  return Number.isFinite(n) ? n : fallback;
}

function getOffers() {
  return {
    foundations: {
      key: 'foundations',
      mode: 'payment',
      courseId: process.env.TEACHABLE_FOUNDATIONS_COURSE_ID || '2959484',
      productName: 'Genba Ikigai Foundations for Lean Leaders',
      description: 'Full programme access — all modules, 16 leadership habits, companion app and certificate.',
      amountCents: intEnv('STRIPE_FOUNDATIONS_AMOUNT_CENTS', 99900),
      currency: (process.env.STRIPE_CURRENCY || 'usd').toLowerCase(),
      priceId: process.env.STRIPE_PRICE_FOUNDATIONS,
      cancelPath: '/course/#enrol',
      instalmentLabel: 'One-time payment',
    },
    'first-ground': {
      key: 'first-ground',
      mode: 'subscription',
      courseId: process.env.TEACHABLE_FIRST_GROUND_COURSE_ID || '3034799',
      productName: 'Genba Ikigai: First Ground — Module 1',
      description: 'Module 1: Leading Self — four leadership habits, companion app and module certificate.',
      amountCents: intEnv('STRIPE_FIRST_GROUND_AMOUNT_CENTS', 15000),
      currency: (process.env.STRIPE_CURRENCY || 'usd').toLowerCase(),
      priceId: process.env.STRIPE_PRICE_FIRST_GROUND,
      cancelPath: '/course/first-ground/#enrol',
      installments: intEnv('STRIPE_FIRST_GROUND_INSTALLMENTS', 3),
      instalmentLabel: '3 monthly payments',
    },
    'webinar-1': {
      key: 'webinar-1',
      mode: 'payment',
      kind: 'webinar',
      productName: 'Genba Ikigai Webinar — Leading people through AI uncertainty and the role of the 16 Habits',
      description: 'Live 60-minute webinar ticket — 7 Jan 2027, 21:00 Warsaw (20:00 London).',
      amountCents: intEnv('STRIPE_WEBINAR_1_AMOUNT_CENTS', 999),
      currency: (process.env.STRIPE_CURRENCY || 'usd').toLowerCase(),
      priceId: process.env.STRIPE_PRICE_WEBINAR_1,
      paymentLinkId: process.env.STRIPE_PAYMENT_LINK_WEBINAR_1,
      teamsUrl: process.env.TEAMS_WEBINAR_1_REG_URL || 'https://events.teams.microsoft.com/event/e780b3b5-d0bf-4ad8-9489-8c89bdf02618@0788fec2-d32a-43af-8346-493ff3a637cd',
      cancelPath: '/course/webinar/',
      instalmentLabel: 'One-time payment',
    },
  };
}

function getOffer(key) {
  return getOffers()[key] || null;
}

function clean(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== ''));
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function money(cents, currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: String(currency || 'usd').toUpperCase(),
  }).format((Number(cents) || 0) / 100);
}

function checkoutBaseUrl() {
  return (process.env.CHECKOUT_BASE_URL || 'https://genba.kaizenacademy.education').replace(/\/+$/, '');
}

function teachableSchoolUrl() {
  return (process.env.TEACHABLE_SCHOOL_URL || 'https://academy.continuousimprovement.education').replace(/\/+$/, '');
}

function setCors(res) {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
}

async function parseResponse(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

function apiErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (data.error && data.error.message) return data.error.message;
  if (data.message) return Array.isArray(data.message) ? data.message.join(', ') : data.message;
  return fallback;
}

async function stripeRequest(path, { method = 'GET', params, query } = {}) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY is not configured');

  let url = `https://api.stripe.com${path}`;
  if (query) {
    const qs = new URLSearchParams(query);
    url += `?${qs.toString()}`;
  }

  const init = {
    method,
    headers: { Authorization: `Bearer ${key}` },
  };
  if (params) {
    init.headers['Content-Type'] = 'application/x-www-form-urlencoded';
    init.body = new URLSearchParams(params);
  }

  const res = await fetch(url, init);
  const data = await parseResponse(res);
  if (!res.ok) {
    throw new Error(`Stripe API ${res.status}: ${apiErrorMessage(data, 'request failed')}`);
  }
  return data;
}

async function teachableRequest(path, { method = 'GET', body } = {}) {
  const apiKey = process.env.TEACHABLE_API_KEY;
  if (!apiKey) throw new Error('TEACHABLE_API_KEY is not configured');

  const res = await fetch(`https://developers.teachable.com${path}`, {
    method,
    headers: {
      apiKey,
      accept: 'application/json',
      'content-type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await parseResponse(res);
  if (!res.ok) {
    const err = new Error(`Teachable API ${res.status}: ${apiErrorMessage(data, 'request failed')}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function findTeachableUser(email) {
  const data = await teachableRequest(`/v1/users?email=${encodeURIComponent(email)}`);
  const users = (data && (data.users || data.data)) || [];
  const wanted = String(email).toLowerCase();
  return users.find((u) => String(u.email || '').toLowerCase() === wanted) || users[0] || null;
}

async function createOrFindTeachableUser({ email, name, offerKey }) {
  const existing = await findTeachableUser(email);
  if (existing && existing.id) return { user: existing, created: false };

  try {
    const data = await teachableRequest('/v1/users', {
      method: 'POST',
      body: {
        email,
        name: name || String(email).split('@')[0],
        src: `stripe:${offerKey}`,
      },
    });
    return { user: (data && (data.user || data)) || null, created: true };
  } catch (err) {
    if (err.status === 400 || err.status === 422) {
      const user = await findTeachableUser(email);
      if (user && user.id) return { user, created: false };
    }
    throw err;
  }
}

function isAlreadyEnrolledError(err) {
  const message = apiErrorMessage(err.data, err.message || '').toLowerCase();
  return err.status === 422 && (message.includes('already') || message.includes('enrolled'));
}

async function enrollTeachableUser(userId, courseId) {
  try {
    await teachableRequest('/v1/enroll', {
      method: 'POST',
      body: { user_id: Number(userId), course_id: Number(courseId) },
    });
    return 'enrolled';
  } catch (err) {
    if (isAlreadyEnrolledError(err)) return 'already-enrolled';
    throw err;
  }
}

async function unenrollTeachableUser(userId, courseId) {
  try {
    await teachableRequest('/v1/unenroll', {
      method: 'POST',
      body: { user_id: Number(userId), course_id: Number(courseId) },
    });
    return 'unenrolled';
  } catch (err) {
    if (err.status === 404) return 'not-enrolled';
    throw err;
  }
}

function buildPurchaseEmail({ offer, name, amountCents, currency, firstPaymentCents }) {
  const firstName = escapeHtml(String(name || '').split(' ')[0] || 'there');
  const schoolUrl = teachableSchoolUrl();
  const signInUrl = `${schoolUrl}/sign_in`;
  const appUrl = 'https://genba.kaizenacademy.education';
  const amount = money(amountCents, currency);
  const actualFirstPayment = money(
    firstPaymentCents === undefined || firstPaymentCents === null ? amountCents : firstPaymentCents,
    currency
  );
  let paymentLine = `${actualFirstPayment} one-time payment`;
  if (offer.mode === 'subscription') {
    if (firstPaymentCents !== undefined && firstPaymentCents !== null && Number(firstPaymentCents) !== Number(amountCents)) {
      const remaining = Math.max((offer.installments || 1) - 1, 0);
      paymentLine = `${actualFirstPayment} first payment, then ${amount} per month for the remaining ${remaining} ${remaining === 1 ? 'instalment' : 'instalments'}`;
    } else {
      paymentLine = `${amount} per month for ${offer.installments} months`;
    }
  }

  return `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif;color:#333333;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f5f5f5" style="background:#f5f5f5;">
          <tr>
            <td align="center" style="padding:20px 10px;">
              <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;">
                <tr>
                  <td bgcolor="#0F172A" style="background:#0F172A;padding:24px 30px;">
                    <div style="color:#F59E0B;font-size:20px;font-weight:bold;letter-spacing:2px;">GENBA IKIGAI</div>
                    <div style="color:#94A3B8;font-size:11px;letter-spacing:2px;padding-top:4px;">LEADING TO SERVE</div>
                  </td>
                </tr>
                <tr>
                  <td bgcolor="#ffffff" style="background:#ffffff;padding:30px;line-height:1.6;font-size:15px;">
                    <p style="margin:0 0 16px 0;">Hi ${firstName},</p>
                    <p style="margin:0 0 16px 0;">Your enrolment in <strong>${escapeHtml(offer.productName)}</strong> is active. Payment: <strong>${escapeHtml(paymentLine)}</strong>.</p>
                    <p style="margin:0 0 16px 0;">You can sign in to the course with the email address used at checkout. If this is your first time using the school, choose <strong>Forgot password</strong> on the sign-in page to set your password.</p>
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;">
                      <tr>
                        <td bgcolor="#F59E0B" style="background:#F59E0B;padding:12px 28px;">
                          <a href="${signInUrl}" style="color:#0F172A;font-weight:bold;text-decoration:none;font-size:15px;">Open Your Course</a>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:0 0 16px 0;">The companion app is included with your enrolment: <a href="${appUrl}" style="color:#0F172A;font-weight:bold;">genba.kaizenacademy.education</a>. Sign in there with the same Teachable account.</p>
                    <p style="margin:0 0 16px 0;">Stripe will send your payment receipt separately. If anything does not look right, reply to this email and we will sort it out.</p>
                    <p style="margin:0;">Kaizen Academy Team</p>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding:20px 0;color:#94A3B8;font-size:12px;">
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

function buildWebinarEmail({ offer, name, session }) {
  const firstName = escapeHtml(String(name || '').split(' ')[0] || 'there');
  const amount = money(session.amount_total, session.currency);
  const teamsUrl = escapeHtml(offer.teamsUrl || '');
  return `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif;color:#333333;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f5f5f5" style="background:#f5f5f5;">
          <tr>
            <td align="center" style="padding:20px 10px;">
              <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;">
                <tr>
                  <td bgcolor="#0F172A" style="background:#0F172A;padding:24px 30px;">
                    <div style="color:#F59E0B;font-size:20px;font-weight:bold;letter-spacing:2px;">GENBA IKIGAI</div>
                    <div style="color:#94A3B8;font-size:11px;letter-spacing:2px;padding-top:4px;">LEADING TO SERVE</div>
                  </td>
                </tr>
                <tr>
                  <td bgcolor="#ffffff" style="background:#ffffff;padding:30px;line-height:1.6;font-size:15px;">
                    <p style="margin:0 0 16px 0;">Hi ${firstName},</p>
                    <p style="margin:0 0 16px 0;">Your ticket for <strong>${escapeHtml(offer.productName)}</strong> is confirmed. Payment: <strong>${escapeHtml(amount)}</strong> one-time.</p>
                    <p style="margin:0 0 16px 0;"><strong>One step left:</strong> register on Microsoft Teams to receive your personal join link and calendar invite.</p>
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;">
                      <tr>
                        <td bgcolor="#F59E0B" style="background:#F59E0B;padding:12px 28px;">
                          <a href="${teamsUrl}" style="color:#0F172A;font-weight:bold;text-decoration:none;font-size:15px;">Register on Teams</a>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:0 0 16px 0;"><strong>When:</strong> Thursday 7 January 2027, 21:00&ndash;22:00 Warsaw (20:00 UTC). That is New York 15:00, Mexico City 14:00, S&atilde;o Paulo 17:00, Dubai 00:00 (Fri) and India 01:30 (Fri) &mdash; the Teams page also shows the time in your own timezone.</p>
                    <p style="margin:0 0 16px 0;"><strong>Where:</strong> Live on Microsoft Teams &mdash; join in via chat, reactions and Q&amp;A.</p>
                    <p style="margin:0 0 16px 0;"><strong>Can&rsquo;t make it live?</strong> The session recording is sent to every registrant, so your timezone never decides for you.</p>
                    <p style="margin:0 0 16px 0;"><strong>Bonus:</strong> take the free <a href="https://genba.kaizenacademy.education/assessment/" style="color:#B45309;">20-question 16 Habits self-assessment</a> &mdash; it scores your leadership habits and sends a personal report. A good warm-up before the session.</p>
                    <p style="margin:0 0 16px 0;">Please keep the registration link to yourself &mdash; it is your ticket in. Stripe will send your payment receipt separately.</p>
                    <p style="margin:0;">Kaizen Academy Team</p>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding:20px 0;color:#94A3B8;font-size:12px;">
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

function buildAdminSaleEmail({ offer, email, name, session, enrolmentStatus }) {
  return `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#333;">
      <h2>New Stripe enrolment</h2>
      <p><strong>Offer:</strong> ${escapeHtml(offer.productName)}</p>
      <p><strong>Buyer:</strong> ${escapeHtml(name || '')} &lt;${escapeHtml(email)}&gt;</p>
      <p><strong>Amount:</strong> ${escapeHtml(money(session.amount_total, session.currency))}</p>
      <p><strong>Mode:</strong> ${escapeHtml(session.mode)}</p>
      <p><strong>Teachable course:</strong> ${escapeHtml(offer.courseId || 'n/a')}</p>
      <p><strong>Enrolment:</strong> ${escapeHtml(enrolmentStatus)}</p>
      <p><strong>Session:</strong> ${escapeHtml(session.id)}</p>
    </div>
  `;
}

async function sendPurchaseEmails({ offer, email, name, session, enrolmentStatus }) {
  const isWebinar = offer.kind === 'webinar';
  await getResend().emails.send({
    from: 'Kaizen Academy <learn@kaizenacademy.com.au>',
    to: email,
    subject: isWebinar
      ? `Your ticket: ${offer.productName}`
      : `Your Genba Ikigai enrolment is active — ${offer.productName}`,
    html: isWebinar
      ? buildWebinarEmail({ offer, name, session })
      : buildPurchaseEmail({
        offer,
        name,
        amountCents: offer.amountCents,
        currency: offer.currency,
        firstPaymentCents: session.amount_total,
      }),
  });

  await getResend().emails.send({
    from: 'Kaizen Academy <learn@kaizenacademy.com.au>',
    to: 'learn@kaizenacademy.com.au',
    subject: `New Stripe enrolment: ${offer.productName}`,
    html: buildAdminSaleEmail({ offer, email, name, session, enrolmentStatus }),
  });
}

async function sendAdminAlert(subject, html) {
  try {
    await getResend().emails.send({
      from: 'Kaizen Academy <learn@kaizenacademy.com.au>',
      to: 'learn@kaizenacademy.com.au',
      subject,
      html,
    });
  } catch (err) {
    console.error('[stripe] admin alert email failed:', err.message);
  }
}

function sessionEmail(session) {
  return String(
    (session.customer_details && session.customer_details.email) ||
    session.customer_email ||
    ''
  ).trim().toLowerCase();
}

function sessionName(session) {
  return String((session.customer_details && session.customer_details.name) || '').trim();
}

function objectId(value) {
  if (!value) return '';
  return typeof value === 'object' ? String(value.id || '') : String(value);
}

function invoiceSubscriptionId(invoice) {
  const direct = objectId(invoice && invoice.subscription);
  if (direct) return direct;
  const parent = invoice && invoice.parent;
  if (!parent || parent.type !== 'subscription_details') return '';
  return objectId(parent.subscription_details && parent.subscription_details.subscription);
}

function isSessionPaid(session) {
  return session.payment_status === 'paid' || session.payment_status === 'no_payment_required';
}

async function fulfilStripeCheckout(session, trigger) {
  let offer = getOffer(session.metadata && session.metadata.offer);
  if (!offer && session.payment_link) {
    const linkId = objectId(session.payment_link);
    offer = Object.values(getOffers()).find((o) => o.paymentLinkId === linkId) || null;
  }
  if (!offer) throw new Error(`Unknown Stripe offer in session ${session.id}`);

  if (!isSessionPaid(session)) {
    return { status: 'pending', offerKey: offer.key };
  }

  const email = sessionEmail(session);
  if (!email) throw new Error(`Stripe session ${session.id} has no customer email`);

  const name = sessionName(session);
  const courseId = String((session.metadata && session.metadata.course_id) || offer.courseId || '');
  const purchaseRef = db().collection('stripePurchases').doc(session.id);
  const existingSnap = await purchaseRef.get();
  const existing = existingSnap.exists ? existingSnap.data() : {};

  let teachableUserId = existing.teachableUserId || '';
  let enrolmentStatus = existing.enrolmentStatus || '';

  if (offer.kind === 'webinar') {
    enrolmentStatus = 'ticketed';
  } else if (enrolmentStatus !== 'enrolled' && enrolmentStatus !== 'already-enrolled') {
    const { user, created } = await createOrFindTeachableUser({ email, name, offerKey: offer.key });
    if (!user || !user.id) throw new Error(`Could not create or find Teachable user for ${email}`);
    teachableUserId = String(user.id);
    enrolmentStatus = await enrollTeachableUser(teachableUserId, courseId);

    await purchaseRef.set(clean({
      sessionId: session.id,
      offer: offer.key,
      courseId,
      email,
      name,
      teachableUserId,
      teachableUserCreated: created,
      enrolmentStatus,
      enrolmentTrigger: trigger,
      enrolledAt: admin.firestore.FieldValue.serverTimestamp(),
    }), { merge: true });
  }

  await purchaseRef.set(clean({
    sessionId: session.id,
    offer: offer.key,
    courseId,
    email,
    name,
    teachableUserId,
    enrolmentStatus,
    stripeCustomerId: objectId(session.customer),
    subscriptionId: objectId(session.subscription),
    paymentIntentId: objectId(session.payment_intent),
    paymentStatus: session.payment_status,
    checkoutStatus: session.status,
    mode: session.mode,
    amountTotal: session.amount_total,
    currency: session.currency,
    installments: offer.installments || 1,
    lastFulfilmentTrigger: trigger,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }), { merge: true });

  if (!existing.purchaseEmailSent) {
    await sendPurchaseEmails({ offer, email, name, session, enrolmentStatus });
    await purchaseRef.set({
      purchaseEmailSent: true,
      purchaseEmailSentAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  }

  return {
    status: 'enrolled',
    offerKey: offer.key,
    courseId,
    email,
    enrolmentStatus,
  };
}

async function retrieveCheckoutSession(sessionId) {
  return stripeRequest(`/v1/checkout/sessions/${encodeURIComponent(sessionId)}`);
}

async function findPurchaseBySubscription(subscriptionId) {
  const snap = await db().collection('stripePurchases')
    .where('subscriptionId', '==', subscriptionId)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { ref: doc.ref, id: doc.id, data: doc.data() };
}

async function findPurchaseByPaymentIntent(paymentIntentId) {
  const snap = await db().collection('stripePurchases')
    .where('paymentIntentId', '==', paymentIntentId)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { ref: doc.ref, id: doc.id, data: doc.data() };
}

async function findLatestPurchaseByCustomer(customerId) {
  const snap = await db().collection('stripePurchases')
    .where('stripeCustomerId', '==', customerId)
    .limit(10)
    .get();
  if (snap.empty) return null;
  const updatedMillis = (purchase) => {
    const value = purchase.data.updatedAt;
    return value && typeof value.toDate === 'function' ? value.toDate().getTime() : 0;
  };
  const doc = snap.docs
    .map((item) => ({ ref: item.ref, id: item.id, data: item.data() }))
    .sort((a, b) => updatedMillis(b) - updatedMillis(a))[0];
  return doc || null;
}

async function listPaidInvoices(subscriptionId) {
  const data = await stripeRequest('/v1/invoices', {
    query: {
      subscription: subscriptionId,
      status: 'paid',
      limit: '100',
    },
  });
  return (data && data.data) || [];
}

async function updatePurchaseBySubscription(subscriptionId, fields) {
  const purchase = await findPurchaseBySubscription(subscriptionId);
  if (!purchase) return null;
  await purchase.ref.set(clean({
    ...fields,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }), { merge: true });
  return purchase;
}

async function handleInvoicePaid(invoice) {
  const subscriptionId = invoiceSubscriptionId(invoice);
  if (!subscriptionId) return;

  const subscription = await stripeRequest(`/v1/subscriptions/${encodeURIComponent(subscriptionId)}`);
  const installments = parseInt((subscription.metadata && subscription.metadata.installments) || '0', 10);
  if (!installments || installments <= 1) return;

  const invoices = await listPaidInvoices(subscriptionId);
  const paidIds = new Set(invoices.map((item) => item.id));
  if (invoice.status === 'paid') paidIds.add(invoice.id);
  const paidCount = paidIds.size;

  await updatePurchaseBySubscription(subscriptionId, {
    paidInvoiceCount: paidCount,
    lastPaidInvoiceId: invoice.id,
    paymentPlanStatus: paidCount >= installments ? 'complete' : 'in-progress',
  });

  if (paidCount >= installments && subscription.status !== 'canceled') {
    await stripeRequest(`/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { method: 'DELETE' });
    await updatePurchaseBySubscription(subscriptionId, {
      paymentPlanStatus: 'complete',
      subscriptionCancelledAt: admin.firestore.FieldValue.serverTimestamp(),
      subscriptionCancelReason: 'installments-complete',
    });
    console.log(`[stripe] subscription ${subscriptionId} cancelled after ${paidCount}/${installments} payments`);
  }
}

async function getCustomerEmail(customerId) {
  if (!customerId) return '';
  const customer = await stripeRequest(`/v1/customers/${encodeURIComponent(customerId)}`);
  return String(customer.email || '').trim().toLowerCase();
}

async function revokeTeachableAccess({ email, teachableUserId, courseId, reason, purchaseRef }) {
  let userId = teachableUserId;
  if (!userId && email) {
    const user = await findTeachableUser(email);
    userId = user && user.id ? String(user.id) : '';
  }
  if (!userId) throw new Error(`Cannot revoke access; Teachable user not found for ${email || 'unknown email'}`);

  const status = await unenrollTeachableUser(userId, courseId);
  if (purchaseRef) {
    await purchaseRef.set(clean({
      enrolmentStatus: 'revoked',
      revokeStatus: status,
      revokeReason: reason,
      revokedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }), { merge: true });
  }

  await sendAdminAlert(
    `Genba Ikigai access revoked — ${reason}`,
    `<div style="font-family:Arial,sans-serif;"><p><strong>Email:</strong> ${escapeHtml(email || '')}</p><p><strong>Course:</strong> ${escapeHtml(courseId || '')}</p><p><strong>Reason:</strong> ${escapeHtml(reason)}</p><p><strong>Status:</strong> ${escapeHtml(status)}</p></div>`
  );
  return status;
}

async function revokeForSubscription(subscription, reason) {
  const subscriptionId = objectId(subscription);
  const purchase = await findPurchaseBySubscription(subscriptionId);
  if (purchase && purchase.data.enrolmentStatus === 'revoked') return;
  const metadata = subscription.metadata || {};
  const courseId = String((purchase && purchase.data.courseId) || metadata.course_id || '');
  const email = String((purchase && purchase.data.email) || await getCustomerEmail(objectId(subscription.customer))).toLowerCase();
  const teachableUserId = purchase && purchase.data.teachableUserId;

  if (!courseId || !email) {
    console.warn(`[stripe] cannot revoke subscription ${subscriptionId}: missing course or email`);
    return;
  }

  await revokeTeachableAccess({
    email,
    teachableUserId,
    courseId,
    reason,
    purchaseRef: purchase && purchase.ref,
  });
}

async function handleInvoicePaymentFailed(invoice) {
  const subscriptionId = invoiceSubscriptionId(invoice);
  if (!subscriptionId) return;

  const subscription = await stripeRequest(`/v1/subscriptions/${encodeURIComponent(subscriptionId)}`);
  const installments = parseInt((subscription.metadata && subscription.metadata.installments) || '0', 10);
  if (!installments || installments <= 1) return;

  const attemptCount = Number(invoice.attempt_count || 1);
  await updatePurchaseBySubscription(subscriptionId, {
    lastFailedInvoiceId: invoice.id,
    lastPaymentFailureAt: admin.firestore.FieldValue.serverTimestamp(),
    failedAttemptCount: attemptCount,
    paymentPlanStatus: attemptCount >= 2 ? 'grace-exhausted' : 'grace',
  });

  if (attemptCount >= 2) {
    if (subscription.status !== 'canceled') {
      await stripeRequest(`/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { method: 'DELETE' });
    }
    await revokeForSubscription(subscription, 'installment-payment-failed-after-grace');
  }
}

async function handleSubscriptionDeleted(subscription) {
  const subscriptionId = objectId(subscription);
  const installments = parseInt((subscription.metadata && subscription.metadata.installments) || '0', 10);
  if (!installments || installments <= 1) return;

  const invoices = await listPaidInvoices(subscriptionId);
  if (invoices.length >= installments) {
    await updatePurchaseBySubscription(subscriptionId, {
      paymentPlanStatus: 'complete',
      subscriptionCancelReason: 'installments-complete',
    });
    return;
  }

  await revokeForSubscription(subscription, 'subscription-cancelled-before-installments-complete');
}

async function handleChargeRefunded(charge) {
  const amount = Number(charge.amount || 0);
  const refunded = Number(charge.amount_refunded || 0);
  if (!charge.refunded && refunded < amount) return;

  const paymentIntentId = objectId(charge.payment_intent);
  const customerId = objectId(charge.customer);
  let metadata = {};
  let purchase = null;

  if (paymentIntentId) {
    purchase = await findPurchaseByPaymentIntent(paymentIntentId);
    const paymentIntent = await stripeRequest(`/v1/payment_intents/${encodeURIComponent(paymentIntentId)}`);
    metadata = paymentIntent.metadata || {};
  }

  let offer = getOffer(metadata.offer) || getOffer(purchase && purchase.data.offer);
  let courseId = metadata.course_id || (purchase && purchase.data.courseId) || (offer && offer.courseId) || '';
  let teachableUserId = purchase && purchase.data.teachableUserId;
  let purchaseRef = purchase && purchase.ref;

  if (!offer && charge.invoice) {
    const invoice = await stripeRequest(`/v1/invoices/${encodeURIComponent(objectId(charge.invoice))}`);
    const subscriptionId = invoiceSubscriptionId(invoice);
    if (subscriptionId) {
      purchase = purchase || await findPurchaseBySubscription(subscriptionId);
      const subscription = await stripeRequest(`/v1/subscriptions/${encodeURIComponent(subscriptionId)}`);
      metadata = subscription.metadata || {};
      offer = offer || getOffer(metadata.offer) || getOffer(purchase && purchase.data.offer);
      courseId = courseId || metadata.course_id || (purchase && purchase.data.courseId) || (offer && offer.courseId) || '';
      teachableUserId = teachableUserId || (purchase && purchase.data.teachableUserId);
      purchaseRef = purchaseRef || (purchase && purchase.ref);
    }
  }

  if (!offer && customerId) {
    purchase = purchase || await findLatestPurchaseByCustomer(customerId);
    offer = getOffer(purchase && purchase.data.offer);
    courseId = courseId || (purchase && purchase.data.courseId) || (offer && offer.courseId) || '';
    teachableUserId = teachableUserId || (purchase && purchase.data.teachableUserId);
    purchaseRef = purchaseRef || (purchase && purchase.ref);
  }

  if (!offer || !courseId) {
    console.warn(`[stripe] cannot process refund for charge ${charge.id}: offer or course missing`);
    return;
  }

  const email = String((purchase && purchase.data.email) || await getCustomerEmail(customerId)).toLowerCase();
  if (!email) return;
  await revokeTeachableAccess({
    email,
    teachableUserId,
    courseId,
    reason: 'stripe-charge-refunded',
    purchaseRef,
  });
}

async function processStripeEvent(event) {
  const object = event.data && event.data.object;
  if (!object) return;

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = await retrieveCheckoutSession(object.id);
    await fulfilStripeCheckout(session, event.type);
    return;
  }

  if (event.type === 'invoice.paid') {
    await handleInvoicePaid(object);
    return;
  }

  if (event.type === 'invoice.payment_failed') {
    await handleInvoicePaymentFailed(object);
    return;
  }

  if (event.type === 'customer.subscription.deleted') {
    await handleSubscriptionDeleted(object);
    return;
  }

  if (event.type === 'charge.refunded') {
    await handleChargeRefunded(object);
  }
}

exports.createStripeCheckoutSession = async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const offer = getOffer(req.body && req.body.offer);
    if (!offer) {
      res.status(400).json({ error: 'Unknown checkout offer' });
      return;
    }
    if (!offer.priceId) {
      res.status(503).json({ error: `Stripe price is not configured for ${offer.key}` });
      return;
    }

    const email = typeof req.body.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email)
      ? req.body.email.trim().toLowerCase()
      : '';
    const requestedPromo = typeof req.body.promo === 'string' ? req.body.promo.trim().toUpperCase() : '';
    const webinarPromoCode = (process.env.STRIPE_PROMO_FOUNDATIONS_WEBINAR_CODE || '').trim().toUpperCase();
    const webinarPromoId = process.env.STRIPE_PROMO_FOUNDATIONS_WEBINAR_ID || '';
    if (requestedPromo) {
      if (offer.key !== 'foundations' || !webinarPromoCode || !webinarPromoId || requestedPromo !== webinarPromoCode) {
        res.status(400).json({ error: 'This promotion link is not valid for the selected enrolment offer' });
        return;
      }
    }
    const base = checkoutBaseUrl();
    const successUrl = `${base}/course/checkout-success/?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${base}${offer.cancelPath}`;

    const params = {
      mode: offer.mode,
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: offer.key,
      'adaptive_pricing[enabled]': 'false',
      billing_address_collection: 'auto',
      'line_items[0][quantity]': '1',
      'line_items[0][price]': offer.priceId,
      'metadata[offer]': offer.key,
      'metadata[course_id]': offer.courseId || '',
    };

    if (requestedPromo) {
      params['discounts[0][promotion_code]'] = webinarPromoId;
      params['metadata[promo_code]'] = requestedPromo;
    } else {
      params.allow_promotion_codes = 'false';
    }

    if (process.env.STRIPE_AUTOMATIC_TAX === 'true') {
      params['automatic_tax[enabled]'] = 'true';
      params['tax_id_collection[enabled]'] = 'true';
    }

    if (email) params.customer_email = email;

    if (offer.mode === 'subscription') {
      params['subscription_data[metadata][offer]'] = offer.key;
      params['subscription_data[metadata][course_id]'] = offer.courseId;
      params['subscription_data[metadata][installments]'] = String(offer.installments || 3);
      params['metadata[installments]'] = String(offer.installments || 3);
    } else {
      params['payment_intent_data[metadata][offer]'] = offer.key;
      params['payment_intent_data[metadata][course_id]'] = offer.courseId || '';
    }

    const session = await stripeRequest('/v1/checkout/sessions', { method: 'POST', params });
    res.status(200).json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error('createStripeCheckoutSession error:', err);
    res.status(500).json({ error: err.message || 'Could not create checkout session' });
  }
};

exports.verifyStripeCheckoutSession = async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  try {
    const sessionId = req.method === 'GET'
      ? req.query.session_id
      : (req.body && req.body.session_id);
    if (!sessionId || !String(sessionId).startsWith('cs_')) {
      res.status(400).json({ error: 'Invalid checkout session id' });
      return;
    }

    const session = await retrieveCheckoutSession(String(sessionId));
    const result = await fulfilStripeCheckout(session, 'success-page');
    res.status(200).json({
      status: result.status,
      offer: result.offerKey,
      courseId: result.courseId,
      paymentStatus: session.payment_status,
      mode: session.mode,
    });
  } catch (err) {
    console.error('verifyStripeCheckoutSession error:', err);
    res.status(500).json({ error: 'Could not verify checkout session' });
  }
};

function verifyStripeSignature(rawBody, signatureHeader, secret) {
  if (!signatureHeader) return { ok: false, error: 'Missing Stripe signature' };
  const parts = {};
  for (const piece of signatureHeader.split(',')) {
    const idx = piece.indexOf('=');
    if (idx > 0) parts[piece.slice(0, idx)] = piece.slice(idx + 1);
  }
  if (!parts.t || !parts.v1) return { ok: false, error: 'Malformed Stripe signature' };

  const expected = crypto.createHmac('sha256', secret).update(`${parts.t}.${rawBody}`).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(parts.v1, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, error: 'Stripe signature mismatch' };
  }

  if (Math.abs(Date.now() / 1000 - parseInt(parts.t, 10)) > 300) {
    return { ok: false, error: 'Stale Stripe webhook event' };
  }

  return { ok: true };
}

exports.stripeWebhook = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    res.status(503).json({ error: 'STRIPE_WEBHOOK_SECRET is not configured' });
    return;
  }

  const rawBody = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(req.body || {});
  const verification = verifyStripeSignature(rawBody, req.headers['stripe-signature'], secret);
  if (!verification.ok) {
    res.status(401).json({ error: verification.error });
    return;
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    res.status(400).json({ error: 'Invalid webhook JSON' });
    return;
  }

  if (!event.id || !event.type) {
    res.status(400).json({ error: 'Malformed Stripe event' });
    return;
  }

  const eventRef = db().collection('stripeWebhookEvents').doc(event.id);
  const existing = await eventRef.get();
  if (existing.exists && existing.data() && existing.data().status === 'completed') {
    res.status(200).json({ received: true, duplicate: true });
    return;
  }

  await eventRef.set({
    type: event.type,
    status: 'processing',
    receivedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });

  try {
    await processStripeEvent(event);
    await eventRef.set({
      status: 'completed',
      completedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    res.status(200).json({ received: true });
  } catch (err) {
    console.error(`stripeWebhook ${event.type} error:`, err);
    await eventRef.set({
      status: 'failed',
      error: err.message,
      failedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

exports._private = {
  getOffers,
  verifyStripeSignature,
  isSessionPaid,
};
