"""Genera un progetto HyperFrames (YouTube 16:9 o Reel 9:16) dai dati della FASE 1.

Ingressi: base montata (mp4 graded+normalizzato), edl_<tag>.json (tagli), words_output_<tag>.json
(parole sulla timeline di output), brand_kit/theme.json, una variante opzionale (JSON).
Uscita: una cartella progetto HyperFrames pronta per `hyperframes check` / `render`.

Uso:
  python3 -I pipeline/build_hf.py --format youtube --base edit/base_youtube.mp4 --edl edit/edl_youtube.json \
      --words edit/words_output_youtube.json --out edit/hf/youtube
  python3 -I pipeline/build_hf.py --format reel ... --variant '{"id":"v01","hook":"...","accent":"#..."}'
"""
from __future__ import annotations
import argparse, html, json, re, shutil, subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
VENDOR, TPL = HERE / "vendor", HERE / "hf_template"


def norm(t: str) -> str:
    return re.sub(r"[^\wàèéìòù]", "", t.lower())


class Words:
    def __init__(self, words, scale=1.0):
        self.w = [dict(x, start=x["start"] * scale, end=x["end"] * scale) for x in words]

    def find(self, prefix: str, after: float = -1) -> dict:
        for x in self.w:
            if x["start"] > after and norm(x["text"]).startswith(prefix):
                return x
        raise KeyError(f"parola '{prefix}' non trovata dopo {after}")


def r3(x):
    return round(x, 3)


# ----------------------------------------------------------------------------- piano
LAYOUT = {  # posizioni in px dello schermo (centri)
    "youtube": dict(card=(960, 590, 880), cap_stage=(960, 212, 46), cap_face=(560, 150, 44), tile=(960, 560, 380),
                    x2=(1330, 560, 170), badge=(190, 175, 150), key=(1440, 820, 560), tunnel=(960, 540),
                    shelf=(1620, 300), trio_y=205, trio_x0=1430, trio_dx=190, trio_size=160),
    "reel": dict(card=(540, 780, 940), tile=(540, 800, 400), x2=(540, 520, 130), badge=(240, 400, 150),
                 key=(540, 380, 560), tunnel=(540, 800), shelf=(504, 990), trio_y=880, trio_x0=264, trio_dx=240, trio_size=180),
}


