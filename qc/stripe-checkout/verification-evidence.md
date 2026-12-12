# Verification evidence — live Stripe/backend checks

- Live `createStripeCheckoutSession` returned HTTP 200 for both `foundations` and `first-ground`.
- Test checkout sessions were expired immediately after creation; no payment was made.
- Deployed subscription checkout inspection: mode `subscription`, currency `usd`, amount `15000`, `allow_promotion_codes=false`, `presentment=false` after disabling Adaptive Pricing.
- Stripe-hosted checkout loaded successfully from the local checkout redirect and showed no promotion-code field.
- Stripe webhook endpoint is enabled at `https://us-central1-genba-d778a.cloudfunctions.net/stripeWebhook` with events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `invoice.paid`, `invoice.payment_failed`, `customer.subscription.deleted`, `charge.refunded`.
- Correctly signed synthetic webhook returned HTTP 200 `{"received":true}`; bad signature returned HTTP 401.
- `verifyStripeCheckoutSession` on an expired unpaid session returned HTTP 200 with `status=pending`, `paymentStatus=unpaid`, and did not enrol.
- Live browser check initially exposed Adaptive Pricing (`A$239.40/month`); root cause fixed by `adaptive_pricing[enabled]=false`, redeployed, and API verification then showed `currency=usd`, `amount=15000`, `presentment=false`.

- Post-hardening deployment re-verified: signed synthetic webhook HTTP 200; live First Ground checkout creation HTTP 200 with `currency=usd`, `amount=15000`, promo codes disabled, no presentment conversion; test session expired.
- Stripe Basil compatibility hardening added for invoice subscription extraction (`invoice.parent.subscription_details.subscription` with legacy fallback).
- Teachable native purchase paths closed by archiving paid plans: full-course `6782301` and `6798817`; First Ground `6867490` and test plan `6869084`. Direct `/purchase?product_id=...` URLs for all four returned HTTP 404 after archiving. Full-course free 21-day plan intentionally left active.
