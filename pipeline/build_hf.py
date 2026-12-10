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
# Mondo 3D (unità three.js): le finestre stanno ferme, è la camera a volare tra loro.
WORLD = dict(
    chat=dict(pos=[0, 0.4, 0], rot=[0, 0, 0], w=9.0),
    card1=dict(pos=[12.5, 0.8, -5.0], rot=[0, -0.5, 0], w=6.4),
    card2=dict(pos=[22.0, -0.2, -2.5], rot=[0, -0.2, 0], w=6.4),
    card3=dict(pos=[31.0, 0.6, 1.5], rot=[0, -0.7, 0], w=6.4),
    fillers=[("lines", [5.5, -1.4, -11.0], [0, -0.15, 0], 6.0), ("grid", [17.0, 3.6, -12.0], [0, -0.3, 0], 5.5),
             ("chart", [27.5, 3.2, -10.0], [0, -0.6, 0], 5.0), ("lines", [-9.0, 1.5, -7.0], [0, 0.45, 0], 6.0),
             ("grid", [37.0, -1.0, -8.0], [0, -0.9, 0], 5.0)],
    tunnel=dict(pos=[44, 0.5, 6.0], n=9, gap=4.0, size=6.0),
    tile=dict(pos=[44, 0.5, -34.0], w=3.2),
    keycap=dict(pos=[52, -2.0, -30.0], rot=[-1.0, 0, 0], w=3.2),
)
FIT = {"youtube": dict(chat=0.86, card=0.46, key=0.5), "reel": dict(chat=0.9, card=0.74, key=1.5)}

# YouTube: dove va la grafica. "full" = a tutto schermo (pezzi grandi: chat, tunnel), "left"/"right" = grafica
# su quel lato e chi parla in una finestra sul lato opposto, "bottom" = chi parla in alto e grafica sotto.
# Finestra del girato per ogni modo: (left, top, width, height, raggio) in px su 1920×1080.
YT_WIN = {"full": (0, 0, 1920, 1080, 0), "left": (1010, 70, 850, 940, 36), "right": (60, 70, 850, 940, 36),
          "bottom": (360, 36, 1200, 610, 36)}
# spostamento del centro ottico 3D (px) perché il soggetto stia nella parte libera dello schermo
YT_OFF = {"full": (0, 0), "left": (-455, 0), "right": (455, 0), "bottom": (0, 323)}
YT_CAP_X = {"full": 960, "left": 505, "right": 1415}


