# QC Ledger — stripe-checkout
<!-- qc-ledger v1 -->

| Gate | Artifacts | Checked | Status | Evidence | Notes |
|------|-----------|---------|--------|----------|-------|
| implementation | ../../functions/stripeCheckout.js,../../functions/index.js,../../public/course/checkout/index.html,../../public/course/checkout-success/index.html,../../public/course/index.html,../../public/course/first-ground/index.html,../../firebase.json | 2026-12-11T06:29:52 | PASS | implementation-evidence.md | Build, deploy, link migration, Stripe hardening and Teachable closure complete |
| visual | ../../public/course/checkout/index.html,../../public/course/checkout-success/index.html | 2026-12-11T06:19:19 | PASS | visual-evidence.md | Desktop/mobile recovery states and live Stripe page inspected |
| verification | ../../functions/stripeCheckout.js,../../functions/index.js,../../public/course/checkout/index.html,../../public/course/checkout-success/index.html | 2026-12-11T06:29:52 | PASS | verification-evidence.md | Live non-charging checks passed; native Teachable paid checkout paths 404; no real purchase completed |
