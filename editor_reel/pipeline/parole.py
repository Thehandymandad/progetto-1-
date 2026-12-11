# Stampa le parole del video (già tagliato) numerate con i tempi: serve per scrivere scenes.json.
# Uso: python3 pipeline/parole.py work/<nome>/plan.json
import json, sys
p = json.load(open(sys.argv[1]))
for i, (s, e, w) in enumerate(p['words']): print(f"{i:4d}  {s:7.2f}  {w}")
print(f"durata {p['dur']:.2f}s")