def plan(fmt: str, W: Words, dur: float, v: dict) -> dict:
    """Coreografia nello stile del riferimento, ancorata alle parole pronunciate.
    La chat di Claude riceve la richiesta, le app escono dalla chat e si dispongono nello spazio; la camera vola
    da una all'altra (con parallasse sulle finestre di contorno), entra nel tunnel di cornici al neon fino
    all'icona ×2 e chiude sul tasto 3D "Commenta". Mai nulla sul volto: su YouTube la grafica è a schermo
    intero (il volto sparisce), nel Reel lo schermo è diviso (grafica sopra, chi parla sotto)."""
    f = W.find
    yt = fmt == "youtube"
    F = FIT[fmt]
    tre, meglio = f("tre"), f("meglio")
    primo, cal = f("primo"), f("calendario")
    secondo, prio = f("secondo"), f("priorit")
    terzo, timer = f("terzo"), f("timer")
    radd, fatemi, prov, comm = f("raddopp"), f("fatemi"), f("provatel"), f("commenti")
    notif, massimo, pausa = f("notific"), f("massimo"), f("pausa")
    con = f("con", pausa["start"])
    flies = []

    def chip_at(prefix, card, row, item):
        w = f(prefix)
        if yt:
            flies.append((w["id"], card, row, item, r3(w["start"] + 0.12)))
            return r3(w["start"] + 0.48)
        return r3(w["start"] + 0.05)

    if yt:
        S = r3(tre["start"] - 0.35)
        prompt = [dict(text=re.sub(r"[.,]+$", "", w["text"]), at=r3(w["start"]))
                  for w in W.w if tre["start"] <= w["start"] <= meglio["start"]]
        send = r3(meglio["end"] + 0.05)
        chat_born = S
    else:
        S = 0.0
        chat_born = r3(max(2.6, meglio["start"] - 0.4))
        prompt = [dict(text=t, at=r3(chat_born + 0.25 + i * 0.07)) for i, t in enumerate("3 strumenti per lavorare meglio".split())]
        send = r3(chat_born + 0.95)
    E = r3(prov["start"] - 0.1) if yt else dur
    S2 = r3(comm["start"] - 0.45)

    cards = [
        dict(id="card1", color="#1E6B45", born=r3(cal["start"]), enter="fly", rows=[
            dict(type="label", text="Calendario", at=r3(cal["start"] + 0.3), dot="#22C55E"),
            dict(type="title", text="Ogni mattina", at=r3(f("mattina")["start"] - 0.1)),
            dict(type="seg", items=["1h", "2h", "3h", "4h"], at=r3(f("due")["start"] - 0.25), active=1, active_at=r3(f("ore")["start"])),
            dict(type="chips", items=[dict(text="Lavoro profondo"), dict(text="Notifiche", off=True)],
                 ats=[chip_at("profondo", "card1", 3, 0), chip_at("notific", "card1", 3, 1)]),
            dict(type="button", text="Non disturbare", at=r3(notif["end"] - 0.25)),
        ], traces=[r3(notif["start"] + 0.2)]),
        dict(id="card2", color="#4A35A0", born=r3(secondo["start"] - 0.1), enter="rise", rows=[
            dict(type="label", text="Priorità", at=r3(secondo["start"] + 0.35), dot="#8B5CF6"),
            dict(type="title", text="Cosa devi finire?", at=r3(f("lista")["start"])),
            dict(type="checks", items=["Montare il video", "Rispondere ai clienti", "Allenamento"],
                 ats=[r3(prio["start"] + i * 0.15) for i in range(3)],
                 checks=[r3(massimo["start"]), r3(f("tre", massimo["start"])["start"]), r3(f("cose")["start"])]),
            dict(type="button", text="Max 3 al giorno", at=r3(f("giorno", massimo["start"])["start"] - 0.1)),
        ], traces=[r3(f("giorno", massimo["start"])["start"] + 0.2)]),
        dict(id="card3", color="#7E1F33", born=r3(terzo["start"] - 0.1), enter="rise", rows=[
            dict(type="label", text="Timer", at=r3(terzo["start"] + 0.35), dot="#EF4444", chrome=r3(timer["end"])),
            dict(type="title", text="Quanto ti concentri?", at=r3(timer["start"])),
            dict(type="seg", items=["25", "50", "90", "Prova"], at=r3(f("25")["start"] - 0.3), active=0, active_at=r3(f("25")["start"] + 0.05)),
            dict(type="chips", items=[dict(text="Concentrazione"), dict(text="Pausa 5'")],
                 ats=[chip_at("concentr", "card3", 3, 0), chip_at("pausa", "card3", 3, 1)]),
            dict(type="button", text="Avvia focus", at=r3(pausa["end"] - 0.1), color="#F2EFE9"),
        ], traces=[r3(f("concentr")["start"])]),
    ]
    panels = [dict(id="chat", kind="chat", born=chat_born, enter="rise", side="#1a1918", prompt=prompt, send=send,
                   reply=[dict(text="Ecco i tuoi 3 strumenti:", at=r3(send + 0.3)),
                          dict(text="Calendario", at=r3(cal["start"] - 0.25), dot="#22C55E"),
                          dict(text="Priorità", at=r3(prio["start"]), dot="#8B5CF6"),
                          dict(text="Timer", at=r3(timer["start"]), dot="#EF4444")], **WORLD["chat"])]
    for i, (style, pos, rot, w) in enumerate(WORLD["fillers"]):
        panels.append(dict(id=f"fill{i}", kind="filler", style=style, pos=pos, rot=rot, w=w, born=r3(chat_born + 0.3 + 0.15 * i), enter="pop"))
    chat_front = [WORLD["chat"]["pos"][0], WORLD["chat"]["pos"][1], 0.8]
    for c in cards:
        panels.append(dict(id=c["id"], kind="card", page=dict(color=c["color"], rows=c["rows"]), born=c["born"], enter=c["enter"],
                           **({"from": chat_front, "fly_dur": 1.1} if c["enter"] == "fly" else {}), traces=c["traces"], **WORLD[c["id"]]))
    tz = WORLD["tunnel"]
    panels.append(dict(id="tunnel", kind="tunnel", born=r3(con["start"] - 0.4), enter="pop", pos=tz["pos"], rot=[0, 0, 0],
                       n=tz["n"], gap=tz["gap"], size=tz["size"], w=tz["size"]))
    panels.append(dict(id="tile", kind="tile", type="chart", born=r3(con["start"] + 0.9), enter="pop", pos=WORLD["tile"]["pos"],
                       rot=[0, 0, 0], w=WORLD["tile"]["w"], trace=r3(radd["start"] + 0.2), label="×2", label_at=r3(radd["start"])))
    key_born = S2 if yt else r3(fatemi["start"] - 0.2)
    panels.append(dict(id="key", kind="keycap", text="Commenta", side_text="Iscriviti", born=key_born, enter="pop",
                       click=r3(comm["start"] + 0.3), floor=False, **WORLD["keycap"]))

    # --- inquadrature: la camera vola tra le finestre (arc = allontanamento a metà volo → parallasse)
    tx, ty, tzz = tz["pos"]
    shots = []
    if yt:
        shots.append(dict(t=S, cut=True, target="chat", fit=1.12, oy=-0.33, push=0.12))
    else:
        shots.append(dict(t=0.0, cut=True, pos=[2, 1.2, 26], look=[4, 0.4, -4], orbit=0.03))
        shots.append(dict(t=r3(chat_born - 0.2), dur=1.0, target="chat", fit=1.4, oy=-0.3, arc=0.1))
    t1, t2, t3 = r3(cal["start"] + 0.3), r3(secondo["start"] - 0.2), r3(terzo["start"] - 0.2)
    t4 = r3(con["start"] - 0.15)
    # YouTube: le schede stanno a lato di chi parla (alternando sx/dx); chat e tunnel, troppo grandi, a schermo intero
    layout = [(S, "full"), (t1, "left"), (t2, "right"), (t3, "left"), (t4, "full"), (S2, "bottom")] if yt else []
    off = lambda m: dict(zip(("sx", "sy"), YT_OFF[m])) if yt else {}
    shots += [
        dict(t=r3(send - 0.1), dur=0.9, target="chat", fit=F["chat"], arc=0.15),
        dict(t=t1, dur=1.1, target="card1", fit=F["card"], yaw=0.15, arc=0.5, **off("left")),
        dict(t=t2, dur=1.0, target="card2", fit=F["card"], yaw=-0.15, arc=0.45, **off("right")),
        dict(t=t3, dur=1.0, target="card3", fit=F["card"], yaw=0.2, pitch=0.06, arc=0.45, **off("left")),
        dict(t=t4, dur=0.75, pos=[tx, ty + 0.3, tzz + 9], look=[tx, ty, tzz - 6], arc=0.2),
        dict(t=r3(con["start"] + 0.6), dur=1.5, pos=[tx, ty, WORLD["tile"]["pos"][2] + 8.5], look=[tx + 1.2, ty, WORLD["tile"]["pos"][2]], arc=0.0, push=0.04),
    ]
    if yt:
        shots.append(dict(t=S2, cut=True, target="key", fit=F["key"], yaw=0.35, pitch=-0.2, push=0.1, **off("bottom")))
    else:
        shots.append(dict(t=r3(prov["start"] - 0.1), dur=1.3, pos=[16, 6, 27], look=[16, 0, -3], arc=0.05))
        shots.append(dict(t=r3(fatemi["start"]), dur=1.1, target="key", fit=F["key"], yaw=0.35, pitch=-0.2, arc=0.2))
    hud = []
    if yt:
        hud += words_items(W, dur, [(S, E)], flies, layout)  # sotto (tasto finale) niente didascalie: c'è il volto + SRT
    else:
        h_end = r3(chat_born + 0.1)
        hud.append(dict(type="shelf", start=0.0, end=h_end, x=540, y=850, size=170, width=700))
        for i, ty_ in enumerate(["calendar", "checklist", "timer"]):
            hud.append(dict(type=ty_, start=0.0, delay=r3(0.05 + 0.1 * i), end=h_end, x=310 + i * 230, y=760, size=165))
    stages = [[S, E], [S2, dur]] if yt else [[0.0, dur]]
    P = dict(S=S, E=E, S2=S2, stages=stages, layout=layout, panels=panels, shots=shots, hud=hud,
             emph=sorted(f(p)["start"] for p in ("tre", "provatel", "commenti")), hook=None)
    if not yt:
        P["hook"] = dict(start=0.0, end=r3(chat_born + 0.2), text=v.get("hook", "3 STRUMENTI CHE HANNO RADDOPPIATO LA MIA PRODUTTIVITÀ"))
    return P


