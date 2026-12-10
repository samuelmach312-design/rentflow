from PIL import Image, ImageDraw, ImageFont
import os

for s in [192, 512]:
    img = Image.new("RGB", (s, s), "#4f46e5")
    d = ImageDraw.Draw(img)
    # Try big font, fallback to default
    try:
        # Windows has Arial Bold
        font = ImageFont.truetype("C:\\Windows\\Fonts\\arialbd.ttf", int(s * 0.6))
    except:
        font = ImageFont.load_default()
    # Center the R
    bbox = d.textbbox((0, 0), "R", font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    d.text(((s - tw)//2, (s - th)//2 - 10), "R", fill="white", font=font)
    img.save(f"public/icon-{s}.png")
    print(f"Created icon-{s}.png - {os.path.getsize(f'public/icon-{s}.png')} bytes")