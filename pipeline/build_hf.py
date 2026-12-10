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
def plan(fmt: str, W: Words, dur: float, v: dict) -> dict:
    """Decide quando arrivano le scene grafiche, ancorandole alle parole pronunciate."""
    f = W.find
    primo, cal = f("primo"), f("calendario")
    secondo, prio = f("secondo"), f("priorit")
    terzo, timer = f("terzo"), f("timer")
    radd, fatemi = f("raddopp"), f("fatemi")
    cards = [  # scene a schermo intero: il girato entra in una card dentro la grafica
        dict(id="c1", start=primo["start"] - 0.15, end=cal["end"] + 0.85, icon="calendar", num="01", title="CALENDARIO"),
        dict(id="c2", start=secondo["start"] - 0.15, end=min(f("giorno", prio["start"])["end"] + 0.35, terzo["start"] - 0.2),
             icon="checklist", num="02", title="PRIORITÀ", sub="max 3 al giorno", sub_at=min(f("massimo")["start"], secondo["start"] + 0.75)),
        dict(id="c3", start=terzo["start"] - 0.15, end=timer["end"] + 0.75, icon="timer", num="03", title="TIMER"),
        dict(id="c4", start=radd["start"] - 0.35, end=min(radd["end"] + 1.9, fatemi["start"] - 0.1), icon="chart",
             num="×2", title="PRODUTTIVITÀ"),
    ]
    emph = [f(p)["start"] for p in ("tre", "profondo", "notific", "massimo", "concentr", "commenti")]
    P = dict(cards=cards, emph=emph, lts=[], hook=None, cta=None)
    if fmt == "youtube":
        tre, meglio = f("tre"), f("meglio")
        blocco, notif = f("blocco"), f("notific")
        n25, pausa = f("25"), f("pausa")
        P["lts"] = [
            dict(id="lt0", start=tre["start"] - 0.1, end=meglio["end"] + 0.7, title="3 STRUMENTI", sub="per lavorare meglio, ogni giorno", trio=True),
            dict(id="lt1", start=blocco["start"], end=notif["end"] + 0.5, title="2 ORE DI DEEP WORK", sub="ogni mattina · zero notifiche"),
            dict(id="lt3", start=n25["start"], end=pausa["end"] + 0.6, title="25' FOCUS · 5' PAUSA", sub="il ritmo del timer"),
            dict(id="lt4", start=fatemi["start"], end=dur, title="SCRIVIMI NEI COMMENTI", sub="quale strumento provi per primo?"),
        ]
    else:
        hook_end = max(1.6, f("strumenti")["end"] + 0.15)
        P["hook"] = dict(start=0.0, end=hook_end, text=v.get("hook", "3 STRUMENTI CHE HANNO RADDOPPIATO LA MIA PRODUTTIVITÀ"))
        P["cta"] = dict(start=fatemi["start"], end=dur, text="COMMENTA: QUALE PROVI?")
        P["emph"] += [f(p)["start"] for p in ("calendario", "priorit", "timer", "raddopp")]
    P["emph"].sort()
    return P