# ----------------------------------------------------------------------------- clip "WhatsApp → Excel con Claude"
FIXES = {"wa_excel": {"cloud": "Claude", "whatsapp": "WhatsApp", "excel": "Excel"}}  # parole che Whisper sbaglia


def plan_wa_excel(fmt: str, W: Words, dur: float, v: dict) -> dict:
    """Reel "Apri WhatsApp e scrivi «…» … apri Claude e scrivi «…» … WhatsApp si collega direttamente ad Excel",
    con la stessa sequenza del video di riferimento, una cosa alla volta:
      1. una sola scheda verde sale dal basso inclinata; titolo con blur, pulsanti che scorrono da sinistra
      2. le parole chiave si staccano dalla didascalia in alto e volano nella scheda diventando chip; il pulsante
         rosa cade dall'alto ruotando; la camera deriva di lato
      3. la camera si inclina in basso sul tasto 3D "Apri Claude": il cursore arriva, clicca, il neon si traccia
      4. la camera torna su, il neon ricalca la scheda, giro 360° che la trasforma nella scheda di Claude, dove la
         richiesta si scrive a tempo di parlato
      5. tunnel di cornici al neon: la scheda rimpicciolisce e diventa l'icona di Claude; arrivano WhatsApp ed Excel
         (icone piene, lucide, con ombra e riflesso) e una linea neon le collega con la testa luminosa
    Schermo diviso: grafica sopra, chi parla sotto; didascalie come nel riferimento, piccole, in alto."""
    f = W.find
    wa1, scrivi1 = f("whatsapp"), f("scrivi")
    io, fatto, poi = f("io"), f("fatto"), f("poi")
    msg_end = max((w for w in W.w if w["start"] < poi["start"]), key=lambda w: w["start"])  # ultima parola del messaggio
    apri2, claude = f("apri", fatto["start"]), f("claude")
    ciao, me = f("ciao"), f("me", f("con")["start"])
    ora, wa2, collega, diretta, ad, excel = f("ora"), f("whatsapp", f("che")["start"]), f("collega"), f("direttamente"), None, f("excel")
    ad = f("ad", f("direttamente")["start"])  # non "adesso"
    clean = lambda w: re.sub(r"[.,]+$", "", w["text"])
    msg = " ".join(clean(w) for w in W.w if io["start"] <= w["start"] <= msg_end["start"])
    flies = []

    def fly(word, row, item):  # la parola vola dalla didascalia al chip; il chip si accende all'arrivo
        flies.append((word["id"], "card", row, item, r3(word["start"] + 0.12)))
        return r3(word["start"] + 0.5)

    send = r3(msg_end["end"] + 0.05)
    click = r3(claude["start"] - 0.05)
    up = r3(click + 0.35)               # la camera torna sulla scheda
    spin = r3(ciao["start"] - 0.42)     # giro 360°: a metà giro la scheda diventa quella di Claude
    swap = r3(spin + 0.42)
    page1 = dict(color="#1E6B45", rows=[
        dict(type="label", text="WhatsApp", at=0.15, dot="#25D366"),
        dict(type="title", text="Scrivi un messaggio", at=r3(scrivi1["start"] - 0.1)),
        dict(type="seg", items=["Testo", "Foto", "Audio", "File"], at=r3(scrivi1["start"] + 0.15), active=0, active_at=r3(io["start"])),
        dict(type="chips", items=[dict(text="WhatsApp"), dict(text=msg)], ats=[fly(wa1, 3, 0), fly(msg_end, 3, 1)]),
        dict(type="button", text="Invia", at=send),
    ])
    page2 = dict(color="#9E4528", rows=[
        dict(type="label", text="Claude", at=swap, dot="#F2A07B"),
        dict(type="title", words=[dict(text=w["text"], at=r3(max(w["start"], swap))) for w in W.w if ciao["start"] <= w["start"] <= me["start"]]),
        dict(type="seg", items=["Chat", "App", "File", "Web"], at=r3(swap + 0.2), active=1, active_at=r3(f("vieni")["start"])),
        dict(type="chips", items=[dict(text="WhatsApp"), dict(text="Excel")], ats=[r3(f("qui")["start"]), r3(f("con")["start"] + 0.1)]),
        dict(type="button", text="Invia", at=r3(me["end"] + 0.02), color="#F2EFE9", text_color="#3A1A0E"),
    ])
    card_pos = [0, 0.6, 0]
    tun = r3(ora["start"] - 0.05)
    panels = [
        dict(id="card", kind="card", pages=[dict(at=-1e9, page=page1), dict(at=swap, page=page2)], page=page1,
             born=-0.45, enter="rise", pos=card_pos, rot=[0, 0, 0], w=6.4, spins=[[spin, 0.85]],
             exit=r3(tun + 0.35), exit_dur=0.45, traces=[r3(up + 0.05)]),
        dict(id="key", kind="keycap", text="Apri Claude", side_text="Annulla", born=r3(fatto["start"] - 0.3), enter="pop",
             click=click, floor=False, pos=[0, -6.2, -1.5], rot=[-1.0, 0, 0], w=3.2),
        dict(id="tunnel", kind="tunnel", born=r3(tun - 0.1), enter="pop", pos=[0, 0.6, 14.5], rot=[0, 0, 0], n=5, gap=3.4, size=5.8, w=5.8,
             exit=r3(wa2["start"] + 0.2), exit_dur=0.4),
    ]
    icons = [("claude", 0.0, r3(tun + 0.55), None), ("whatsapp", -3.4, r3(wa2["start"] - 0.05), [r3(collega["start"] - 0.1)]),
             ("excel", 3.4, r3(ad["start"] - 0.1), [r3(excel["start"])])]
    for ty_, x, born, pulses in icons:
        panels.append(dict(id=f"t_{ty_}", kind="tile", type=ty_, born=born, enter="pop", pos=[x, 0.6, 0], rot=[0, 0, 0], w=2.2,
                           trace=r3(excel["start"] if ty_ == "excel" else born + 0.25), pulses=pulses or [], floor=True))
    # linea neon: parte da WhatsApp, passa sotto Claude e arriva a Excel ("si collega direttamente ad Excel")
    panels.append(dict(id="link", kind="link", pos=[0, 0, 0], at=r3(collega["start"] - 0.05), dur=r3(excel["start"] - collega["start"] + 0.05),
                       points=[[-3.4, -0.85, 0.2], [-3.4, -1.9, 0.2], [3.4, -1.9, 0.2], [3.4, -0.85, 0.2]], corner=0.55, thick=0.045))
    panels.append(dict(id="link2", kind="link", pos=[0, 0, 0], at=r3(collega["start"] + 0.35), dur=0.35,
                       points=[[0, -0.85, 0.2], [0, -1.9, 0.2]], thick=0.045))
    shots = [
        # 1. la scheda sale: vista dal basso, poi frontale (come i fotogrammi 2→3 del riferimento)
        dict(t=0.0, cut=True, target="card", fit=0.84, yaw=-0.18, pitch=0.24, oy=0.05, push=0.05),
        dict(t=0.55, dur=1.2, target="card", fit=0.8, oy=0.05, arc=0.05),
        # 2. deriva laterale mentre arrivano i chip e il pulsante
        dict(t=r3(io["start"] - 0.2), dur=1.4, target="card", fit=0.8, yaw=0.2, oy=0.05, arc=0.0),
        # 3. si inclina in basso sul tasto 3D
        dict(t=r3(fatto["start"] - 0.35), dur=0.75, target="key", fit=1.5, yaw=0.35, pitch=-0.2, arc=0.05),
        # 4. torna sulla scheda: neon e giro 360°
        dict(t=up, cut=True, target="card", fit=0.8, oy=0.05, push=0.06),  # stacco netto: la scheda non scende sotto la didascalia
        dict(t=r3(spin + 0.9), dur=1.3, target="card", fit=0.8, yaw=-0.18, oy=0.05, arc=0.0),
        # 5. tunnel di cornici, poi le tre icone collegate
        dict(t=tun, dur=0.6, pos=[0, 0.7, 26], look=[0, 0.6, 0], arc=0.0, push=0.0, orbit=0.0),
        dict(t=r3(wa2["start"] - 0.25), dur=0.9, pos=[0, 1.4, 21], look=[0, -0.1, 0], arc=0.0, push=0.08, orbit=0.03),
    ]
    hud = words_items(W, dur, [(0.0, dur)], flies, [], x=540, y=120, px=52, max_words=4)
    return dict(S=0.0, E=dur, S2=dur, stages=[[0.0, dur]], layout=[], panels=panels, shots=shots, hud=hud, hud_captions=True,
                emph=sorted([wa1["start"], claude["start"], excel["start"]]), hook=None)


