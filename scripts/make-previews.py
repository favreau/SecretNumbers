"""Illustrations vectorielles de l’accueil Secret Numbers."""
from pathlib import Path
from math import sin, cos, pi
import re

root = Path(__file__).resolve().parents[1]
out = root / "previews" / "games"
out.mkdir(parents=True, exist_ok=True)

def circle(x, y, r, color, extra=""):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}" {extra}/>'

def path(d, color="none", stroke="none", width=1, extra=""):
    return f'<path d="{d}" fill="{color}" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'

def rect(x,y,w,h,c,r=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}"/>'

def ellipse(x,y,rx,ry,c,angle=0,stroke="none",w=1):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" stroke="{stroke}" stroke-width="{w}" transform="rotate({angle} {x} {y})"/>'

def group(s, transform):
    return f'<g transform="{transform}">{s}</g>'

def poly(points,c,stroke="none",w=1):
    return path("M"+" L".join(f"{x:.1f} {y:.1f}" for x,y in points)+" Z",c,stroke,w)

def orbit(x,y,rx,ry,a,c):
    return ellipse(x,y,rx,ry,"none",a,c,2)

def wave(y,amp,phase=0,color="#65d8ed",width=2):
    pts=[(x,y+amp*sin(x*.047+phase)) for x in range(20,301,4)]
    return path("M"+" L".join(f"{x} {v:.1f}" for x,v in pts),"none",color,width)

def atom():
    return "".join(orbit(160,94,65,23,a,c) for a,c in [(0,"#65d8ed"),(60,"#a9a0ff"),(120,"#f7b76b")])+circle(160,94,12,"url(#gold)")+circle(215,82,5,"#e7faff")

def mountain():
    return poly([(34,143),(103,53),(135,94),(182,35),(279,143)],"#426786")+poly([(103,53),(135,94),(112,86),(96,96),(82,84)],"#c8e6f4")+poly([(182,35),(216,78),(194,70),(182,80),(165,67)],"#dcecf4")+path("M34 144 H279","none","#65d8ed",2)

def tree():
    s=path("M160 147 V94 M160 116 L124 83 M160 103 L190 73 M143 100 L133 69 M176 89 L173 58","none","#bf8961",8)
    for x,y,r in [(119,77,22),(136,55,24),(163,49,26),(192,62,23),(202,83,20),(155,80,24)]:
        s+=circle(x,y,r,"url(#green)")
    return s

def car(taxi=False):
    c="#f6bd50" if taxi else "#ef6576"
    return path("M29 145 H290","none","#52627b",3)+path("M65 117 L85 94 L117 89 L140 65 L195 65 L220 91 L250 103 L255 122 L64 122 Z",c)+poly([(128,89),(145,71),(189,71),(209,90)],"#233f57")+circle(103,122,17,"#182337")+circle(103,122,8,"#9db6c9")+circle(218,122,17,"#182337")+circle(218,122,8,"#9db6c9")+(rect(151,57,31,9,"#ffe39a",3) if taxi else path("M47 98 H79 M37 108 H64","none","#65d8ed",3))

def dna():
    s=""
    for i in range(13):
        x=45+i*19; a=i*.58
        s+=path(f"M{x} {90+34*sin(a):.1f} L{x} {90-34*sin(a):.1f}","none","#7795b4",2)
    for sign,c in [(1,"#65d8ed"),(-1,"#a9a0ff")]:
        pts=[(x,90+sign*34*sin((x-45)/19*.58)) for x in range(45,274,3)]
        s+=path("M"+" L".join(f"{x} {y:.1f}" for x,y in pts),"none",c,5)
    return group(s,"rotate(-24 160 90)")

def net():
    layers=[[(48,55+i*35) for i in range(3)],[(126,40+i*32) for i in range(4)],[(204,55+i*35) for i in range(3)],[(271,90)]]
    return "".join(path(f"M{x} {y} L{u} {v}","none","#537eaa",1.3) for a,b in zip(layers,layers[1:]) for x,y in a for u,v in b)+"".join(circle(x,y,8,"url(#cyan)") for layer in layers for x,y in layer)