# ----------------------------------------------------------------------------- camera
def camera_js(fmt, P, cuts, dur, Wd, Hd, v):
    """Tween GSAP sul wrapper #cam (mai sul <video>): reframing a ogni taglio, push lento,
    card mode nelle scene grafiche. Micro-zoom elastici su #punch (wrapper separato)."""
    if fmt == "youtube":
        framings = [dict(scale=1.0, x=0, y=0), dict(scale=1.13, x=-60, y=-30)]
        card = dict(scale=0.5, x=Wd * 0.2, y=0)
        drift, radius = 0.035, 46
    else:
        z = v.get("zoom", 1.0)
        # il 16:9 è già ritagliato 1.78x per riempire il 9:16: reframing più contenuti
        framings = [dict(scale=1.0, x=0, y=0), dict(scale=1 + 0.10 * z, x=0, y=-40), dict(scale=1 + 0.05 * z, x=20, y=-10)]
        card = dict(scale=0.5, x=0, y=Hd * 0.27)
        drift, radius = 0.045 * z, 60
    raw = [(c["start"], c["end"]) for c in P["cards"]]
    if P.get("hook"):
        raw.insert(0, (P["hook"]["start"], P["hook"]["end"]))
    busy = []  # scene vicine (< 0.9 s) restano agganciate in card mode: niente "esci e rientra"
    for s, e in sorted(raw):
        if busy and s - busy[-1][1] < 0.9:
            busy[-1] = (busy[-1][0], max(busy[-1][1], e))
        else:
            busy.append((s, e))
    js = []
    cut_pts = [c for c in cuts if 0 < c < dur]
    bounds = sorted(set([0.0, dur] + cut_pts + [x for iv in busy for x in iv if 0 <= x <= dur]))
    pieces = [(a, b) for a, b in zip(bounds, bounds[1:])
              if b - a >= 0.05 and not any(s - 1e-6 <= a < e - 1e-6 for s, e in busy)]
    state = {}
    for k, (a, b) in enumerate(pieces):
        fr = framings[k % len(framings)]
        state[a] = fr
        js.append(f'tl.fromTo("#cam", {{scale:{fr["scale"]}, x:{fr["x"]}, y:{fr["y"]}}}, '
                  f'{{scale:{r3(fr["scale"] + drift)}, x:{fr["x"]}, y:{fr["y"]}, duration:{r3(b - a)}, ease:"sine.inOut"}}, {r3(a)});')
    for s, e in busy:
        if s <= 0.001:  # la scena apre il video: parte gia' in card mode
            js.append(f'tl.set("#cam", {{scale:{card["scale"]}, x:{card["x"]}, y:{card["y"]}}}, 0);')
            js.append(f'tl.set("#camclip", {{clipPath:"inset(0px round {radius}px)"}}, 0);')
            js.append('tl.set("#cardglow", {opacity:1}, 0);')
        else:
            js.append(f'tl.to("#cam", {{scale:{card["scale"]}, x:{card["x"]}, y:{card["y"]}, duration:0.55, ease:"power3.inOut"}}, {r3(s)});')
            js.append(f'tl.to("#camclip", {{clipPath:"inset(0px round {radius}px)", duration:0.4, ease:"power2.out"}}, {r3(s)});')
            js.append(f'tl.fromTo("#cardglow", {{opacity:0}}, {{opacity:1, duration:0.45, ease:"power2.out"}}, {r3(s + 0.15)});')
        nxt = min((a for a in state if a >= e - 1e-6), default=None)
        if nxt is not None and e < dur - 0.05:
            fr = state[nxt]
            js.append(f'tl.to("#cam", {{scale:{fr["scale"]}, x:{fr["x"]}, y:{fr["y"]}, duration:0.5, ease:"power3.inOut"}}, {r3(e - 0.5)});')
            js.append(f'tl.to("#camclip", {{clipPath:"inset(0px round 0px)", duration:0.35, ease:"power2.in"}}, {r3(e - 0.35)});')
            js.append(f'tl.to("#cardglow", {{opacity:0, duration:0.25, ease:"power2.in"}}, {r3(e - 0.5)});')
    js.insert(0, 'tl.set("#cam", {scale:1, x:0, y:0}, 0); tl.set("#punch", {scale:1}, 0); tl.set("#cardglow", {opacity:0}, 0);')
    last = -9.0
    for t in P["emph"]:  # micro-zoom elastico sulla parola chiave
        if any(s - 0.1 <= t <= e + 0.1 for s, e in busy) or t - last < 1.2:
            continue
        last = t
        amp = 1.05 if fmt == "youtube" else 1 + 0.07 * v.get("zoom", 1.0)
        js.append(f'tl.fromTo("#punch", {{scale:1}}, {{scale:{r3(amp)}, duration:0.22, ease:"back.out(2.4)"}}, {r3(t - 0.04)});')
        js.append(f'tl.to("#punch", {{scale:1, duration:0.55, ease:"power2.inOut"}}, {r3(t + 0.55)});')
    return "\n".join(js)


