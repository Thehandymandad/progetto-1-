import json
segs=[(0.45,2.33),(2.70,3.92),(4.50,5.80),(6.02,7.38),(7.68,9.38),(10.10,13.53)]
# fixes of whisper starts that sit inside silences
fix={0:(0.52,0.82),4:(2.78,2.96),7:(4.60,4.74),11:(6.10,6.36),15:(7.74,7.90),21:(10.16,10.30)}
ren={"whatsapp":"WhatsApp","clod":"Claude","excel":"Excel"}
words=[]
for i,l in enumerate(open('work/words.tsv')):
    s,e,w=l.rstrip('\n').split('\t'); s,e=float(s),float(e)
    if i in fix: s,e=fix[i]
    words.append([s,e,ren.get(w.strip(),w.strip())])
def m(t):
    o=0
    for a,b in segs:
        if t<a: return o
        if t<=b: return o+t-a
        o+=b-a
    return o
out=[[round(m(s),3),round(m(e),3),w] for s,e,w in words]
cuts=[];o=0
for a,b in segs: cuts.append([round(o,3),a,b]); o+=b-a
json.dump({"segs":segs,"cuts":cuts,"dur":round(o,3),"words":out},open('work/plan.json','w'))
print(o); [print(x) for x in out]; print(cuts)