def rings():
    return "".join(orbit(160,92,68,24,a,c) for a,c in [(0,"#65d8ed"),(45,"#a9a0ff"),(90,"#f7b76b"),(135,"#ed789e")])+circle(160,92,9,"url(#gold)")

def blocks():
    return "".join(rect(76+x*23,36+y*23,18,18,"url(#cyan)" if (x+y*3)%5<2 else "#253c55",4) for y in range(5) for x in range(8))

def rope():
    return "".join(path(d,"none",c,10) for d,c in [("M70 55 H140 Q155 55 155 70 V112 Q155 129 173 129 H245","#65d8ed"),("M70 91 V132 H117","#ed789e"),("M185 46 H240 V86","#f7b76b")])+ "".join(circle(x,y,8,"#e7faff") for x,y in [(70,55),(245,129),(70,91),(117,132),(185,46),(240,86)])

def wavecrest():
    return path("M29 135 Q90 126 124 78 Q163 20 221 45 Q258 61 270 94 Q228 67 202 84 Q171 108 213 135 Z","url(#cyan)")+path("M124 78 Q163 20 221 45 Q258 61 270 94 Q228 67 202 84","none","#dcf8ff",5)+wave(144,5)

def planet():
    return circle(160,90,44,"url(#violet)")+orbit(160,90,89,20,-18,"#f7b76b")+circle(140,72,8,"#c1b6ff")+circle(229,52,5,"#65d8ed")

def lens():
    return circle(160,91,55,"#233b52")+circle(160,91,43,"url(#cyan)")+circle(160,91,27,"#142438")+circle(160,91,15,"#08111e")+ellipse(145,73,10,5,"#e0faff",-30)

def magnet():
    return path("M105 48 V100 A55 55 0 0 0 215 100 V48","none","#ed789e",22)+rect(94,39,22,25,"#b7d4e5",4)+rect(204,39,22,25,"#b7d4e5",4)+path("M122 47 Q160 19 198 47 M128 62 Q160 42 192 62","none","#65d8ed",2)

def dice():
    return poly([(103,69),(163,39),(220,68),(158,100)],"#a9a0ff")+poly([(103,69),(158,100),(158,147),(103,115)],"#5467a2")+poly([(158,100),(220,68),(220,115),(158,147)],"#354977")+circle(159,69,7,"#e9ecff")+circle(130,103,5,"#e9ecff")+circle(188,109,5,"#e9ecff")

def fractal():
    return "".join(orbit(160+18*cos(i*.8),92+12*sin(i*.8),72-i*3.1,43-i*1.7,i*17,"#65d8ed" if i%2 else "#a9a0ff") for i in range(20))

def weather():
    return circle(196,66,29,"url(#gold)")+path("M81 121 Q62 103 83 92 Q92 65 119 79 Q145 55 165 83 Q193 80 197 103 Q200 123 180 126 Z","#a8c6df")+path("M101 137 l-8 13 M131 137 l-8 13 M161 137 l-8 13","none","#65d8ed",3)

def sail():
    return path("M74 126 H235 L210 144 H102 Z","#f7b76b")+path("M154 40 V125","none","#c5e1f4",4)+poly([(149,45),(92,116),(149,116)],"#e7f3ff")+poly([(160,51),(218,116),(160,116)],"#65d8ed")+wave(151,4)

def blackhole():
    return ellipse(160,91,88,30,"url(#gold)",-17)+ellipse(160,91,68,16,"#ed789e",-17)+circle(160,91,30,"#070b17")+orbit(160,91,48,13,-17,"#f7b76b")

def quantum():
    return circle(160,90,49,"none",'stroke="#7795b4" stroke-width="2"')+orbit(160,90,49,15,0,"#65d8ed")+orbit(160,90,18,49,0,"#a9a0ff")+path("M160 90 L188 54","none","#f7b76b",4)+circle(188,54,6,"url(#gold)")

