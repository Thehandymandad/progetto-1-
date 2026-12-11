# Genera catalogo/ELENCO.md: tutti i blocchi, schermi e icone della libreria, con la descrizione in testa a ogni file.
import os, re, glob, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gfx')
def head(p):
    out = []
    for l in open(p, encoding='utf-8'):
        if not l.startswith('//'): break
        out.append(l[2:].strip())
    return out
sec = [('Blocchi base', 'blocks/*.js'), ('Finestre desktop', 'blocks/desktop/*.js'), ('Schermi desktop (blocco window/laptop, "app")', 'blocks/desktop/screens/*.js'),
       ('Dati e grafici', 'blocks/data/*.js'), ('Infografiche e social', 'blocks/info/*.js'),
       ('Schermi telefono (blocco phone, "app")', 'screens/*.js'), ('Altri schermi telefono', 'screens/more/*.js')]
md = ['# Catalogo della libreria', '', 'Generato da `tools/elenco.py`. Provini in `catalogo/provini/`, icone in `catalogo/icone.png`.', '']
tot = 0
for title, pat in sec:
    files = [f for f in sorted(glob.glob(os.path.join(root, pat))) if not os.path.basename(f).startswith(('_', 'index', 'kit', 'desk'))]
    if not files: continue
    md += [f'## {title} ({len(files)})', '']
    for f in files:
        h = head(f); name = os.path.basename(f)[:-3]; tot += 1
        md.append(f'- **{name}**: ' + (' '.join(h[:3]) if h else ''))
    md.append('')
ic = re.findall(r"^  (\w+): \{ bg", open(os.path.join(root, 'core', 'icons.js'), encoding='utf-8').read(), re.M)
md += [f'## Icone ({len(ic)})', '', ', '.join(ic), '']
md.insert(3, f'Totale: {tot} tra blocchi e schermi, {len(ic)} icone.\n')
open(os.path.join(root, '..', 'catalogo', 'ELENCO.md'), 'w', encoding='utf-8').write('\n'.join(md))
print(tot, len(ic))
