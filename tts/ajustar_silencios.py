import json,subprocess,re,sys
from pathlib import Path
R=str(Path(__file__).resolve().parent.parent)
for v in sys.argv[1:]:
    d=f'{R}/public/voz/{v}'
    out=subprocess.run(['ffmpeg','-i',f'{d}/voz.wav','-af','silencedetect=n=-38dB:d=0.08','-f','null','-'],capture_output=True,text=True).stderr
    S=[float(x) for x in re.findall(r'silence_start: ([0-9.]+)',out)]; E=[float(x) for x in re.findall(r'silence_end: ([0-9.]+)',out)]
    sil=list(zip(S,E))
    tl=json.load(open(f'{d}/timeline.json')); n=0
    P=tl['palabras']
    for i,p in enumerate(P):
        s=p['startMs']/1000
        for a,b in sil:
            if a-0.02<=s<b:
                p['startMs']=int(b*1000)+10; n+=1; break
    for i in range(1,len(P)):
        if P[i]['startMs']<P[i-1]['startMs']+60: P[i]['startMs']=P[i-1]['startMs']+60
    for i,p in enumerate(P):
        e=P[i+1]['startMs'] if i+1<len(P) else p['startMs']+600
        p['endMs']=min(e,p['startMs']+1200)
    for t in tl['tramos']:
        ws=[p for p in P if p['tramo']==t['id']]; t['inicioMs']=ws[0]['startMs']; t['finMs']=ws[-1]['endMs']
    json.dump(tl,open(f'{d}/timeline.json','w'),ensure_ascii=False,indent=1)
    print(v,'snaps',n)