def plan(fmt: str, W: Words, dur: float, v: dict) -> dict:
    """Coreografia nello stile del riferimento, ancorata alle parole pronunciate.
    Palco 3D [S, E]: la scheda UI sale sul girato, si compone pezzo per pezzo, ruota di 360° tra i tre
    strumenti, poi entra in un tunnel di cornici al neon e diventa l'icona app ×2; si torna sul volto
    con l'icona che resta come badge, e chiude il tasto 3D "Commenta" con il cursore che clicca."""
    f = W.find
    L = LAYOUT[fmt]
    primo, cal = f("primo"), f("calendario")
    secondo, prio = f("secondo"), f("priorit")
    terzo, timer = f("terzo"), f("timer")
    radd, fatemi, prov = f("raddopp"), f("fatemi"), f("provatel")
    notif, massimo = f("notific"), f("massimo")
    pausa = f("pausa")
    S, E = r3(primo["start"] - 0.3), r3(prov["start"] - 0.1)
    spin1, spin2 = r3(secondo["start"] - 0.1), r3(terzo["start"] - 0.1)
    exit_t = r3(f("con", pausa["start"])["start"] - 0.05)
    words3d = fmt == "youtube"  # nel Reel le parole sono già nei sottotitoli a schermo
    flies = []  # (prefisso parola, page, row, item)

    def chip_at(prefix, page, row, item, after=-1):
        w = f(prefix, after)
        if words3d:
            flies.append((w["id"], page, row, item, r3(w["start"] + 0.12)))
            return r3(w["start"] + 0.48)
        return r3(w["start"] + 0.05)

    pages = [
        dict(from_=S, color="#1E6B45", rows=[
            dict(type="label", text="Calendario", at=r3(cal["start"]), dot="#22C55E"),
            dict(type="title", text="Ogni mattina", at=r3(f("mattina")["start"] - 0.1)),
            dict(type="seg", items=["1h", "2h", "3h", "4h"], at=r3(f("due")["start"] - 0.25), active=1, active_at=r3(f("ore")["start"])),
            dict(type="chips", items=[dict(text="Lavoro profondo"), dict(text="Notifiche", off=True)],
                 ats=[chip_at("profondo", 0, 3, 0), chip_at("notific", 0, 3, 1)]),
            dict(type="button", text="Non disturbare", at=r3(notif["end"] - 0.25)),
        ]),
        dict(from_=r3(spin1 + 0.375), color="#4A35A0", rows=[
            dict(type="label", text="Priorità", at=r3(spin1 + 0.45), dot="#8B5CF6"),
            dict(type="title", text="Cosa devi finire?", at=r3(f("lista")["start"])),
            dict(type="checks", items=["Montare il video", "Rispondere ai clienti", "Allenamento"],
                 ats=[r3(prio["start"] + i * 0.15) for i in range(3)],
                 checks=[r3(massimo["start"]), r3(f("tre", massimo["start"])["start"]), r3(f("cose")["start"])]),
            dict(type="button", text="Max 3 al giorno", at=r3(f("giorno", massimo["start"])["start"] - 0.1)),
        ]),
        dict(from_=r3(spin2 + 0.375), color="#7E1F33", rows=[
            dict(type="label", text="Timer", at=r3(spin2 + 0.45), dot="#EF4444", chrome=r3(timer["end"])),
            dict(type="title", text="Quanto ti concentri?", at=r3(timer["start"])),
            dict(type="seg", items=["25", "50", "90", "Prova"], at=r3(f("25")["start"] - 0.3), active=0, active_at=r3(f("25")["start"] + 0.05)),
            dict(type="chips", items=[dict(text="Concentrazione"), dict(text="Pausa 5'")],
                 ats=[chip_at("concentr", 2, 3, 0), chip_at("pausa", 2, 3, 1)]),
            dict(type="button", text="Avvia focus", at=r3(pausa["end"] - 0.1), color="#F2EFE9"),
        ]),
    ]
    for pg in pages:
        pg["from"] = pg.pop("from_")
    cx, cy, cw = L["card"]
    card = dict(type="card", id="ui", start=S, end=r3(exit_t + 0.8), x=cx, y=cy, width=cw, pages=pages,
                spins=[spin1, spin2], exit=exit_t, traces=[r3(notif["start"] + 0.2), r3(f("concentr")["start"])])
    tx, ty, ts = L["tile"]
    bx, by, bs = L["badge"]
    items = [card,
             dict(type="tunnel", start=r3(exit_t - 0.1), end=r3(radd["start"] + 0.9), x=L["tunnel"][0], y=L["tunnel"][1]),
             dict(type="chart", start=r3(radd["start"] - 0.45), end=r3(fatemi["start"] - 0.1), x=tx, y=ty, size=ts,
                  trace=r3(radd["start"] + 0.15), to=dict(t=r3(E - 0.1), x=bx, y=by, size=bs)),
             dict(type="text", text="×2", start=r3(radd["start"]), end=r3(E), x=L["x2"][0], y=L["x2"][1], px=L["x2"][2]),
             dict(type="keycap", text="Commenta", start=r3(fatemi["start"] - 0.1), end=dur, click=r3(f("commenti")["start"] + 0.1),
                  x=L["key"][0], y=L["key"][1], width=L["key"][2])]
    # trio di icone sulla mensola nell'intro (prima del palco)
    if fmt == "youtube":
        t0, t1 = r3(f("tre")["start"] - 0.1), S
    else:
        t0, t1 = 0.0, S
    items.append(dict(type="shelf", start=t0, end=t1, x=L["shelf"][0], y=L["shelf"][1], size=L["trio_size"],
                      width=640 if fmt == "youtube" else 740))
    for i, ty_ in enumerate(["calendar", "checklist", "timer"]):
        items.append(dict(type=ty_, start=t0, delay=r3(0.18 + 0.12 * i), end=t1, x=L["trio_x0"] + i * L["trio_dx"], y=L["trio_y"],
                          size=L["trio_size"], yaw=0.15 if fmt == "youtube" else 0, floor=False))
    if words3d:
        items += words_items(W, dur, S, E, L, flies)
    emph = [f(p)["start"] for p in ("tre", "provatel", "commenti")]
    P = dict(S=S, E=E, items=items, emph=sorted(emph), hook=None)
    if fmt == "reel":
        P["hook"] = dict(start=0.0, end=r3(S + 0.15), text=v.get("hook", "3 STRUMENTI CHE HANNO RADDOPPIATO LA MIA PRODUTTIVITÀ"))
    return P