def particle():
    return "".join(path(f"M160 92 Q{x} {y} {u} {v}","none",c,3) for x,y,u,v,c in [(185,35,244,43,"#65d8ed"),(118,48,62,55,"#a9a0ff"),(190,123,246,139,"#f7b76b"),(132,130,88,146,"#ed789e")])+circle(160,92,9,"url(#gold)")

def crystal():
    return poly([(103,107),(133,55),(163,43),(189,79),(183,126),(143,145)],"#52789d")+poly([(133,55),(163,43),(158,94),(103,107)],"#a9a0ff")+poly([(163,43),(189,79),(158,94)],"#a4def2")+poly([(103,107),(158,94),(143,145)],"#65d8ed")+poly([(158,94),(189,79),(183,126),(143,145)],"#6a82c2")

def iris():
    return circle(160,91,52,"#29465e")+ "".join(path(f"M{160+23*cos(a):.1f} {91+23*sin(a):.1f} L{160+48*cos(a):.1f} {91+48*sin(a):.1f}","none","#65d8ed" if i%2 else "#a9a0ff",2) for i in range(60) for a in [i*pi/30])+circle(160,91,22,"#10192a")+circle(148,78,6,"#e7faff")

def drone():
    return rect(100,67,120,48,"#465b78",16)+rect(120,74,80,30,"#1b2b42",10)+circle(140,89,7,"url(#cyan)")+circle(180,89,7,"url(#gold)")+path("M108 74 L78 54 M212 74 L242 54 M108 108 L78 129 M212 108 L242 129","none","#7795b4",7)+"".join(ellipse(x,y,23,5,"#8ba4ba") for x,y in [(75,51),(245,51),(75,132),(245,132)])

def hamster():
    return circle(126,54,18,"#bc805d")+circle(193,54,18,"#bc805d")+ellipse(160,97,51,43,"url(#gold)")+ellipse(160,116,34,22,"#f5d6a5")+circle(139,87,6,"#172337")+circle(181,87,6,"#172337")+ellipse(160,103,7,5,"#a85b61")+circle(137,85,2,"#fff")+circle(179,85,2,"#fff")

def taxi():
    return group(car(True),"translate(0 5)")

def iris_rings():
    return "".join(orbit(160,91,67,24,a,c) for a,c in [(0,"#65d8ed"),(45,"#a9a0ff"),(90,"#f7b76b")])+circle(160,91,13,"url(#cyan)")

