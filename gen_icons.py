from PIL import Image, ImageDraw

for s in [192, 512]:
    img = Image.new("RGB", (s, s), "#4f46e5")
    d = ImageDraw.Draw(img)
    d.text((s//3, s//3), "R", fill="white")
    img.save(f"public/icon-{s}.png")
    print(f"Created icon-{s}.png")