PLANS = {"demo": plan, "wa_excel": plan_wa_excel}


def words_items(W, dur, intervals, flies, layout, x=None, y=1006, px=46, max_words=4):
    """Didascalie 3D (solo YouTube, solo sulla grafica): gruppi brevi di parole che arrivano a quote diverse
    e si allineano, in alto al centro. Le parole-chiave volano nella scheda e diventano chip."""
    fly = {wid: dict(card=card, row=row, item=it, t=t) for wid, card, row, it, t in flies}
    inside = lambda x: any(a <= x < b for a, b in intervals)
    mode_at = lambda x: max((lt for lt in layout if lt[0] <= x), default=(0, "full"))[1]
    brk = [b for a, b in intervals] + [t for t, m in layout]
    ws = [w for w in W.w if inside(w["start"])]
    groups, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w)
        nxt = ws[i + 1] if i + 1 < len(ws) else None
        if (not nxt or len(cur) >= max_words or re.search(r"[.,!?;:]$", w["text"]) or nxt["start"] - w["end"] >= 0.3 or w["id"] in fly
                or any(w["start"] < b <= nxt["start"] for b in brk)):
            groups.append(cur); cur = []
    out = []
    for gi, g in enumerate(groups):
        gs = r3(g[0]["start"] - 0.05)
        nxt = groups[gi + 1][0]["start"] - 0.07 if gi + 1 < len(groups) else dur
        lim = min(b for a, b in intervals if a <= g[0]["start"] < b)
        nlay = min((t for t, m in layout if t > g[0]["start"] + 1e-6), default=dur) + 0.1  # mai sotto la finestra che entra
        ge = r3(min(max(g[-1]["end"] + 0.35, gs + 0.6), nxt, lim, nlay, dur))
        out.append(dict(type="words", start=gs, end=ge, x=x if x is not None else YT_CAP_X.get(mode_at(g[0]["start"]), 960), y=y, px=px,
                        words=[dict(text=re.sub(r"[.,;:]+$", "", w["text"]), at=r3(w["start"]), **({"fly": fly[w["id"]]} if w["id"] in fly else {}))
                               for w in g]))
    return out