# ----------------------------------------------------------------------------- grafica
def words_html(text, cls, base_id, accent=None):
    """accent(i, word, n) -> True per le parole d'accento: serif corsivo arancio, in Title Case (stile riferimento)."""
    parts, ws = [], text.split()
    for i, w in enumerate(ws):
        if accent and accent(i, w, len(ws)):
            shown = w if re.search(r"[\d×]", w) else w[:1] + w[1:].lower()
            parts.append(f'<span class="{cls} acc" id="{base_id}-w{i}">{html.escape(shown)}</span>')
        else:
            parts.append(f'<span class="{cls}" id="{base_id}-w{i}">{html.escape(w)}</span>')
    return " ".join(parts), len(text.split())


def card_sub(c, js):
    """Riga secondaria opzionale di una scena grafica, che entra sulla parola pronunciata (sub_at)."""
    if not c.get("sub"):
        return ""
    js.append(f'tl.fromTo("#{c["id"]}-sub", {{opacity:0, y:30, scale:0.7}}, {{opacity:1, y:0, scale:1, '
              f'duration:0.55, ease:"elastic.out(1,0.55)"}}, {r3(c["sub_at"])});')
    return f'<div class="sec-sub" id="{c["id"]}-sub">{html.escape(c["sub"])}</div>'


CURSOR_SVG = ('<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M4 2.5l6.8 18.2 2.5-7.1 7.2-2.6z" '
              'fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>')


def cta_button(cid, text, start, end, js, track=2):
    """Pillola bianca che entra a molla; il cursore arriva e clicca (la pillola si schiaccia e diventa arancio)."""
    js.append(f'tl.fromTo("#{cid}-pill", {{opacity:0, scale:0.5, y:30}}, {{opacity:1, scale:1, y:0, duration:0.7, ease:"elastic.out(1,0.5)"}}, {r3(start)});')
    js.append(f'tl.fromTo("#{cid}-cur", {{opacity:0, x:160, y:140}}, {{opacity:1, x:0, y:0, duration:0.7, ease:"power3.out"}}, {r3(start + 0.35)});')
    js.append(f'tl.to("#{cid}-cur", {{scale:0.82, duration:0.08, ease:"power2.in"}}, {r3(start + 1.1)});')
    js.append(f'tl.to("#{cid}-cur", {{scale:1, duration:0.25, ease:"back.out(3)"}}, {r3(start + 1.18)});')
    js.append(f'tl.to("#{cid}-pill", {{scale:0.9, duration:0.08, ease:"power2.in"}}, {r3(start + 1.1)});')
    js.append(f'tl.to("#{cid}-pill", {{scale:1, backgroundColor:"var(--accent)", color:"#ffffff", duration:0.45, ease:"elastic.out(1,0.45)"}}, {r3(start + 1.18)});')
    return (f'<div id="{cid}" class="clip ctab" data-start="{r3(start)}" data-duration="{r3(end - start)}" data-track-index="{track}">'
            f'<div class="pill" id="{cid}-pill">{html.escape(text)}</div><div class="cur" id="{cid}-cur">{CURSOR_SVG}</div></div>')


