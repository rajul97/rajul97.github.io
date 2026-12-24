"""Draws the screen and code textures used by the Blender scenes. All data is invented."""
import os, random, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "textures")
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
F = lambda s: ImageFont.truetype(MONO, s)
LIME, INK, DIM, AMBER, BG = (190, 226, 106), (232, 236, 230), (120, 132, 124), (255, 180, 84), (10, 13, 13)
random.seed(7)
CODE = """SigninLogs_Demo
| where ResultType == "50126"
| summarize Accounts = dcount(UserPrincipalName)
    by IPAddress, bin(TimeGenerated, 10m)
| where Accounts >= 5
def failed_accounts(events, window):
    seen = defaultdict(set)
    for e in events:
        if e.result != 0:
            seen[e.ip].add(e.user)
    return seen
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625}
| Group-Object { $_.Properties[19].Value }
203.0.113.45  user07@example.com  result=0
203.0.113.45  user03@example.com  result=50126
tcp 198.51.100.20:49822 > 192.0.2.10:443 [SYN]
| extend Hour = hourofday(TimeGenerated)
| join kind=inner Spray on IPAddress
if len(ports[src]) > PORT_SCAN_THRESHOLD:""".split("\n")

def code_sheet():
    """Tileable monochrome sheet of code, used by the portrait shader."""
    im = Image.new("L", (1024, 1024), 0); d = ImageDraw.Draw(im)
    for r in range(32):
        x = random.randint(-260, 0)
        while x < 1024:
            t = random.choice(CODE).strip()
            d.text((x, r * 32 + 4), t, font=F(20), fill=random.choice([255, 220, 170, 120])); x += int(d.textlength(t, F(20))) + 50
    return im

def screen(kind):
    im = Image.new("RGB", (512, 320), BG); d = ImageDraw.Draw(im)
    if kind == "code":
        for i, l in enumerate(CODE[:14]):
            d.text((16, 14 + i * 21), f"{i+1:>2}", font=F(13), fill=(70, 80, 74)); d.text((48, 14 + i * 21), l[:54], font=F(13), fill=LIME if l.startswith("|") else INK)
    elif kind == "queue":
        for i in range(9):
            y = 18 + i * 32; hot = i == 2
            d.rectangle((14, y, 498, y + 24), fill=(48, 36, 16) if hot else (20, 25, 24)); d.rectangle((14, y, 19, y + 24), fill=AMBER if hot else DIM)
            d.text((30, y + 5), f"09:{10+i*4:02d}  {'password spray' if hot else 'sign-in event'}  user{i+1:02d}", font=F(13), fill=INK if hot else DIM)
    elif kind == "chart":
        for i in range(16):
            h = 210 if i == 10 else random.randint(20, 90); d.rectangle((24 + i * 29, 290 - h, 44 + i * 29, 290), fill=AMBER if i == 10 else (96, 128, 72))
        d.line((14, 291, 498, 291), fill=DIM, width=2)
    else:
        pts = [(random.randint(40, 470), random.randint(36, 284)) for _ in range(16)]
        for i, a in enumerate(pts):
            for b in pts[i + 1:]:
                if (a[0]-b[0])**2 + (a[1]-b[1])**2 < 14000: d.line((a, b), fill=(70, 92, 60), width=2)
        for i, (x, y) in enumerate(pts): r = 9 if i % 5 == 0 else 5; d.ellipse((x-r, y-r, x+r, y+r), fill=AMBER if i == 5 else LIME)
    return im

os.makedirs(ROOT, exist_ok=True)
sheet = code_sheet(); sheet.save(os.path.join(ROOT, "code.png"))
atlas = Image.new("RGB", (1024, 640))
for i, k in enumerate(["code", "queue", "chart", "map"]): atlas.paste(screen(k), ((i % 2) * 512, (i // 2) * 320))
atlas.save(os.path.join(ROOT, "screens.png"))
PUB = os.path.join(ROOT, "..", "..", "public")
sheet.save(os.path.join(PUB, "portrait", "code.webp"), quality=60); atlas.save(os.path.join(PUB, "models", "screens.webp"), quality=80)