def city():
    return "".join(rect(53+i*31,135-(32+(i*29)%65),24,32+(i*29)%65,"#446783",3)+ "".join(rect(59+i*31,143-(32+(i*29)%65)+j*13,5,6,"#f7b76b",1) for j in range((32+(i*29)%65)//13-1)) for i in range(7))+path("M41 137 H277","none","#65d8ed",3)

def laser():
    return path("M42 120 H110 L177 53 H268","none","#ef6576",4)+path("M94 135 L126 103 M161 40 L193 72","none","#a8c6df",7)+circle(268,53,13,"none",'stroke="#65d8ed" stroke-width="3"')+circle(268,53,4,"#fff")

def multiples():
    return "".join(rect(66+x*38,36+y*38,31,31,"#43617d" if (x+y)%3 else "#5963a4",7)+circle(81+x*38,51+y*38,4,"#65d8ed" if (x+y)%3 else "#f7b76b") for y in range(3) for x in range(5))

def quantum_wave():
    return "".join(wave(92,30,i*.55,c,2) for i,c in enumerate(["#445e99","#636bb7","#a9a0ff","#65d8ed","#b7e9f4"]))

def circles():
    return "".join(circle(160+38*cos(i*2*pi/7),91+38*sin(i*2*pi/7),28,c,'fill-opacity=".72"') for i,c in enumerate(["#65d8ed","#a9a0ff","#ed789e","#f7b76b","#75d3a4","#65d8ed","#a9a0ff"]))

def thread():
    pts=[(160+62*cos(i*pi/12),91+62*sin(i*pi/12)) for i in range(24)]
    return "".join(path(f"M{pts[i][0]:.1f} {pts[i][1]:.1f} L{pts[(i*7+5)%24][0]:.1f} {pts[(i*7+5)%24][1]:.1f}","none","#65d8ed",.9) for i in range(24))+"".join(circle(x,y,3,"#f7b76b") for x,y in pts)

def weave():
    return "".join(path("M"+" L".join(f"{160+(48+12*sin(5*a+i*.2))*cos(a):.1f} {91+(48+12*sin(5*a+i*.2))*sin(a):.1f}" for a in [j*2*pi/180 for j in range(181)]),"none","#65d8ed" if i%2 else "#a9a0ff",1.4) for i in range(16))

def atlas():
    return circle(160,91,58,"url(#cyan)")+path("M120 59 L147 46 165 60 151 76 163 89 143 107 124 95 111 79 Z M174 79 L202 72 211 93 192 112 177 133 164 112 Z","#80b68c")+orbit(160,91,73,18,-20,"#a9a0ff")

def lenscube():
    return poly([(109,70),(163,44),(213,70),(158,98)],"#a9a0ff")+poly([(109,70),(158,98),(158,146),(109,117)],"#527fa5")+poly([(158,98),(213,70),(213,117),(158,146)],"#65d8ed")+orbit(160,92,75,27,-25,"#f7b76b")

def render():
    return rect(63,38,194,111,"#263b54",9)+rect(70,45,180,96,"#17283d",5)+circle(125,103,23,"url(#gold)")+poly([(157,108),(184,63),(215,108)],"#a9a0ff")+path("M77 129 L244 129","none","#65d8ed",2)

def clock():
    return circle(160,91,50,"url(#violet)")+circle(160,91,40,"#19283e")+path("M160 58 V91 L185 103","none","#e7faff",4)+orbit(160,91,81,20,-15,"#f7b76b")

def ball():
    return path("M63 139 L250 119","none","#65d8ed",8)+circle(157,85,34,"url(#cyan)")+path("M124 88 Q101 98 87 101 M122 76 Q99 80 85 85","none","#7795b4",3)

def puzzle():
    return "".join(rect(94+x*45,32+y*42,38,35,"#314963",7)+circle(113+x*45,49+y*42,8,["#65d8ed","#a9a0ff","#f7b76b"][(x+y*2)%3]) for y in range(3) for x in range(3) if (x,y)!=(1,1))+rect(139,74,38,35,"#26334a",7)

def road():
    return poly([(127,44),(193,44),(285,151),(35,151)],"#30435d")+path("M127 44 L35 151 M193 44 L285 151","none","#65d8ed",3)+path("M160 49 V64 M160 77 V96 M160 112 V142","none","#dcecff",3)+group(car(),"translate(84 45) scale(.48)")

def rush():
    return path("M45 124 H116 L151 74 H208 L260 41","none","#65d8ed",9)+path("M65 139 H128 L160 96 H205","none","#a9a0ff",5)+circle(151,74,9,"url(#gold)")

def landscape():
    return mountain()+path("M51 130 Q100 108 142 122 T259 112","none","#f7b76b",3)

def tokamak():
    return ellipse(160,96,79,36,"#425c79",-12)+ellipse(160,91,47,19,"#142437",-12)+ "".join(orbit(160,91,58+i*4,24+i*2,-12,"#65d8ed" if i%2 else "#a9a0ff") for i in range(4))+circle(230,81,5,"#f7b76b")

def solar():
    return circle(223,55,22,"url(#gold)")+poly([(70,115),(125,74),(220,101),(165,141)],"#415c87")+ "".join(path(f"M{80+i*20} {109-i*4} L{167+i*12} {140-i*8}","none","#65d8ed",1.5) for i in range(5))+path("M81 109 L174 135 M100 94 L194 120","none","#65d8ed",2)

def molecule():
    pts=[(100,109),(137,62),(182,88),(219,49),(218,130),(151,137)]
    return "".join(path(f"M{pts[a][0]} {pts[a][1]} L{pts[b][0]} {pts[b][1]}","none","#7795b4",7) for a,b in [(0,1),(1,2),(2,3),(2,4),(2,5),(0,5)])+"".join(circle(x,y,12,"url(#cyan)" if i%2 else "url(#violet)") for i,(x,y) in enumerate(pts))

def orbitball():
    return orbit(160,96,75,29,-20,"#65d8ed")+circle(119,99,19,"url(#cyan)")+poly([(221,48),(231,60),(221,72),(211,60)],"#f7b76b")

def hyperspace():
    return "".join(poly([(160+r*cos(a+pi/4),91+r*sin(a+pi/4)) for a in [0,pi/2,pi,3*pi/2]],"none","#65d8ed" if i%2 else "#a9a0ff",2) for i,r in enumerate(range(12,75,8)))

def acceleration():
    return path("M42 124 Q119 123 160 82 T270 48","none","#65d8ed",4)+path("M53 136 Q120 133 164 96 T271 62","none","#a9a0ff",2)+circle(193,64,10,"url(#gold)")

def wind():
    return "".join(path(f"M35 {y} Q105 {y-24} 172 {y} T280 {y-7}","none",c,3) for y,c in [(61,"#65d8ed"),(85,"#a9a0ff"),(111,"#65d8ed"),(135,"#52789d")])+ellipse(159,93,30,9,"#f7b76b",-12)

def laser_ring():
    return "".join(orbit(160,92,60-i*7,60-i*7,0,c) for i,c in enumerate(["#65d8ed","#426786","#a9a0ff","#426786"]))+particle()

art = {
 "flappyhamster":hamster(), "lasersetmiroirs":laser(), "spinball":orbitball(),
 "happytaxi":taxi(), "coursevoiture":road(), "coursevoilier":sail(),
 "coupederelief":landscape(), "rush":rush(), "champsdesmultiples":multiples(),
 "cex":drone(), "secretnumbers":dice(), "fractalexplorer":fractal(),
 "meteoquest":weather(), "hyperespace":hyperspace(), "rondsharmonieux":circles(),
 "filetclou":thread(), "cordesarelier":rope(), "fabriquedesgeants":wavecrest(),
 "tisseusemathematique":weave(),
 "gameoflife":blocks(), "horlogesdutrounoir":blackhole(),
 "construistonatome":atom(), "qubitlab":quantum(), "ondequantique":quantum_wave(),
 "Aimants":magnet(), "Aerodynamisme":wind(), "particulerelativiste":acceleration(),
 "cerncollisions":laser_ring(), "reseauxdeneurones":net(), "iris":iris(),
 "queltrucmanque":puzzle(), "bouboule":ball(), "fabriquedeparticules":particle(),
 "arbres":tree(), "raytracing":render(), "proteins":molecule(),
 "atlas":atlas(), "gardiensadn":dna(), "transition-L-H-tokamak":tokamak(),
 "perovskite":solar(),
}

defs = """<defs>
<radialGradient id="bg"><stop stop-color="#284461"/><stop offset="1" stop-color="#101827"/></radialGradient>
<linearGradient id="cyan" x2=".8" y2="1"><stop stop-color="#bff6ff"/><stop offset=".5" stop-color="#50bfdc"/><stop offset="1" stop-color="#32659e"/></linearGradient>
<linearGradient id="violet" x2=".8" y2="1"><stop stop-color="#cec8ff"/><stop offset="1" stop-color="#6258ac"/></linearGradient>
<linearGradient id="gold" x2=".8" y2="1"><stop stop-color="#fff0bd"/><stop offset="1" stop-color="#db8e48"/></linearGradient>
<linearGradient id="green" x2=".7" y2="1"><stop stop-color="#b2e49c"/><stop offset="1" stop-color="#40876d"/></linearGradient>
<pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 H0 V20" fill="none" stroke="#90b9db" stroke-opacity=".09"/></pattern>
</defs>"""
for name, drawing in art.items():
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" role="img">'
           + defs + rect(0,0,320,180,"url(#bg)") + rect(0,0,320,180,"url(#grid)")
           + "".join(circle((i*73+19)%320,(i*47+13)%180,1,"#7598b6") for i in range(22))
           + drawing + "</svg>")
    (out / (name+".svg")).write_text(svg, encoding="utf-8")
