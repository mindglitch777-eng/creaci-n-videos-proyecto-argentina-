import numpy as np, soundfile as sf, json
sr=44100; T=12.0; n=int(sr*T); t=np.arange(n)/sr
out=np.zeros(n)
bpm=120; beat=60/bpm
def env(L,dec): x=np.arange(L)/sr; return np.exp(-x*dec)
def add(sig,start):
    i=int(start*sr); L=min(len(sig),n-i)
    if L>0: out[i:i+L]+=sig[:L]
# kick
L=int(0.25*sr); x=np.arange(L)/sr
kick=np.sin(2*np.pi*(50+90*np.exp(-x*30))*x)*np.exp(-x*12)*0.9
rng=np.random.default_rng(1)
hat=rng.standard_normal(int(0.05*sr))*env(int(0.05*sr),80)*0.12
snare=(rng.standard_normal(int(0.18*sr))*0.35+np.sin(2*np.pi*190*np.arange(int(0.18*sr))/sr)*0.3)*env(int(0.18*sr),22)
for b in range(24):
    s=b*beat
    add(kick,s)
    add(hat,s+beat/2)
    if b%2==1: add(snare,s)
    # cumbia-ish guiro on 16ths
    add(hat*0.5,s+beat/4); add(hat*0.5,s+3*beat/4)
# bass line (A minor -> F -> C -> G), one bar each (4 beats)
roots=[110,87.31,130.81,98.0]
for bar in range(6):
    f0=roots[bar%4]
    for k,(off,mul) in enumerate([(0,1),(1,1),(1.5,1.5),(2.5,1),(3,2)]):
        L=int(0.3*sr); x=np.arange(L)/sr
        sig=np.sign(np.sin(2*np.pi*f0*mul*x))*0.12*np.exp(-x*6)
        add(sig,bar*4*beat+off*beat)
# lead marimba pluck melody
mel=[440,523.25,587.33,659.25,587.33,523.25,440,392]
for i in range(48):
    if i%3==2: continue
    f0=mel[(i//2)%8]*(1 if i%2==0 else 1.5)
    L=int(0.22*sr); x=np.arange(L)/sr
    add((np.sin(2*np.pi*f0*x)+0.3*np.sin(2*np.pi*f0*4*x))*np.exp(-x*14)*0.12, i*beat/2)
# alarm wee-woo 1.7s-6.7s
a0,a1=1.7,6.7; m=(t>=a0)&(t<a1)
fr=np.where(((t*2.5)%1)<0.5,880,660)
alarm=np.sin(2*np.pi*np.cumsum(fr)/sr)*0.10*m
out+=alarm
# explosion at 200 frames = 6.67s
L=int(1.0*sr); x=np.arange(L)/sr
boom=(rng.standard_normal(L)*0.6+np.sin(2*np.pi*55*x)*0.8)*np.exp(-x*4)
# low-pass noise roughly
boom=np.convolve(boom,np.ones(40)/40,'same')*1.5
add(boom,200/30)
# ding at CTA 268 frames
L=int(0.8*sr); x=np.arange(L)/sr
add((np.sin(2*np.pi*1318*x)+0.5*np.sin(2*np.pi*1975*x))*np.exp(-x*5)*0.3,268/30)
# whoosh ticks for envelopes 6.6-7.6
out=out/np.max(np.abs(out))*0.89
# tiny fade edges for loop
f=int(0.02*sr); out[:f]*=np.linspace(0,1,f); out[-f:]*=np.linspace(1,0,f)
sf.write('public/voz/m2-cerrando-la-caja/musica.wav',out.astype(np.float32),sr)
json.dump({"audio":"voz/m2-cerrando-la-caja/musica.wav","motor":"musica-sintetizada","tramos":[{"id":"meme","inicioMs":0,"finMs":11400}],"palabras":[]},open('public/voz/m2-cerrando-la-caja/timeline.json','w'),indent=1)
print('ok')
