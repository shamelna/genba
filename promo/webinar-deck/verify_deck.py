import json
import os
import urllib.error
import urllib.request
import zipfile
from datetime import datetime
from decimal import Decimal
from pathlib import Path
from zoneinfo import ZoneInfo

import cv2
from pptx import Presentation

ROOT = Path(__file__).resolve().parent
PPTX = ROOT / 'genba-webinar-2027-01-07-v2.pptx'
OUT = ROOT / 'verify_deck.txt'
lines = []

def line(text):
    lines.append(str(text))

# Deck structure and content checks.
prs = Presentation(str(PPTX))
texts = []
notes = []
footer_bad = []
for idx, slide in enumerate(prs.slides, start=1):
    st = []
    for shape in slide.shapes:
        if hasattr(shape, 'text') and shape.text.strip():
            st.append(shape.text)
            left = shape.left / 914400
            top = shape.top / 914400
            if left > 9.0 and top > 4.8 and shape.text.strip().isdigit() and int(shape.text.strip()) != idx:
                footer_bad.append((idx, shape.text.strip()))
    texts.append('\n'.join(st))
    notes.append(slide.notes_slide.notes_text_frame.text if slide.has_notes_slide else '')
all_text = '\n'.join(texts)
all_notes = '\n'.join(notes)
with zipfile.ZipFile(PPTX) as z:
    media = [i for i in z.infolist() if i.filename.startswith('ppt/media/')]

line(f'file: {PPTX.name}')
line(f'file size MB: {PPTX.stat().st_size/1e6:.2f}')
line(f'slides: {len(prs.slides)}')
line(f'narration notes: {sum(1 for n in notes if n.strip())}')
line(f'media items: {len(media)}')
line(f'media total MB: {sum(i.file_size for i in media)/1e6:.2f}')
line(f'footer number mismatches: {footer_bad or 0}')
line(f"weekday 7 Jan 2027: {datetime(2027,1,7).strftime('%A')}")
line(f"weekday 15 Jan 2027: {datetime(2027,1,15).strftime('%A')}")

required = {
    'course walkthrough title': 'What the Foundations journey looks like' in all_text,
    'module count': '4 modules · 16 habits · 16 weeks · self-paced' in all_text,
    'offer headline': '10% off Genba Ikigai Foundations' in all_text,
    'price pair': 'US$999 → US$899.10' in all_text,
    'expiry': 'Offer valid until 15 January 2027.' in all_text,
    'corporate assessment': 'Complete the free corporate self-assessment' in all_text,
    'tailored proposal': 'scoped and priced per organisation' in all_text,
    'book link': 'mybook.to/MarkForkun-GenbaIkigai' in all_text,
    'email': 'learn@kaizenacademy.com.au' in all_text,
    'offer notes price': 'eight hundred and ninety-nine dollars and ten cents' in all_notes,
    'offer notes expiry': 'fifteenth of January' in all_notes,
}
for name, ok in required.items():
    line(f'required {name}: {ok}')

banned = ['Sarah', 'Kenji', 'Yokoten Publications', 'Warsaw', 'Webinar 1', 'cameras', 'mics', '(add price)', '(+free consulting', 'The course walkthrough — content']
for term in banned:
    line(f"banned/placeholder '{term}': {all_text.count(term) + all_notes.count(term)}")

# QR payload checks.
for filename, expected in {
    '_qr_webinar_checkout.png': 'https://genba.kaizenacademy.education/course/checkout/?offer=foundations&promo=GENBA10JAN7',
    '_qr_assessment.png': 'https://genba.kaizenacademy.education/assessment/',
}.items():
    img = cv2.imread(str(ROOT / filename))
    val, _, _ = cv2.QRCodeDetector().detectAndDecode(img)
    line(f'QR {filename}: {val == expected} ({val})')

# Price arithmetic.
standard = Decimal('999.00')
discounted = (standard * Decimal('0.90')).quantize(Decimal('0.01'))
line(f'price arithmetic: 999.00 * 0.90 = {discounted}')

# Live Stripe + endpoint verification. Values are never printed.
env = {}
for row in Path('D:/junctions/genba-ikigai/functions/.env').read_text().splitlines():
    if '=' in row and not row.strip().startswith('#'):
        k, v = row.split('=', 1)
        env[k.strip()] = v.strip().strip('"').strip("'")
key = env['STRIPE_SECRET_KEY']
req = urllib.request.Request('https://api.stripe.com/v1/promotion_codes/' + env['STRIPE_PROMO_FOUNDATIONS_WEBINAR_ID'], headers={'Authorization': 'Bearer ' + key})
with urllib.request.urlopen(req, timeout=30) as r:
    promo = json.loads(r.read().decode())
exp_utc = datetime.fromtimestamp(promo['expires_at'], ZoneInfo('UTC'))
exp_cet = exp_utc.astimezone(ZoneInfo('Europe/Berlin'))
line(f"stripe promo code: {promo['code']} active={promo['active']} expires_cet={exp_cet.isoformat()}")

payload = json.dumps({'offer': 'foundations', 'promo': 'GENBA10JAN7'}).encode()
req = urllib.request.Request('https://us-central1-genba-d778a.cloudfunctions.net/createStripeCheckoutSession', data=payload, headers={'Content-Type': 'application/json'}, method='POST')
with urllib.request.urlopen(req, timeout=30) as r:
    checkout = json.loads(r.read().decode())
req = urllib.request.Request('https://api.stripe.com/v1/checkout/sessions/' + checkout['sessionId'], headers={'Authorization': 'Bearer ' + key})
with urllib.request.urlopen(req, timeout=30) as r:
    sess = json.loads(r.read().decode())
line(f"live checkout test: amount_total={sess['amount_total']} currency={sess['currency']} discount={sess['total_details']['amount_discount']} payment_status={sess['payment_status']}")
line(f"live checkout metadata: offer={sess['metadata'].get('offer')} promo={sess['metadata'].get('promo_code')}")

# Deployed static checkout page contains the promo forwarding code.
html = urllib.request.urlopen('https://genba.kaizenacademy.education/course/checkout/?offer=foundations&promo=GENBA10JAN7', timeout=30).read().decode('utf-8', 'ignore')
line('deployed checkout promo parsing: ' + str("params.get('promo')" in html))
line('deployed checkout posts promo: ' + str('JSON.stringify({ offer, promo })' in html))

OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('\n'.join(lines))