def words_items(W, dur, S, E, L, flies):
    """Didascalie 3D nello stile del riferimento: gruppi brevi di parole che arrivano sfalsate e si allineano;
    sul palco stanno sopra la scheda, sul girato in alto a sinistra. Le parole-chiave volano nella scheda."""
    fly = {wid: dict(card="ui", page=pg, row=row, item=it, t=t) for wid, pg, row, it, t in flies}
    groups, cur = [], []
    ws = W.w
    for i, w in enumerate(ws):
        cur.append(w)
        nxt = ws[i + 1] if i + 1 < len(ws) else None
        brk = (not nxt or len(cur) >= 4 or re.search(r"[.,!?;:]$", w["text"]) or nxt["start"] - w["end"] >= 0.3
               or (w["start"] < S <= nxt["start"]) or (w["start"] < E <= nxt["start"]) or w["id"] in fly)
        if brk:
            groups.append(cur); cur = []
    out = []
    for gi, g in enumerate(groups):
        gs = r3(g[0]["start"] - 0.05)
        nxt = groups[gi + 1][0]["start"] - 0.07 if gi + 1 < len(groups) else dur
        ge = r3(min(max(g[-1]["end"] + 0.35, gs + 0.6), nxt, dur))
        on_stage = S <= g[0]["start"] < E
        x, y, px = L["cap_stage"] if on_stage else L["cap_face"]
        out.append(dict(type="words", start=gs, end=ge, x=x, y=y, px=px,
                        words=[dict(text=re.sub(r"[.,;:]+$", "", w["text"]), at=r3(w["start"]), **({"fly": fly[w["id"]]} if w["id"] in fly else {}))
                               for w in g]))
    return out


