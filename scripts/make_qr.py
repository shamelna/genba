"""Generate a branded QR code for the Genba Ikigai landing page.

Output:
  assets/qr/genba-qr-landing.png      - QR only (square, transparent-safe)
  assets/qr/genba-qr-card.png         - QR with caption for print/slides
"""

import qrcode
from qrcode.image.styledpil import StyledPilImage
from qrcode.image.styles.moduledrawers.pil import RoundedModuleDrawer
from qrcode.image.styles.colormasks import SolidFillColorMask
from PIL import Image, ImageDraw, ImageFont

URL = "https://genba.kaizenacademy.education/course/"

# Genba Ikigai palette (tailwind.config.js)
GI_DEEP = (0x1C, 0x2B, 0x3A)
GI_GOLD = (0xFF, 0xD5, 0x59)
GI_TEAL = (0x4A, 0xB3, 0xA0)
WHITE = (0xFF, 0xFF, 0xFF)

LOGO = "assets/App Logo.png"          # stacked stones mark
OUT_QR = "assets/qr/genba-qr-landing.png"
OUT_CARD = "assets/qr/genba-qr-card.png"

qr = qrcode.QRCode(
    error_correction=qrcode.constants.ERROR_CORRECT_H,
    box_size=40,
    border=3,
)
qr.add_data(URL)
qr.make(fit=True)

# Data modules + finder eyes: deep navy rounded modules on white.
img = qr.make_image(
    image_factory=StyledPilImage,
    module_drawer=RoundedModuleDrawer(),
    color_mask=SolidFillColorMask(front_color=GI_DEEP, back_color=WHITE),
).convert("RGBA")

W, H = img.size
draw = ImageDraw.Draw(img)

# NOTE: finder eyes are left untouched. Restyling them (rounded dots or
# light accent colours) breaks detection on stricter decoders — verified
# with OpenCV QRCodeDetector. Branding comes from the rounded navy
# modules and the gold-ringed logo badge instead.

# Centre badge: white rounded square with gold ring, stones logo inside.
badge = int(W * 0.22)
bx0 = (W - badge) // 2
by0 = (H - badge) // 2
draw.rounded_rectangle(
    [bx0, by0, bx0 + badge, by0 + badge],
    radius=int(badge * 0.22), fill=WHITE,
)
ring = max(4, int(badge * 0.035))
draw.rounded_rectangle(
    [bx0, by0, bx0 + badge, by0 + badge],
    radius=int(badge * 0.22), outline=GI_GOLD, width=ring,
)

logo = Image.open(LOGO).convert("RGBA")
inner = int(badge * 0.78)
logo = logo.resize((inner, inner), Image.LANCZOS)
img.alpha_composite(
    logo, (bx0 + (badge - inner) // 2, by0 + (badge - inner) // 2)
)

img.save(OUT_QR)
print("saved", OUT_QR, img.size)

# --- Print card version ---------------------------------------------------
CAPTION_TOP = "GENBA IKIGAI"
CAPTION_BOT = "genba.kaizenacademy.education/course"

pad = int(W * 0.14)
card_w = W + pad * 2
card_h = H + pad * 2 + int(W * 0.16)
card = Image.new("RGBA", (card_w, card_h), GI_DEEP + (255,))
card.alpha_composite(img, (pad, pad))
cd = ImageDraw.Draw(card)

def font(size, bold=True):
    name = "segoeuib.ttf" if bold else "segoeui.ttf"
    try:
        return ImageFont.truetype(name, size)
    except OSError:
        return ImageFont.load_default()

f_top = font(int(W * 0.055))
f_bot = font(int(W * 0.038), bold=False)

y = pad + H + int(W * 0.035)
for text, f, col in [
    (CAPTION_TOP, f_top, GI_GOLD),
    (CAPTION_BOT, f_bot, WHITE),
]:
    bbox = cd.textbbox((0, 0), text, font=f)
    cd.text(((card_w - (bbox[2] - bbox[0])) / 2, y), text, font=f, fill=col)
    y += int(W * 0.07)

card.save(OUT_CARD)
print("saved", OUT_CARD, card.size)
