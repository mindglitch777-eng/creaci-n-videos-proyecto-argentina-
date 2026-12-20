#!/usr/bin/env python3
# Tiempos por palabra con Gemini (audio + guion) para public/voz/<id>/timeline.json.
# Uso: GEMINI_API_KEY no se usa; pasar la clave como 2do argumento: python3 tts/alinear_palabras.py <id> <clave>
# Después correr tts/ajustar_silencios.py <id> para llevar al final del silencio las palabras que caen en una pausa.
import json,sys,base64,subprocess,urllib.request,re,os
vid=sys.argv[1]; key=sys.argv[2]
from pathlib import Path
R=str(Path(__file__).resolve().parent.parent)
g=json.load(open(f'{R}/content/videos/{vid}.json'))
tl=json.load(open(f'{R}/public/voz/{vid}/timeline.json'))
wav=f'{R}/public/voz/{vid}/voz.wav'
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',wav,'-ac','1','-b:a','48k',f'/tmp/al_{vid}.mp3'],check=True)
b=base64.b64encode(open(f'/tmp/al_{vid}.mp3','rb').read()).decode()
pal=[]; 
for t in g['tramos']:
    for w in t['vo'].split(): pal.append((w,t['id']))
lista='\n'.join(f'{i}|{w}' for i,(w,_) in enumerate(pal))
prompt=f"""Audio en español. Para cada palabra numerada, dame el segundo exacto en que EMPIEZA a decirse en el audio (con 2 decimales). Respondé SOLO JSON: [[indice, inicio_seg], ...] para todas las {len(pal)} palabras.\n{lista}"""
body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/mp3","data":b}},{"text":prompt}]}],"generationConfig":{"responseMimeType":"application/json","temperature":0}}
import time
r=None
for model in ['gemini-flash-latest','gemini-3.8-flash','gemini-flash-lite-latest']*4:
    try:
        req=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}',data=json.dumps(body).encode(),headers={'Content-Type':'application/json'})
        r=json.load(urllib.request.urlopen(req,timeout=240)); break
    except Exception as e: print('err',model,e,file=sys.stderr); time.sleep(8)
txt=r['candidates'][0]['content']['parts'][0]['text']
arr=json.loads(re.search(r'\[.*\]',txt,re.S).group(0))
st={int(i):float(s) for i,s in arr}
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',wav],capture_output=True,text=True).stdout)
# monotonic fill
ts=[]; last=0
for i in range(len(pal)):
    s=st.get(i)
    if s is None or s<last: s=None
    ts.append(s)
    if s is not None: last=s
for i in range(len(ts)):
    if ts[i] is None:
        a=max([j for j in range(i) if ts[j] is not None],default=None); bb=min([j for j in range(i+1,len(ts)) if ts[j] is not None],default=None)
        A=ts[a] if a is not None else 0; B=ts[bb] if bb is not None else dur
        n=(bb if bb is not None else len(ts))-(a if a is not None else -1)
        ts[i]=A+(B-A)*(i-(a if a is not None else -1))/n
palabras=[]
for i,(w,tr) in enumerate(pal):
    e=ts[i+1] if i+1<len(ts) else dur
    palabras.append({"text":w,"startMs":int(ts[i]*1000),"endMs":int(min(e,ts[i]+1.2)*1000),"tramo":tr})
tramos=[]
for t in g['tramos']:
    ws=[p for p in palabras if p['tramo']==t['id']]
    tramos.append({"id":t['id'],"inicioMs":ws[0]['startMs'],"finMs":ws[-1]['endMs']})
tl['palabras']=palabras; tl['tramos']=tramos
json.dump(tl,open(f'{R}/public/voz/{vid}/timeline.json','w'),ensure_ascii=False,indent=1)
print(vid,'ok',[(t['id'],t['inicioMs']) for t in tramos])