# ----------------------------------------------------------------------------- camera
def camera_js(fmt, P, cuts, dur, Wd, Hd, v):
    """Tween GSAP sul wrapper #cam (mai sul <video>): reframing a ogni taglio con push lento.
    Sul palco [S, E] la camera "entra" nella grafica: il girato si ingrandisce, sfoca e sparisce;
    all'uscita torna con un leggero zoom indietro. Micro-zoom elastici su #punch (wrapper separato)."""
    if fmt == "youtube":
        framings = [dict(scale=1.0, x=0, y=0), dict(scale=1.13, x=-60, y=-30)]
        drift = 0.035
    else:
        z = v.get("zoom", 1.0)
        framings = [dict(scale=1.0, x=0, y=0), dict(scale=1 + 0.10 * z, x=0, y=-40), dict(scale=1 + 0.05 * z, x=20, y=-10)]
        drift = 0.045 * z
    S, E = P["S"], P["E"]
    js = ['tl.set("#cam", {scale:1, x:0, y:0}, 0); tl.set("#punch", {scale:1}, 0); tl.set("#camclip", {opacity:1, filter:"blur(0px)"}, 0);']
    cut_pts = [c for c in cuts if 0 < c < dur]
    bounds = sorted(set([0.0, dur, S, E] + cut_pts))
    pieces = [(a, b) for a, b in zip(bounds, bounds[1:]) if b - a >= 0.05 and not (S - 1e-6 <= a < E - 1e-6)]
    for k, (a, b) in enumerate(pieces):
        fr = framings[k % len(framings)]
        if abs(a - E) < 1e-6:  # ritorno dal palco: zoom indietro morbido, poi il solito push
            js.append(f'tl.fromTo("#cam", {{scale:{r3(fr["scale"] + 0.2)}, x:{fr["x"]}, y:{fr["y"]}}}, '
                      f'{{scale:{fr["scale"]}, x:{fr["x"]}, y:{fr["y"]}, duration:0.6, ease:"power3.out"}}, {r3(a)});')
            a2 = a + 0.6
            if b - a2 > 0.05:
                js.append(f'tl.fromTo("#cam", {{scale:{fr["scale"]}}}, {{scale:{r3(fr["scale"] + drift)}, duration:{r3(b - a2)}, ease:"sine.inOut"}}, {r3(a2)});')
            continue
        end = min(b, S + 0.15) if a < S < b + 1e-6 else b
        js.append(f'tl.fromTo("#cam", {{scale:{fr["scale"]}, x:{fr["x"]}, y:{fr["y"]}}}, '
                  f'{{scale:{r3(fr["scale"] + drift)}, x:{fr["x"]}, y:{fr["y"]}, duration:{r3(end - a)}, ease:"sine.inOut"}}, {r3(a)});')
    # entrata nel palco: push-in deciso del girato che sfoca e sparisce mentre la scheda sale
    js.append(f'tl.to("#cam", {{scale:1.28, duration:0.75, ease:"power2.in"}}, {r3(S + 0.15)});')
    js.append(f'tl.to("#camclip", {{opacity:0, filter:"blur(18px)", duration:0.6, ease:"power2.in"}}, {r3(S + 0.3)});')
    js.append(f'tl.to("#camclip", {{opacity:1, filter:"blur(0px)", duration:0.55, ease:"power2.out"}}, {r3(E)});')
    last = -9.0
    for t in P["emph"]:
        if S - 0.3 <= t <= E + 0.8 or t - last < 1.2:
            continue
        last = t
        amp = 1.05 if fmt == "youtube" else 1 + 0.07 * v.get("zoom", 1.0)
        js.append(f'tl.fromTo("#punch", {{scale:1}}, {{scale:{r3(amp)}, duration:0.22, ease:"back.out(2.4)"}}, {r3(t - 0.04)});')
        js.append(f'tl.to("#punch", {{scale:1, duration:0.55, ease:"power2.inOut"}}, {r3(t + 0.55)});')
    return "\n".join(js)


# ----------------------------------------------------------------------------- grafica DOM (solo hook del Reel)
def words_html(text, cls, base_id, accent=None):
    """accent(i, word, n) -> True per le parole d'accento: serif corsivo arancio, in Title Case (stile miniatura)."""
    parts, ws = [], text.split()
    for i, w in enumerate(ws):
        if accent and accent(i, w, len(ws)):
            shown = w if re.search(r"[\d×]", w) else w[:1] + w[1:].lower()
            parts.append(f'<span class="{cls} acc" id="{base_id}-w{i}">{html.escape(shown)}</span>')
        else:
            parts.append(f'<span class="{cls}" id="{base_id}-w{i}">{html.escape(w)}</span>')
    return " ".join(parts), len(ws)


