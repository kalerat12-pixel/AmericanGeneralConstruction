"""Draws the ten CerulixLabs logo options as outlined SVGs (no fonts needed to open them).
python logos.py <node_modules with the @fontsource packages> <out dir>      needs: fonttools brotli uharfbuzz"""
import sys, io, math, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb
NM, OUT = sys.argv[1], sys.argv[2]
INK, MOCHA, SAND, STONE, TEAL, DEEP, MIST = '#26221f', '#75604f', '#c8b496', '#ddd6cc', '#2f7377', '#1d4a4e', '#8db4b2'
cache = {}
def font(fam, wt, style='normal'):
    k = (fam, wt, style)
    if k not in cache:
        t = TTFont(f'{NM}/@fontsource/{fam}/files/{fam}-latin-{wt}-{style}.woff2'); t.flavor = None
        b = io.BytesIO(); t.save(b); f = hb.Font(hb.Face(b.getvalue())); cache[k] = (t, t.getGlyphSet(), f, t['head'].unitsPerEm)
    return cache[k]
def text(s, x, y, size, color, fam, wt=400, style='normal', track=0):
    """returns (svg, width) for one outlined run"""
    t, gs, f, upm = font(fam, wt, style); b = hb.Buffer(); b.add_str(s); b.guess_segment_properties(); hb.shape(f, b, {'liga': False})
    k, pen, cx = size/upm, SVGPathPen(gs, lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')), x
    for i, p in zip(b.glyph_infos, b.glyph_positions):
        gs[t.getGlyphName(i.codepoint)].draw(TransformPen(pen, (k, 0, 0, -k, cx+p.x_offset*k, y-p.y_offset*k))); cx += p.x_advance*k+track
    return f'<path fill="{color}" d="{pen.getCommands()}"/>', cx-track-x
def run(x, y, size, parts, fam, track=0):
    out = ''
    for s, color, wt, *st in parts:
        g, w = text(s, x, y, size, color, fam, wt, st[0] if st else 'normal', track); out += g; x += w+track
    return out, x-track
def ring_text(s, cx, cy, r, size, color, fam, wt, mid, top=True, track=0):
    ws = [text(c, 0, 0, size, color, fam, wt)[1] if c != ' ' else size*.35 for c in s]; tot = sum(ws)+track*(len(s)-1); out = ''; pos = -tot/2
    for c, w in zip(s, ws):
        a = (pos+w/2)/r; pos += w+track
        ang = mid+a if top else mid-a; x, y = cx+r*math.sin(ang), cy-r*math.cos(ang); rot = math.degrees(ang) + (0 if top else 180)
        if c != ' ': out += f'<g transform="translate({x:.2f} {y:.2f}) rotate({rot:.2f})">{text(c, -w/2, 0, size, color, fam, wt)[0]}</g>'
    return out
def poly(pts): return 'M'+'L'.join(f'{x:.2f} {y:.2f}' for x, y in pts)
def strand(x, y0, y1, amp, turns, phase, n=80): return [(x+amp*math.sin(phase+2*math.pi*turns*i/n), y0+(y1-y0)*i/n) for i in range(n+1)]
L = []
def add(slug, name, idea, w, h, body, mark, mw=100, mh=100): L.append(dict(slug=slug, name=name, idea=idea, w=round(w, 1), h=h, body=body, mark=mark, mw=mw, mh=mh))

# 1 helix bars
m = ''.join(f'<rect x="{x}" y="{4+i*19.5}" width="54" height="14" rx="7" fill="{c}"/>' for i, (x, c) in enumerate(zip((4, 27, 38, 27, 4), (DEEP, TEAL, MIST, SAND, MOCHA))))
t, x = run(122, 73, 72, [('Cerulix', INK, 700), ('Labs', INK, 400)], 'familjen-grotesk', -2); add('helix-bars', 'Helix bars', 'Five bars that lean into a C and read as one turn of a helix. The closest to your current logo.', x, 100, m+t, m)
# 2 drop in C
m = f'<path fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round" d="M{50+41*math.cos(math.radians(-48)):.2f} {50+41*math.sin(math.radians(-48)):.2f}A41 41 0 1 0 {50+41*math.cos(math.radians(48)):.2f} {50+41*math.sin(math.radians(48)):.2f}"/><path fill="{TEAL}" d="M56 25C64 38 74 47 74 58A18 18 0 0 1 38 58C38 47 48 38 56 25Z"/>'
t, x = run(122, 73, 68, [('cerulix', INK, 600), ('labs', TEAL, 400)], 'manrope', -2); add('drop', 'The drop', 'An open C holding a single teal drop. Friendly, simple, works tiny.', x, 100, m+t, m)
# 3 vial
m = f'<rect x="30" y="2" width="40" height="13" rx="4" fill="{TEAL}"/><rect x="34" y="18" width="32" height="9" fill="{SAND}"/><path fill="none" stroke="{INK}" stroke-width="6" stroke-linejoin="round" d="M39 30v5c0 5-15 7-15 18v34a10 10 0 0 0 10 10h32a10 10 0 0 0 10-10V53c0-11-15-13-15-18v-5"/><path fill="{MIST}" d="M31 66q9-6 19 0t19 0v21a3 3 0 0 1-3 3H34a3 3 0 0 1-3-3z"/>'
t, x = run(108, 72, 66, [('Cerulix', INK, 500), (' Labs', MOCHA, 300)], 'jost', 0); add('vial', 'The vial', 'Your product drawn as an icon, half filled. Says what the shop is at a glance.', x, 100, m+t, m)
# 4 double helix
A, B = strand(50, 4, 96, 24, 1, 0), strand(50, 4, 96, 24, 1, math.pi)
r = ''.join(f'<path stroke="{SAND}" stroke-width="5" stroke-linecap="round" d="M{A[i][0]:.1f} {A[i][1]:.1f}H{B[i][0]:.1f}"/>' for i in (10, 20, 30, 50, 60, 70))
seg = lambda P, a, b, c: f'<path fill="none" stroke="{c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="{poly(P[a:b])}"/>'
gap = lambda P, a, b: f'<path fill="none" stroke="#fff" stroke-width="17" d="{poly(P[a:b])}"/>'
m0 = f'<mask id="hx" maskUnits="userSpaceOnUse" x="0" y="-10" width="100" height="120"><path fill="#fff" d="M0-10h100v120H0z"/><path fill="none" stroke="#000" stroke-width="18" d="{poly(B[34:47])}"/></mask>'
m = m0 + r + f'<g mask="url(#hx)">{seg(A, 0, 81, TEAL)}</g>' + seg(B, 0, 81, INK)
t, x = run(100, 74, 78, [('Cerulix', INK, 400), (' Labs', TEAL, 400, 'italic')], 'instrument-serif', -1); add('double-helix', 'Double helix', 'Two strands crossing once, with a soft serif name. Editorial and a little scientific.', x, 100, m+t, m)
# 5 hexagon C
H = [(50+44*math.cos(math.radians(a)), 50+44*math.sin(math.radians(a))) for a in (-30, -90, -150, 150, 90, 30)]
m = f'<path fill="none" stroke="{MOCHA}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" d="{poly(H)}"/><circle cx="50" cy="50" r="13" fill="{TEAL}"/>'
t, x = run(118, 71, 62, [('Cerulix', INK, 600), ('Labs', MOCHA, 300)], 'sora', -2); add('hex', 'Open hexagon', 'A molecule ring with one side left open, which makes it a C. Clean and technical.', x, 100, m+t, m)
# 6 wordmark with strand x
t, x = run(4, 80, 100, [('Ceruli', INK, 500)], 'cormorant-garamond', -1); x0, x1, yt, yb = x+4, x+48, 40, 78
sx = f'<path fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" d="M{x1} {yt}C{x1-14} {yt},{x0+16} {yb},{x0} {yb}"/><path fill="none" stroke="{TEAL}" stroke-width="8.500" stroke-linecap="round" d="M{x0+2} {yt}C{x0+18} {yt},{x1-16} {yb},{x1} {yb}"/>'
t2, xe = run(x1+22, 78, 30, [('LABS', MOCHA, 500)], 'jost', 7)
ic = f'<g transform="translate(6 8) scale(2)"><path fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" d="M44 2C30 2 16 40 0 40"/><path fill="none" stroke="{TEAL}" stroke-width="8.500" stroke-linecap="round" d="M2 2C18 2 28 40 44 40"/></g>'
add('strand-x', 'Strand X', 'All type, no symbol. The x is drawn as two crossing strands and becomes the icon.', xe+4, 100, t+sx+t2, ic)
# 7 eclipse
m = f'<clipPath id="ec"><circle cx="36" cy="50" r="34"/></clipPath><circle cx="36" cy="50" r="34" fill="{TEAL}"/><circle cx="66" cy="50" r="34" fill="{STONE}"/><circle cx="66" cy="50" r="34" fill="{DEEP}" clip-path="url(#ec)"/>'
t, x = run(122, 71, 58, [('CERULIX', INK, 400)], 'josefin-sans', 7); t2, _ = run(124, 96, 19, [('LABS', TEAL, 600)], 'josefin-sans', 9); add('eclipse', 'Eclipse', 'Teal and stone discs overlapping, like two solutions meeting. Calm and premium.', x, 100, m+f'<g transform="translate(0 -10)">{t}{t2}</g>', m)
# 8 nested CL tile
m = f'<rect width="100" height="100" rx="26" fill="{DEEP}"/><path fill="none" stroke="#f3eee6" stroke-width="10" stroke-linecap="round" d="M68 27A29 29 0 1 0 68 73"/><path fill="none" stroke="{SAND}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" d="M50 37V60H74"/>'
t, x = run(124, 72, 64, [('Cerulix', INK, 700), ('Labs', DEEP, 500)], 'syne', -2); add('tile', 'CL tile', 'An L tucked inside a C on a deep teal tile. Built to be an app icon or profile picture.', x, 100, m+t, m)
# 9 tide
wave = lambda y, a=5: f'M-6 {y}'+''.join(f'q14 {-a if i % 2 == 0 else a} 28 0' for i in range(4))+'V110H-6z'
m = f'<clipPath id="td"><circle cx="50" cy="50" r="48"/></clipPath><g clip-path="url(#td)"><path fill="{SAND}" d="M0 0h100v100H0z"/><circle cx="66" cy="31" r="12" fill="#f7f1e6"/><path fill="{MIST}" d="{wave(48, 9)}"/><path fill="{TEAL}" d="{wave(63, -9)}"/><path fill="{DEEP}" d="{wave(79, 9)}"/></g>'
t, x = run(120, 72, 70, [('Cerulix', DEEP, 600), ('Labs', MOCHA, 300)], 'fraunces', -2); add('tide', 'Tide', 'Cerulean means sky blue, so this one is a small sea under a pale sun. The warmest of the ten.', x, 100, m+t, m)
# 10 seal
C = 120; hx = ''.join(f'<rect x="{x+C-31}" y="{C-34+i*14.6:.1f}" width="36" height="9.500" rx="4.750" fill="{c}"/>' for i, (x, c) in enumerate(zip((0, 17, 25, 17, 0), (INK, TEAL, MIST, SAND, MOCHA))))
m = f'<circle cx="{C}" cy="{C}" r="116" fill="none" stroke="{INK}" stroke-width="3"/><circle cx="{C}" cy="{C}" r="66" fill="none" stroke="{INK}" stroke-width="1.500"/>'+ring_text('CERULIX', C, C, 80, 30, INK, 'jost', 500, 0, True, 9)+ring_text('LABS', C, C, 101, 30, INK, 'jost', 500, math.pi, False, 9)+f'<circle cx="{C-91}" cy="{C}" r="4.500" fill="{TEAL}"/><circle cx="{C+91}" cy="{C}" r="4.500" fill="{TEAL}"/>'+hx
add('seal', 'The seal', 'A round stamp for lids, stickers and packaging tape. Best paired with one of the simpler ones.', 240, 240, m, m, 240, 240)

for i, l in enumerate(L, 1):
    n = f'{i:02d}-{l["slug"]}'
    for suffix, w, h, body in (('', l['w'], l['h'], l['body']), ('-icon', l['mw'], l['mh'], l['mark'])):
        p = 6; open(f'{OUT}/{n}{suffix}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-p} {-p} {w+2*p:.1f} {h+2*p}" role="img" aria-label="CerulixLabs">{body}</svg>\n')
    l['file'] = n
json.dump([{k: l[k] for k in ('file', 'name', 'idea')} for l in L], open(f'{OUT}/logos.json', 'w'), indent=1)

# The chosen logo (4) as used on the site: dark text, light text for the footer, and the browser tab icon
l = L[3]; light = lambda s: s.replace(INK, '#f6f1e9').replace(TEAL, '#86bcb9')
svg = lambda box, body: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}">{body}</svg>\n'
img = f'{OUT}/../img'
box = f'18 -2 {l["w"]-16:.1f} 104'
open(f'{img}/logo.svg', 'w').write(svg(box, l['body'])); open(f'{img}/logo-light.svg', 'w').write(svg(box, light(l['body'])))
open(f'{img}/icon.svg', 'w').write(svg('0 0 100 100', f'<rect width="100" height="100" rx="27" fill="{INK}"/><g transform="translate(13 13) scale(.74)">{light(l["mark"])}</g>'))