def gfx_composition(fmt, P, Wd, Hd, dur, theme, v):
    els, js = [], []
    if fmt == "youtube":
        for c in P["cards"]:
            d = r3(c["end"] - c["start"])
            tw, n = words_html(c["title"], "secw", c["id"])
            sub = card_sub(c, js)
            els.append(f'''<div id="{c['id']}" class="clip sec" data-start="{r3(c['start'])}" data-duration="{d}" data-track-index="0">
  <div class="sec-in" id="{c['id']}-in"><div class="sec-num" id="{c['id']}-num">{html.escape(c['num'])}</div><div class="sec-title">{tw}</div>{sub}</div></div>''')
            s = c["start"]
            js.append(f'tl.fromTo("#{c["id"]}-num", {{opacity:0, y:40, scale:0.6}}, {{opacity:1, y:0, scale:1, duration:0.6, ease:"elastic.out(1,0.55)"}}, {r3(s + 0.25)});')
            js.append(f'tl.fromTo("#{c["id"]} .secw", {{opacity:0, y:70, rotation:6}}, {{opacity:1, y:0, rotation:0, duration:0.7, ease:"back.out(1.9)", stagger:0.08}}, {r3(s + 0.35)});')
            js.append(f'tl.to("#{c["id"]}-in", {{opacity:0, filter:"blur(10px)", duration:0.22, ease:"power2.in"}}, {r3(c["end"] - 0.6)});')
        for lt in P["lts"]:
            d = r3(lt["end"] - lt["start"])
            tw, n = words_html(lt["title"], "ltw", lt["id"])
            els.append(f'''<div id="{lt['id']}" class="clip lt" data-start="{r3(lt['start'])}" data-duration="{d}" data-track-index="1">
  <div class="lt-in" id="{lt['id']}-in"><div class="lt-bar" id="{lt['id']}-bar"></div>
  <div class="lt-title">{tw}</div><div class="lt-sub" id="{lt['id']}-sub">{html.escape(lt['sub'])}</div></div></div>''')
            s = lt["start"]
            js.append(f'tl.fromTo("#{lt["id"]}-bar", {{scaleX:0}}, {{scaleX:1, duration:0.55, ease:"expo.out"}}, {r3(s)});')
            js.append(f'tl.fromTo("#{lt["id"]} .ltw", {{opacity:0, y:46, scale:0.7}}, {{opacity:1, y:0, scale:1, duration:0.65, ease:"elastic.out(1,0.6)", stagger:0.07}}, {r3(s + 0.08)});')
            js.append(f'tl.fromTo("#{lt["id"]}-sub", {{opacity:0, filter:"blur(8px)"}}, {{opacity:1, filter:"blur(0px)", duration:0.2, ease:"power2.out"}}, {r3(s + 0.35)});')
            if lt["end"] < dur - 0.05:
                js.append(f'tl.to("#{lt["id"]}-in", {{opacity:0, x:-30, filter:"blur(6px)", duration:0.25, ease:"power2.in"}}, {r3(lt["end"] - 0.3)});')
        last = P["lts"][-1]
        els.append(cta_button("ctab", "Commenta", last["start"] + 0.4, dur, js))
    else:
        h = P["hook"]
        tw, n = words_html(h["text"], "hkw", "hook", accent=lambda i, w, n: i == n - 1 or bool(re.search(r"[\d×]", w)))
        els.append(f'''<div id="hook" class="clip hook" data-start="{r3(h['start'])}" data-duration="{r3(h['end'] - h['start'])}" data-track-index="0">
  <div class="hook-in" id="hook-in">{tw}</div></div>''')
        # il frame 0 è la miniatura: le parole sono già a schermo e si assestano con un rimbalzo
        js.append(f'tl.fromTo("#hook .hkw", {{y:-18}}, {{y:0, duration:0.6, ease:"elastic.out(1,0.45)", stagger:0.05}}, 0);')
        js.append(f'tl.to("#hook-in", {{opacity:0, scale:0.92, filter:"blur(10px)", duration:0.22, ease:"power3.in"}}, {r3(h["end"] - 0.25)});')
        for c in P["cards"]:
            tw, n = words_html(c["title"], "secw", c["id"])
            sub = card_sub(c, js)
            els.append(f'''<div id="{c['id']}" class="clip sec" data-start="{r3(c['start'])}" data-duration="{r3(c['end'] - c['start'])}" data-track-index="1">
  <div class="sec-in" id="{c['id']}-in"><div class="sec-num" id="{c['id']}-num">{html.escape(c['num'])}</div><div class="sec-title">{tw}</div>{sub}</div></div>''')
            s = c["start"]
            js.append(f'tl.fromTo("#{c["id"]}-num", {{opacity:0, scale:0.4}}, {{opacity:1, scale:1, duration:0.55, ease:"elastic.out(1,0.5)"}}, {r3(s + 0.2)});')
            js.append(f'tl.fromTo("#{c["id"]} .secw", {{opacity:0, y:60, scale:0.6}}, {{opacity:1, y:0, scale:1, duration:0.6, ease:"elastic.out(1,0.55)", stagger:0.06}}, {r3(s + 0.28)});')
            js.append(f'tl.to("#{c["id"]}-in", {{opacity:0, filter:"blur(10px)", duration:0.2, ease:"power2.in"}}, {r3(c["end"] - 0.6)});')
        ct = P["cta"]
        els.append(cta_button("ctab", ct["text"], ct["start"], ct["end"], js, track=0))

    font = theme["font"]["family"]
    if fmt == "youtube":
        css = f'''
#root {{ position:absolute; inset:0; font-family:"{font}", sans-serif; }}
.sec {{ position:absolute; left:110px; top:640px; width:820px; }}
.sec-in {{ color:var(--paper); }}
.acc {{ font-family:"{theme['font'].get('serif', 'Playfair Display')}", serif; font-style:italic; font-weight:900; color:var(--accent); letter-spacing:-0.01em; }}
.ctab {{ position:absolute; overflow:visible; }}
.pill {{ display:inline-block; padding:22px 46px; border-radius:999px; background:#ffffff; color:#0b0d12; font-weight:800; box-shadow:0 14px 40px rgba(0,0,0,0.45), 0 0 0 2px rgba(255,255,255,0.4); }}
.cur {{ position:absolute; width:70px; height:70px; filter:drop-shadow(0 6px 10px rgba(0,0,0,0.5)); }}
.sec-num {{ display:inline-block; font-family:"{theme['font'].get('serif', 'Playfair Display')}", serif; font-style:italic; font-weight:900; font-size:96px; line-height:1; color:var(--accent); }}
#ctab {{ left:1290px; top:850px; }} .pill {{ font-size:40px; }} .cur {{ left:250px; top:66px; }}
.sec-title {{ font-weight:900; font-size:118px; line-height:0.95; letter-spacing:-0.035em; }}
.secw, .ltw {{ display:inline-block; }}
.sec-sub {{ width:fit-content; margin-top:18px; padding:10px 22px; border-radius:14px; background:var(--accent); color:var(--ink); font-weight:900; font-size:44px; }}
.lt {{ position:absolute; left:110px; top:806px; width:1100px; }}
.lt-in {{ position:relative; padding:22px 34px 24px 40px; }}
.lt-bar {{ position:absolute; left:0; top:0; width:100%; height:100%; background:rgba(9,11,16,0.82); border-radius:22px; transform-origin:0 50%;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 80%, transparent), 0 0 34px color-mix(in srgb, var(--accent) 45%, transparent); }}
.lt-title {{ position:relative; font-weight:900; font-size:62px; color:var(--paper); letter-spacing:-0.02em; }}
.lt-sub {{ position:relative; font-family:"{theme['font'].get('serif', 'Playfair Display')}", serif; font-style:italic; font-weight:700; font-size:38px; color:var(--accent); margin-top:2px; }}
'''
    else:
        css = f'''
#root {{ position:absolute; inset:0; font-family:"{font}", sans-serif; }}
.hook {{ position:absolute; left:120px; top:300px; width:768px; }}
.hook-in {{ text-align:center; font-weight:900; font-size:{v.get('hook_size', 76)}px; line-height:1.04; letter-spacing:-0.03em; color:var(--paper); text-shadow:0 6px 24px rgba(0,0,0,0.45); }}
.hkw {{ display:inline-block; margin:0 0.1em; }}
.acc {{ font-family:"{theme['font'].get('serif', 'Playfair Display')}", serif; font-style:italic; font-weight:900; color:var(--accent); letter-spacing:-0.01em; }}
.ctab {{ position:absolute; overflow:visible; }}
.pill {{ display:inline-block; padding:22px 46px; border-radius:999px; background:#ffffff; color:#0b0d12; font-weight:800; box-shadow:0 14px 40px rgba(0,0,0,0.45), 0 0 0 2px rgba(255,255,255,0.4); }}
.cur {{ position:absolute; width:70px; height:70px; filter:drop-shadow(0 6px 10px rgba(0,0,0,0.5)); }}
.hkw.acc {{ font-size:1.12em; }}
.sec {{ position:absolute; left:120px; top:560px; width:768px; }}
.sec-in {{ text-align:center; color:var(--paper); font-weight:900; text-shadow:0 6px 24px rgba(0,0,0,0.45); }}
.sec-num {{ display:block; font-family:"{theme['font'].get('serif', 'Playfair Display')}", serif; font-style:italic; font-weight:900; color:var(--accent); font-size:84px; line-height:1; }}
#ctab {{ left:120px; top:300px; width:768px; text-align:center; }} .pill {{ font-size:48px; }} .cur {{ left:560px; top:80px; }}
.sec-title {{ font-size:84px; letter-spacing:-0.03em; }}
.secw {{ display:inline-block; }}
.sec-sub {{ width:fit-content; margin:14px auto 0; padding:8px 24px; border-radius:14px; background:var(--accent); color:var(--ink); font-size:50px; text-shadow:none; }}
.cta {{ position:absolute; left:120px; top:300px; width:768px; }}
'''
    return f'''<template>
<style>{css}</style>
<div id="root" data-composition-id="gfx" data-width="{Wd}" data-height="{Hd}">
{chr(10).join(els)}
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
{chr(10).join(js)}
window.__timelines["gfx"] = tl;
</script>
</template>'''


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
.cg {{ position:absolute; left:120px; top:1075px; width:660px; overflow:visible; }}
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