# ----------------------------------------------------------------------------- camera sul girato
def camera_js(fmt, P, cuts, dur, Wd, Hd, v):
    """Tween GSAP sul wrapper #cam (mai sul <video>): reframing a ogni taglio, push lento, micro-zoom.
    YouTube: negli intervalli di grafica il girato si ingrandisce, sfoca e sparisce (niente sopra il volto),
    poi ritorna con un leggero zoom indietro. Reel: il girato vive sempre nella metà bassa."""
    if fmt == "youtube":
        framings = [dict(scale=1.0, x=0, y=0), dict(scale=1.13, x=-60, y=-30)]
        drift = 0.035
        stages = P["stages"]
    else:
        z = v.get("zoom", 1.0)
        framings = [dict(scale=1.0, x=0, y=0), dict(scale=1 + 0.08 * z, x=0, y=-20), dict(scale=1 + 0.04 * z, x=20, y=-10)]
        drift = 0.04 * z
        stages = []
    js = ['tl.set("#cam", {scale:1, x:0, y:0}, 0); tl.set("#punch", {scale:1}, 0); tl.set("#camclip", {opacity:1, filter:"blur(0px)"}, 0);']
    cut_pts = [c for c in cuts if 0 < c < dur]
    edges = [x for s, e in stages for x in (s, e)]
    bounds = sorted(set([0.0, dur] + cut_pts + [x for x in edges if 0 <= x <= dur]))
    in_stage = lambda a: any(s - 1e-6 <= a < e - 1e-6 for s, e in stages)
    pieces = [(a, b) for a, b in zip(bounds, bounds[1:]) if b - a >= 0.05 and not in_stage(a)]
    ends = {round(e, 3) for s, e in stages}
    for k, (a, b) in enumerate(pieces):
        fr = framings[k % len(framings)]
        if round(a, 3) in ends:  # ritorno dalla grafica: zoom indietro morbido
            js.append(f'tl.fromTo("#cam", {{scale:{r3(fr["scale"] + 0.2)}, x:{fr["x"]}, y:{fr["y"]}}}, '
                      f'{{scale:{fr["scale"]}, x:{fr["x"]}, y:{fr["y"]}, duration:{r3(min(0.6, b - a))}, ease:"power3.out"}}, {r3(a)});')
            a += 0.6
            if b - a <= 0.05:
                continue
        nxt_stage = min((s for s, e in stages if s >= b - 1e-6), default=None)
        end = min(b, nxt_stage - 0.15) if nxt_stage is not None else b
        js.append(f'tl.fromTo("#cam", {{scale:{fr["scale"]}, x:{fr["x"]}, y:{fr["y"]}}}, '
                  f'{{scale:{r3(fr["scale"] + drift)}, x:{fr["x"]}, y:{fr["y"]}, duration:{r3(end - a)}, ease:"sine.inOut"}}, {r3(a)});')
    layout = P.get("layout") or []
    win_entry = {round(t, 3) for t, m in layout if m != "full"}
    for s, e in stages:  # entrata nella grafica: push-in deciso, sfoca e sparisce; poi ritorno
        if round(s, 3) in win_entry:
            continue  # qui il girato non sparisce: si restringe in una finestra (vedi window_js)
        if s > 0.01:
            js.append(f'tl.to("#cam", {{scale:1.3, duration:0.45, ease:"power2.in"}}, {r3(s - 0.15)});')
            js.append(f'tl.to("#camclip", {{opacity:0, filter:"blur(18px)", duration:0.35, ease:"power2.in"}}, {r3(s - 0.05)});')
        else:
            js.append('tl.set("#camclip", {opacity:0}, 0);')
        if e < dur - 0.05:
            js.append(f'tl.to("#camclip", {{opacity:1, filter:"blur(0px)", duration:0.45, ease:"power2.out"}}, {r3(e)});')
    js += window_js(layout, stages, dur, v)
    last = -9.0
    for t in P["emph"]:
        if any(s - 0.3 <= t <= e + 0.8 for s, e in stages) or t - last < 1.2:
            continue
        last = t
        amp = 1.05 if fmt == "youtube" else 1 + 0.06 * v.get("zoom", 1.0)
        js.append(f'tl.fromTo("#punch", {{scale:1}}, {{scale:{r3(amp)}, duration:0.22, ease:"back.out(2.4)"}}, {r3(t - 0.04)});')
        js.append(f'tl.to("#punch", {{scale:1, duration:0.55, ease:"power2.inOut"}}, {r3(t + 0.55)});')
    return "\n".join(js)


