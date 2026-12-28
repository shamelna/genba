# Bake the Genba Ikigai deck background: dusk-cairn photo at 10% opacity
# over deep navy #0F172A. Standing rule: genba-ikigai-brain/workflows/build-a-slide-deck.md
from PIL import Image
img = Image.open('cairn-bg-src.png').convert('RGB').resize((1920, 1080), Image.LANCZOS)
navy = Image.new('RGB', (1920, 1080), (15, 23, 42))
Image.blend(navy, img, 0.10).save('genba-cairn-bg.png')
print('baked genba-cairn-bg.png')