def gfx_composition(fmt, P, Wd, Hd, dur, theme, v):
    if fmt != "reel":
        return None
    js = []
    h = P["hook"]
    tw, n = words_html(h["text"], "hkw", "hook", accent=lambda i, w, n: i == n - 1 or bool(re.search(r"[\d×]", w)))
    el = (f'<div id="hook" class="clip hook" data-start="{r3(h["start"])}" data-duration="{r3(h["end"] - h["start"])}" data-track-index="0">'
          f'<div class="hook-in" id="hook-in">{tw}</div></div>')
    # il frame 0 è la miniatura: le parole sono già a schermo e si assestano con un rimbalzo
    js.append('tl.fromTo("#hook .hkw", {y:-18}, {y:0, duration:0.6, ease:"elastic.out(1,0.45)", stagger:0.05}, 0);')
    js.append(f'tl.to("#hook-in", {{opacity:0, y:-60, filter:"blur(10px)", duration:0.3, ease:"power3.in"}}, {r3(h["end"] - 0.3)});')
    font, serif = theme["font"]["family"], theme["font"].get("serif", "Playfair Display")
    css = f"""
#root {{ position:absolute; inset:0; font-family:"{font}", sans-serif; }}
.hook {{ position:absolute; left:120px; top:340px; width:768px; }}
.hook-in {{ text-align:center; font-weight:900; font-size:{v.get('hook_size', 76)}px; line-height:1.04; letter-spacing:-0.03em; color:var(--paper); text-shadow:0 6px 24px rgba(0,0,0,0.45); }}
.hkw {{ display:inline-block; margin:0 0.1em; }}
.acc {{ font-family:"{serif}", serif; font-style:italic; font-weight:900; color:var(--accent); letter-spacing:-0.01em; }}
.hkw.acc {{ font-size:1.12em; }}
"""
    return f"""<template>
<style>{css}</style>
<div id="root" data-composition-id="gfx" data-width="{Wd}" data-height="{Hd}">
{el}
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
{chr(10).join(js)}
window.__timelines["gfx"] = tl;
</script>
</template>"""


def caption_groups(words, max_words=3, gap=0.15):
    groups, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        punct = bool(re.search(r"[.,!?;:]$", w["text"]))
        if not nxt or len(cur) >= max_words or punct or nxt["start"] - w["end"] >= gap:
            groups.append(cur); cur = []
    return groups


def caps_composition(W: Words, Wd, Hd, dur, theme, v):
    groups = caption_groups(W.w)
    els, js = [], []
    style = v.get("caption_style", "pop")
    for gi, g in enumerate(groups):
        gs = max(0.1 if gi == 0 else 0.0, g[0]["start"] - 0.06)
        nxt = groups[gi + 1][0]["start"] - 0.06 if gi + 1 < len(groups) else dur
        ge = min(max(g[-1]["end"] + 0.25, gs + 0.4), nxt, dur)
        texts = [re.sub(r"[.,;:]+$", "", w["text"]).upper() for w in g]
        chars = sum(len(t) for t in texts) + len(texts) - 1
        fs = int(min(92, 630 / max(1, chars * 0.74)))  # Inter Black maiuscolo ≈ 0.72em/char
        spans = " ".join(f'<span class="cw" id="g{gi}-w{i}"><span class="cwi" id="g{gi}-i{i}">{html.escape(t)}</span></span>'
                         for i, t in enumerate(texts))
        els.append(f'<div id="g{gi}" class="clip cg" data-start="{r3(gs)}" data-duration="{r3(ge - gs)}" data-track-index="0">'
                   f'<div class="cg-in" id="g{gi}-in" style="font-size:{fs}px">{spans}</div></div>')
        for i, w in enumerate(g):
            ws, we = max(gs, w["start"] - 0.03), min(w["end"], ge)
            js.append(f'tl.fromTo("#g{gi}-w{i}", {{scale:0.35, y:60}}, {{scale:1, y:0, duration:0.5, ease:"elastic.out(1,0.5)"}}, {r3(ws)});')
            js.append(f'tl.fromTo("#g{gi}-w{i}", {{opacity:0}}, {{opacity:1, duration:0.1, ease:"power2.out"}}, {r3(ws)});')
            if style == "box":
                js.append(f'tl.fromTo("#g{gi}-i{i}", {{backgroundColor:"rgba(0,0,0,0)", color:"var(--paper)"}}, {{backgroundColor:"var(--accent)", color:"var(--ink)", duration:0.08}}, {r3(ws)});')
                js.append(f'tl.to("#g{gi}-i{i}", {{backgroundColor:"rgba(0,0,0,0)", color:"var(--paper)", duration:0.12}}, {r3(max(we, ws + 0.1))});')
            else:
                js.append(f'tl.fromTo("#g{gi}-i{i}", {{color:"var(--paper)", scale:1}}, {{color:"var(--accent)", scale:1.12, duration:0.12, ease:"back.out(3)"}}, {r3(ws)});')
                js.append(f'tl.to("#g{gi}-i{i}", {{color:"var(--paper)", scale:1, duration:0.18, ease:"power2.out"}}, {r3(max(we, ws + 0.12))});')
        js.append(f'tl.to("#g{gi}-in", {{opacity:0, duration:0.1, ease:"power2.in"}}, {r3(ge - 0.1)});')
        js.append(f'tl.set("#g{gi}-in", {{opacity:0}}, {r3(ge)});')
    font = theme["font"]["family"]
    css = f'''
#root {{ position:absolute; inset:0; font-family:"{font}", sans-serif; }}
.cg {{ position:absolute; left:120px; top:1110px; width:660px; overflow:visible; }}
.cg-in {{ width:100%; text-align:center; font-weight:900; letter-spacing:-0.02em; line-height:1.05; color:var(--paper);
  -webkit-text-stroke: 3px rgba(0,0,0,0.85); paint-order: stroke fill; text-shadow: 0 8px 22px rgba(0,0,0,0.55); }}
.cw {{ display:inline-block; margin:0 0.13em; }}
.cwi {{ display:inline-block; padding:0 0.12em; border-radius:0.18em; }}
'''
    return f'''<template>
<style>{css}</style>
<div id="root" data-composition-id="caps" data-width="{Wd}" data-height="{Hd}">
{chr(10).join(els)}
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
{chr(10).join(js)}
window.__timelines["caps"] = tl;
</script>
</template>'''


