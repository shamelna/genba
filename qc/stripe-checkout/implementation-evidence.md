# Implementation evidence — Stripe checkout

- `node --check functions/stripeCheckout.js` passed.
- Production build passed: root `npm run build`, assessment app `npm run build`, and `public/course` copied into `dist/course`.
- Firebase Functions deployed successfully: `createStripeCheckoutSession`, `verifyStripeCheckoutSession`, `stripeWebhook`.
- Landing-page checkout links now point to `/course/checkout/?offer=foundations` and `/course/checkout/?offer=first-ground`; no Teachable pricing-plan purchase links remain in `public/course/index.html` or `public/course/first-ground/index.html`.
- Firebase Hosting rewrites exist for `/course/checkout/**` and `/course/checkout-success/**` before the broad `/course/**` rewrite.
- Checkout creation uses live Stripe catalogue prices, disables Stripe promotion codes, and disables Adaptive Pricing so checkout remains USD-denominated.

- Teachable native paid plans archived reversibly after deployment so purchasing is exclusive to Stripe; direct archived purchase URLs return 404.
- Stripe invoice handling supports both pre-Basil and Basil webhook object shapes.