def win_cam(mode, v):
    """#cam (1920×1080, origine al centro) per la finestra: volto al centro della finestra, contenuto che la copre."""
    L, T, w, h, r = YT_WIN[mode]
    s = 1.0 if mode in ("full", "bottom") else 1.08
    px, py = v.get("subject_x", 0.5) * 1920, v.get("subject_y", 0.4) * 1080
    x = L + w / 2 - 960 - (px - 960) * s
    y = T + 0.44 * h - 540 - (py - 540) * s
    x = min(L - 960 + 960 * s, max(L + w - 960 - 960 * s, x))
    y = min(T - 540 + 540 * s, max(T + h - 540 - 540 * s, y))
    return s, r3(x), r3(y)


def win_clip(mode):
    L, T, w, h, r = YT_WIN[mode]
    return f'clipPath:"inset({T}px {1920 - L - w}px {1080 - T - h}px {L}px round {r}px)"'


def window_js(layout, stages, dur, v):
    """YouTube: chi parla non viene mai coperto. Quando la grafica sta a lato o sotto, il girato si restringe in una
    finestra arrotondata sul lato libero (e la segue quando la grafica cambia lato); a tutto schermo sparisce.
    Solo transform + clip-path (niente left/width: scattano sui pixel interi)."""
    js, prev = [], "face"
    ends = sorted(e for s, e in stages)
    for k, (t, mode) in enumerate(layout):
        nxt = layout[k + 1][0] if k + 1 < len(layout) else dur
        stage_end = min((e for e in ends if e > t + 1e-6), default=dur)
        hold_end = min(nxt, stage_end) - 0.05
        if mode == "full":
            if prev not in ("face", "full"):  # la finestra si chiude, poi torna a tutto schermo (nascosta) per il ritorno
                js.append(f'tl.to("#footbox", {{scale:0.86, opacity:0, duration:0.35, ease:"power2.in"}}, {r3(t)});')
                js.append(f'tl.set("#camclip", {{opacity:0}}, {r3(t + 0.4)});')
                js.append(f'tl.set("#footbox", {{{win_clip("full")}, scale:1, opacity:1, transformOrigin:"50% 50%"}}, {r3(t + 0.4)});')
                js.append(f'tl.set("#cam", {{scale:1.3, x:0, y:0}}, {r3(t + 0.4)});')
            prev = mode
            continue
        s_, x, y = win_cam(mode, v)
        L, T, w, h, r = YT_WIN[mode]
        if prev == "full":  # dal palco a tutto schermo: la finestra "poppa" sul lato libero
            a = r3(t + 0.15)
            js.append(f'tl.set("#footbox", {{{win_clip(mode)}, transformOrigin:"{L + w / 2}px {T + h / 2}px"}}, {a});')
            js.append(f'tl.fromTo("#footbox", {{scale:0.8, opacity:0}}, {{scale:1, opacity:1, duration:0.6, ease:"back.out(1.7)"}}, {a});')
            js.append(f'tl.set("#cam", {{scale:{s_}, x:{x}, y:{y}}}, {a});')
            js.append(f'tl.set("#camclip", {{opacity:1, filter:"blur(0px)"}}, {a});')
            a2, d = a + 0.6, 0
        else:  # dal volto a tutto schermo si restringe; tra un lato e l'altro la finestra scivola
            a = r3(t - 0.15) if prev == "face" else r3(t + 0.05)
            d = 0.7 if prev == "face" else 0.85
            js.append(f'tl.to("#footbox", {{{win_clip(mode)}, duration:{d}, ease:"power3.inOut"}}, {a});')
            js.append(f'tl.to("#cam", {{scale:{s_}, x:{x}, y:{y}, duration:{d}, ease:"power3.inOut"}}, {a});')
            a2 = a + d
        if hold_end - a2 > 0.3:  # mai ferma: push lentissimo dentro la finestra
            js.append(f'tl.to("#cam", {{scale:{r3(s_ * 1.035)}, duration:{r3(hold_end - a2)}, ease:"sine.inOut"}}, {r3(a2)});')
        prev = mode
    return js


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
    if fmt != "reel" or not P.get("hook"):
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
.hook {{ position:absolute; left:120px; top:320px; width:768px; }}
.hook-in {{ text-align:center; font-weight:900; font-size:{min(72, v.get('hook_size', 72))}px; line-height:1.04; letter-spacing:-0.03em; color:var(--paper); text-shadow:0 6px 24px rgba(0,0,0,0.45); }}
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
.cg {{ position:absolute; left:120px; top:902px; width:660px; overflow:visible; }}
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
    ap.add_argument("--plan", choices=sorted(PLANS), default="demo", help="coreografia ancorata al parlato della clip")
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
    for w in W.w:  # correzioni di trascrizione (es. "Cloud" -> "Claude"), mantenendo la punteggiatura
        core = re.sub(r"[^\w]+$", "", w["text"])
        fix = FIXES.get(a.plan, {}).get(core.lower())
        if fix:
            w["text"] = fix + w["text"][len(core):]
    edl = json.loads(a.edl.read_text())
    cuts, off = [], 0.0
    for r in edl["ranges"]:
        off += r["end"] - r["start"]; cuts.append(off / rate)
    P = PLANS[a.plan](a.format, W, dur, v)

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
    shutil.copytree(VENDOR / "fonts", out / "assets/fonts")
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
    if a.format == "reel" and not P.get("hud_captions"):
        (out / "compositions/caps.html").write_text(caps_composition(W, Wd, Hd, dur, theme, v))
        caps_host = (f'<div id="caps" data-composition-id="caps" data-composition-src="compositions/caps.html" data-start="0" '
                     f'data-duration="{dur}" data-track-index="3" data-track-kind="captions" data-width="{Wd}" data-height="{Hd}" style="z-index:5"></div>')
    reel = a.format == "reel"
    GH = Hd // 2 if reel else Hd  # Reel: grafica nella metà alta, chi parla nella metà bassa
    stage = dict(W=Wd, H=GH, viewShift=120 if reel else 0, fov=34, colors=colors, tiles=theme.get("tiles", {}),
                 panels=P["panels"], shots=P["shots"], hud=P["hud"], bounds=[-20, 60, -8, 10, -45, 34])
    if reel:
        foot = dict(top=GH, h=Hd - GH)
        gl_js = ""
    else:
        foot = dict(top=0, h=Hd)
        gl = ['tl.set("#gl", {opacity:0}, 0);']
        for s_, e_ in P["stages"]:
            gl.append(f'tl.to("#gl", {{opacity:1, duration:0.3, ease:"power2.out"}}, {r3(max(0, s_ + 0.05))});')
            if e_ < dur - 0.05:
                gl.append(f'tl.to("#gl", {{opacity:0, duration:0.25, ease:"power2.in"}}, {r3(e_ - 0.2)});')
        gl_js = "\n".join(gl)
    subj_x = v.get("subject_x", 0.5)
    win_css = "" if reel else " filter:drop-shadow(0 0 1.5px rgba(255,154,74,0.95)) drop-shadow(0 24px 40px rgba(0,0,0,0.6));"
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
@font-face {{ font-family:"Source Serif 4"; font-weight:400; src:url(assets/fonts/source-serif-4-latin-400-normal.woff2) format("woff2"); }}
@font-face {{ font-family:"Source Serif 4"; font-weight:500; src:url(assets/fonts/source-serif-4-latin-500-normal.woff2) format("woff2"); }}
@font-face {{ font-family:"Source Serif 4"; font-weight:600; src:url(assets/fonts/source-serif-4-latin-600-normal.woff2) format("woff2"); }}
@font-face {{ font-family:"Playfair Display"; font-style:italic; font-weight:700; src:url(assets/fonts/playfair-display-latin-700-italic.woff2) format("woff2"); }}
@font-face {{ font-family:"Playfair Display"; font-style:italic; font-weight:900; src:url(assets/fonts/playfair-display-latin-900-italic.woff2) format("woff2"); }}
#footwrap {{ position:absolute; inset:0; z-index:{1 if reel else 4};{win_css} }}
#footbox {{ position:absolute; left:0; top:{foot['top']}px; width:{Wd}px; height:{foot['h']}px; overflow:hidden; clip-path:inset(0px 0px 0px 0px round 0px); }}
#cam {{ position:absolute; left:0; top:0; width:{Wd}px; height:{foot['h']}px; }}
#punch {{ position:absolute; left:0; top:0; width:{Wd}px; height:{foot['h']}px; }}
#camclip {{ position:absolute; left:0; top:0; width:{Wd}px; height:{foot['h']}px; overflow:hidden; }}
#footage {{ position:absolute; left:0; top:0; width:{Wd}px; height:{foot['h']}px; object-fit:cover; object-position:{subj_x * 100:.1f}% {v.get("foot_y", 25) if reel else 50}%; }}
#gl {{ position:absolute; left:0; top:0; width:{Wd}px; height:{GH}px; z-index:3; }}
#seam {{ position:absolute; left:0; top:{GH - 2}px; width:{Wd}px; height:4px; z-index:2; background:var(--accent);
  box-shadow:0 0 18px 4px color-mix(in srgb, var(--accent) 60%, transparent); opacity:{1 if reel else 0}; }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{dur}" data-width="{Wd}" data-height="{Hd}">
  <div id="backdrop"><div id="vign"></div></div>
  <div id="footwrap"><div id="footbox"><div id="cam"><div id="punch"><div id="camclip">
    <video id="footage" class="clip" src="assets/footage.mp4" data-start="0" data-duration="{dur}" data-track-index="0" playsinline data-has-audio="true"{rate_attr}></video>
  </div></div></div></div></div>
  <div id="seam"></div>
  <canvas id="gl" class="clip" data-start="0" data-duration="{dur}" data-track-index="1" width="{Wd}" height="{GH}"></canvas>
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
{gl_js}
window.__timelines["main"] = tl;
</script>
<script type="module" src="assets/lib/stage3d.js"></script>
</body>
</html>
'''
    (out / "index.html").write_text(index)
    (out / "plan.json").write_text(json.dumps(dict(format=a.format, duration=dur, variant=v, plan=P, cuts=cuts), ensure_ascii=False, indent=1))
    print(f"ok: {out} ({a.format}, {dur}s, {len(P['panels'])} pannelli 3D, {len(P['shots'])} inquadrature)")


if __name__ == "__main__":
    main()
