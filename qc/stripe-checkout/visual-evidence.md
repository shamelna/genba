# Visual evidence — checkout flow

Reviewed rendered checkout/error states in Playwright against the Genba visual direction: dark navy surface, amber accent, centred card, readable hierarchy, no horizontal overflow apparent in captured states.

Artifacts:
- `checkout-desktop.png` — checkout error/loading layout, desktop.
- `success-error-desktop.png` — confirmation-page attention state, desktop.
- `success-error-mobile.png` — confirmation-page attention state, small viewport/mobile layout.

Note: after backend deployment the normal checkout route redirects rapidly to Stripe, so the captured checkout page intentionally shows its user-facing recovery state; the Stripe-hosted page itself was separately inspected live.