# ----------------------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--format", choices=["youtube", "reel"], required=True)
    ap.add_argument("--base", type=Path, required=True)
    ap.add_argument("--edl", type=Path, required=True)
    ap.add_argument("--words", type=Path, required=True)
    ap.add_argument("--theme", type=Path, default=Path("brand_kit/theme.json"))
    ap.add_argument("--variant", default="{}")
    ap.add_argument("--out", type=Path, required=True)
    a = ap.parse_args()
    v = json.loads(a.variant)
    theme = json.loads(a.theme.read_text())
    colors = dict(theme["colors"])
    for k in ("accent", "accent2", "paper", "ink"):
        if v.get(k):
            colors[k] = v[k]
    Wd, Hd = (1920, 1080) if a.format == "youtube" else (1080, 1920)
    rate = float(v.get("rate", 1.0))
    base_dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(a.base)]).decode())
    dur = r3(base_dur / rate)
    W = Words(json.loads(a.words.read_text()), 1 / rate)
    edl = json.loads(a.edl.read_text())
    cuts, off = [], 0.0
    for r in edl["ranges"]:
        off += r["end"] - r["start"]; cuts.append(off / rate)
    P = plan(a.format, W, dur, v)

    out = a.out
    if out.exists():
        shutil.rmtree(out)
    (out / "assets" / "lib" / "addons").mkdir(parents=True)
    (out / "compositions").mkdir()
    shutil.copy(VENDOR / "three.module.js", out / "assets/lib/")
    shutil.copy(VENDOR / "gsap.min.js", out / "assets/lib/")
    for f in (VENDOR / "addons").iterdir():
        shutil.copy(f, out / "assets/lib/addons/")
    shutil.copy(TPL / "stage3d.js", out / "assets/lib/")
    # keyframe ogni secondo: il seek frame-per-frame di HyperFrames non si blocca (overlays.md)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(a.base), "-c:v", "libx264", "-preset", "fast", "-crf", "17",
                    "-g", "30", "-pix_fmt", "yuv420p", "-c:a", "copy", str(out / "assets/footage.mp4")], check=True)
    gfx = gfx_composition(a.format, P, Wd, Hd, dur, theme, v)
    gfx_host = ""
    if gfx:
        (out / "compositions/gfx.html").write_text(gfx)
        gfx_host = (f'<div id="gfx" data-composition-id="gfx" data-composition-src="compositions/gfx.html" data-start="0" data-duration="{dur}" '
                    f'data-track-index="2" data-track-kind="graphics" data-width="{Wd}" data-height="{Hd}" style="z-index:4"></div>')
    caps_host = ""
    if a.format == "reel":
        (out / "compositions/caps.html").write_text(caps_composition(W, Wd, Hd, dur, theme, v))
        caps_host = (f'<div id="caps" data-composition-id="caps" data-composition-src="compositions/caps.html" data-start="0" '
                     f'data-duration="{dur}" data-track-index="3" data-track-kind="captions" data-width="{Wd}" data-height="{Hd}" style="z-index:5"></div>')
    stage = dict(W=Wd, H=Hd, colors=colors, tiles=theme.get("tiles", {}), stages=[[P["S"], P["E"]]], items=P["items"])
    subj_x = v.get("subject_x", 0.5)
    cam = camera_js(a.format, P, cuts, dur, Wd, Hd, v)
    rate_attr = f' data-playback-rate="{rate}"' if rate != 1.0 else ""
    index = f'''<!doctype html>
<html lang="it">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width={Wd}, height={Hd}" />
<script src="assets/lib/gsap.min.js"></script>
<script type="importmap">{{"imports":{{"three":"./assets/lib/three.module.js","three/addons/geometries/":"./assets/lib/addons/","three/addons/environments/":"./assets/lib/addons/"}}}}</script>
<style>
:root {{ --ink:{colors['ink']}; --paper:{colors['paper']}; --accent:{colors['accent']}; --accent2:{colors['accent2']}; --muted:{colors['muted']}; }}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:{Wd}px; height:{Hd}px; overflow:hidden; background:var(--ink); }}
#root {{ position:relative; width:100%; height:100%; overflow:hidden; }}
#backdrop {{ position:absolute; inset:0; z-index:0; /* palco caldo e scuro del riferimento */
  background: radial-gradient(ellipse 75% 50% at 50% 92%, #4a2210 0%, rgba(74,34,16,0) 70%),
              radial-gradient(ellipse 60% 45% at 50% 30%, #1d1511 0%, rgba(29,21,17,0) 80%),
              linear-gradient(#0d0a09, #070505); }}
#vign {{ position:absolute; inset:-10%; background: radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%); }}
#cam {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; z-index:1; }}
#punch {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; }}
#camclip {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; overflow:hidden; }}
#footage {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; object-fit:cover; object-position:{subj_x * 100:.1f}% 50%; }}
#gl {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; z-index:3; }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{dur}" data-width="{Wd}" data-height="{Hd}">
  <div id="backdrop"><div id="vign"></div></div>
  <div id="cam"><div id="punch"><div id="camclip">
    <video id="footage" class="clip" src="assets/footage.mp4" data-start="0" data-duration="{dur}" data-track-index="0" playsinline data-has-audio="true"{rate_attr}></video>
  </div></div></div>
  <canvas id="gl" class="clip" data-start="0" data-duration="{dur}" data-track-index="1" width="{Wd}" height="{Hd}"></canvas>
  {gfx_host}
  {caps_host}
</div>
<script>
window.__STAGE = {json.dumps(stage, ensure_ascii=False)};
window.__hf = window.__hf || {{}};
window.__hf.buildReady = window.__hf.buildReady || {{}};
window.__hf.buildReady["stage3d"] = new Promise((res) => {{ window.__stageReady = res; }});
const tl = gsap.timeline({{ paused: true }});
tl.fromTo("#vign", {{scale:1}}, {{scale:1.06, duration:{dur}, ease:"none"}}, 0);
{cam}
window.__timelines["main"] = tl;
</script>
<script type="module" src="assets/lib/stage3d.js"></script>
</body>
</html>
'''
    (out / "index.html").write_text(index)
    (out / "plan.json").write_text(json.dumps(dict(format=a.format, duration=dur, variant=v, plan=P, cuts=cuts), ensure_ascii=False, indent=1))
    print(f"ok: {out} ({a.format}, {dur}s, {len(stage['items'])} elementi 3D, palco {P['S']}-{P['E']}s)")


if __name__ == "__main__":
    main()
