"""Regenerate the entry illustration from results.json using Pillow."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
data = json.loads((ROOT / "results.json").read_text(encoding="utf-8"))
cert = data["two_electron_certificate"]
paper, ink, teal, gold = "#f7f4eb", "#183733", "#00685a", "#efae58"
image = Image.new("RGB", (1440, 960), paper)
canvas = ImageDraw.Draw(image)

def font(size, family):
    names = {"serif": ["georgia.ttf", "DejaVuSerif.ttf"],
             "sans": ["segoeui.ttf", "DejaVuSans.ttf"],
             "mono": ["consola.ttf", "DejaVuSansMono.ttf"]}
    for name in names[family]:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    raise RuntimeError(f"Install a {family} font listed in make_figure.py")

def text(x, y, s, size, family="sans", color=ink, anchor="la"):
    canvas.text((x,y), s,font=font(size,family),fill=color,anchor=anchor)

canvas.rectangle((0,0,1440,116),fill=ink)
text(66,27,"SectorCheck",51,"serif",paper)
text(1374,52,"COMPUTATIONAL PHYSICS   /   OSC–01614",21,"mono","#cceada","ra")
text(64,145,"The energy cost of a pair signal",70,"serif")
text(68,247,"Two electrons on a periodic 6 × 6 square lattice at U/t = 8",30)
lx,rx,top,base=157,881,365,760
def x(v): return lx+(rx-lx)*v/0.005
def y(v): return base-(base-top)*v/0.36
alpha=cert["generalized_upper"]
canvas.rectangle((lx,top,rx,base),fill="#e9f0e5")
canvas.polygon([(lx,base),(rx,y(.005/alpha)),(rx,base)],fill="#e8dcca")
text(lx,311,"Excess energy above ground (t)",24)
for t in [0,.1,.2,.3]:
    canvas.line((lx,y(t),rx,y(t)),fill="#b2bfae",width=1)
    text(lx-15,y(t),f"{t:.1f}",20,"mono",anchor="rm")
for p in [0,.001,.002,.003,.004,.005]:
    text(x(p),base+15,f"{p:.3f}",19,"mono",anchor="ma")
canvas.line((lx,top,lx,base,rx,base),fill=ink,width=2)
canvas.line((lx,base,rx,y(.005/alpha)),fill=teal,width=6)
p=cert["printed_p"]; needed=cert["min_energy_above_ground_in_t"]
for yi in range(round(y(needed))+10,round(y(.1)),13):
    canvas.line((x(p),yi,x(p),min(yi+5,y(.1))),fill=ink,width=3)
for yy,fill in [(y(needed),teal),(y(.1),gold)]:
    xx=x(p);canvas.ellipse((xx-9,yy-9,xx+9,yy+9),outline=ink,width=2,fill=fill)
text((lx+rx)/2,814,"Translation-averaged pair correlation P",24,anchor="ma")
canvas.line((942,325,942,850),fill="#aeb9a8",width=1)
text(976,336,"PUBLISHED VALUE",20,"mono",teal)
text(974,377,f"{p:.5f}",56,"serif")
text(976,472,"Required excess energy",27)
text(974,513,"≥ 0.18147 t",53,"serif",teal)
text(976,609,"Required excited weight",27)
text(974,650,"≥ 2.547%",53,"serif",teal)
canvas.ellipse((979,773,996,790),outline=ink,width=2,fill=gold)
text(1009,764,"Trial example: 0.100 t",24)
text(976,807,"Too low for this signal.",23)
canvas.line((64,885,1374,885),fill=ink,width=2)
text(64,904,"Finite-model consistency test  /  R = (3,3)  /  one up + one down",19,"mono")
image.save(ROOT / "sectorcheck-cover.png", optimize=True)