# ----------------------------------------------------------------------------- icone 3D
def icon_items(fmt, P, Wd, Hd):
    items = []
    if fmt == "youtube":
        for c in P["cards"]:
            items.append(dict(type=c["icon"], start=c["start"] + 0.1, end=c["end"] - 0.45, x=500, y=380, size=430))
        for lt in P["lts"]:
            if lt.get("trio"):
                items.append(dict(type="shelf", start=lt["start"], end=lt["end"], x=1620, y=300, size=160, width=640))
                for i, ty in enumerate(["calendar", "checklist", "timer"]):
                    items.append(dict(type=ty, start=lt["start"], delay=0.18 + 0.12 * i, end=lt["end"], x=1430 + i * 190, y=205, size=160, yaw=0.15, floor=False))
    else:
        h = P["hook"]
        items.append(dict(type="shelf", start=h["start"], end=h["end"] - 0.1, x=504, y=800, size=170, width=740))
        for i, ty in enumerate(["calendar", "checklist", "timer"]):
            items.append(dict(type=ty, start=h["start"], delay=0.05 + 0.1 * i, end=h["end"] - 0.1, x=264 + i * 240, y=690, size=180, floor=False))
        for c in P["cards"]:
            items.append(dict(type=c["icon"], start=c["start"] + 0.05, end=c["end"] - 0.45, x=504, y=400, size=300))
    return items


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
    shutil.copy(TPL / "icons3d.js", out / "assets/lib/")
    # keyframe ogni secondo: il seek frame-per-frame di HyperFrames non si blocca (overlays.md)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(a.base), "-c:v", "libx264", "-preset", "fast", "-crf", "17",
                    "-g", "30", "-pix_fmt", "yuv420p", "-c:a", "copy", str(out / "assets/footage.mp4")], check=True)
    (out / "compositions/gfx.html").write_text(gfx_composition(a.format, P, Wd, Hd, dur, theme, v))
    caps_host = ""
    if a.format == "reel":
        (out / "compositions/caps.html").write_text(caps_composition(W, Wd, Hd, dur, theme, v))
        caps_host = (f'<div id="caps" data-composition-id="caps" data-composition-src="compositions/caps.html" data-start="0" '
                     f'data-duration="{dur}" data-track-index="3" data-track-kind="captions" data-width="{Wd}" data-height="{Hd}" style="z-index:5"></div>')
    icons = dict(W=Wd, H=Hd, colors=colors, tiles=theme.get("tiles", {}), items=icon_items(a.format, P, Wd, Hd))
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
#backdrop {{ position:absolute; inset:0; z-index:0;
  background: radial-gradient(ellipse at 84% 40%, color-mix(in srgb, var(--accent2) 30%, transparent) 0%, transparent 46%),
              radial-gradient(ellipse at 12% 88%, color-mix(in srgb, var(--accent) 20%, transparent) 0%, transparent 40%),
              radial-gradient(circle at 50% 45%, #141925 0%, var(--ink) 72%); }}
#grid {{ position:absolute; left:-200px; top:-200px; width:{Wd + 400}px; height:{Hd + 400}px; opacity:0.035;
  background-image: linear-gradient(var(--paper) 1px, transparent 1px), linear-gradient(90deg, var(--paper) 1px, transparent 1px);
  background-size: 80px 80px; }}
