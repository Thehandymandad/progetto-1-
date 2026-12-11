#!/usr/bin/env bash
# Prova tutti i file in scenes/prove nei due formati; riassume errori. -> work/prove/riepilogo.txt
cd "$(dirname "$0")/.."
: > work/prove/riepilogo.txt
for f in scenes/prove/*.json; do for fmt in reel youtube; do
  out=$(tools/prova.sh "$f" $fmt scenes 2>&1); r=$(echo "$out" | grep -E "^frames" | tail -1)
  e=$(echo "$out" | grep -cE "^(ERR|PAGEERR)|motore fermo")
  echo "$(basename $f) $fmt | $r | righe errore: $e" | tee -a work/prove/riepilogo.txt
  [ "$e" != "0" ] && echo "$out" | grep -E "^(ERR|PAGEERR)" | head -3 | tee -a work/prove/riepilogo.txt
done; done