#cam {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; z-index:1; }}
#punch {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; }}
#cardglow {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; border-radius:{46 if a.format == "youtube" else 60}px; opacity:0;
  box-shadow: 0 0 0 7px var(--accent), 0 0 50px 12px color-mix(in srgb, var(--accent) 70%, transparent), 0 0 170px 50px color-mix(in srgb, var(--accent) 30%, transparent); }}
#camclip {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; clip-path:inset(0px round 0px); overflow:hidden;
  box-shadow: 0 30px 80px rgba(0,0,0,0.5); }}
#footage {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; object-fit:cover; object-position:{subj_x * 100:.1f}% 50%; }}
#gl {{ position:absolute; left:0; top:0; width:{Wd}px; height:{Hd}px; z-index:3; }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{dur}" data-width="{Wd}" data-height="{Hd}">
  <div id="backdrop"><div id="grid"></div></div>
  <div id="cam"><div id="punch"><div id="cardglow"></div><div id="camclip">
    <video id="footage" class="clip" src="assets/footage.mp4" data-start="0" data-duration="{dur}" data-track-index="0" playsinline data-has-audio="true"{rate_attr}></video>
  </div></div></div>
  <canvas id="gl" class="clip" data-start="0" data-duration="{dur}" data-track-index="1" width="{Wd}" height="{Hd}"></canvas>
  <div id="gfx" data-composition-id="gfx" data-composition-src="compositions/gfx.html" data-start="0" data-duration="{dur}" data-track-index="2" data-track-kind="graphics" data-width="{Wd}" data-height="{Hd}" style="z-index:4"></div>
  {caps_host}
</div>
<script>
window.__ICONS = {json.dumps(icons)};
window.__hf = window.__hf || {{}};
window.__hf.buildReady = window.__hf.buildReady || {{}};
window.__hf.buildReady["icons3d"] = new Promise((res) => {{ window.__iconsReady = res; }});
const tl = gsap.timeline({{ paused: true }});
tl.fromTo("#grid", {{x:0, y:0}}, {{x:80, y:-80, duration:{dur}, ease:"none"}}, 0);
{cam}
window.__timelines["main"] = tl;
</script>
<script type="module" src="assets/lib/icons3d.js"></script>
</body>
</html>
'''
    (out / "index.html").write_text(index)
    (out / "plan.json").write_text(json.dumps(dict(format=a.format, duration=dur, variant=v, plan=P, cuts=cuts), ensure_ascii=False, indent=1))
    print(f"ok: {out} ({a.format}, {dur}s, {len(icons['items'])} icone 3D, {len(P['cards'])} scene grafiche)")


if __name__ == "__main__":
    main()
