# The scroll singer's tune of Mission 26: words and tune by Claude for Majhi. Instruments computed, voice = free MMS voice sung with WORLD (helpers from song16/song.py).
# python3 song.py <game> <mms model dir> <out.mp3>   a loop of 24 bars
import sys,unicodedata,subprocess,numpy as np,onnxruntime as ort,pyworld as pw
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
G,MD,OUT=sys.argv[1:4]; SR=44100; BT=.66; BARS=24; rng=np.random.default_rng(7); N=int((BARS*4*BT)*SR); L=np.zeros((N,2),np.float32)
T={}
for l in open(MD+'/tokens.txt',encoding='utf8').read().split('\n'):
    if l: k,v=l.rsplit(' ',1); T[k if k else ' ']=int(v)
S=ort.InferenceSession(MD+'/model.onnx'); np.random.seed(2)
def tts(t,ls=1.25):
    t=unicodedata.normalize('NFC',t).replace('\u09dc','\u09a1\u09bc').replace('\u09df','\u09af\u09bc'); ids=[0]
    for c in t:
        if c in T: ids+=[T[c],0]
    f=lambda v:np.array([v],np.float32); x=S.run(None,{'x':np.array([ids],np.int64),'x_length':np.array([len(ids)],np.int64),'noise_scale':f(.4),'length_scale':f(ls),'noise_scale_w':f(.4)})[0].ravel()
    e=np.convolve(np.abs(x),np.ones(320)/320,'same'); w=np.where(e>e.max()*.06)[0]; return x[max(0,w[0]-160):w[-1]+160].astype(np.float64)
hz=lambda m:440*2**((m-69)/12)
NT={'D':50,'E':52,'F':54,'G':55,'A':57,'B':59,'C':60,"D'":62,"E'":64}
memo={}
def sing(word,dur,notes,shift=1.0,det=0.0,vib=.012):
    if word not in memo:
        x=tts(word); f0,t=pw.harvest(x,16000,f0_floor=60,f0_ceil=420); memo[word]=(f0,pw.cheaptrick(x,f0,t,16000),pw.d4c(x,f0,t,16000))
    f0,sp,ap=memo[word]; n=len(f0); m=int(dur*200)
    # the first consonant keeps its own speed, the vowels are held
    head=min(int(.09*200),n//4,m//3); u=np.concatenate([np.arange(head),np.linspace(head,n-1,m-head)]) if m>head else np.linspace(0,n-1,m)
    i=np.clip(u.round().astype(int),0,n-1); v=f0[i]>0; seg=np.minimum((np.arange(m)/m*len(notes)).astype(int),len(notes)-1); pit=np.array([NT[k] for k in notes],float)[seg]
    pit=np.convolve(np.pad(pit,8,'edge'),np.ones(9)/9,'same')[8:-8]; t=np.arange(m)/200; pit=pit+det+vib*12*np.sin(2*np.pi*5.3*t)*np.clip(t*3-.4,0,1); F=np.where(v,hz(pit),0.)
    s=sp[i]
    if shift!=1: k=np.clip(np.arange(s.shape[1])/shift,0,s.shape[1]-1); s=np.stack([np.interp(k,np.arange(s.shape[1]),r) for r in s])
    y=pw.synthesize(np.ascontiguousarray(F),np.ascontiguousarray(s),np.ascontiguousarray(ap[i]),16000); y/=np.abs(y).max()+1e-9; e=np.ones(len(y)); a=int(.012*16000); b=int(.05*16000); e[:a]=np.linspace(0,1,a); e[-b:]=np.linspace(1,0,b); return resample_poly(y*e,441,160)
def put(y,t,g=1.,pan=0.):
    i=int(t*SR); 
    if i<0 or i>=N: return
    y=y[:N-i]; L[i:i+len(y),0]+=y*g*np.sqrt((1-pan)/2); L[i:i+len(y),1]+=y*g*np.sqrt((1+pan)/2)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def dha(k=1.):
    t=np.arange(int(.5*SR))/SR; f=66+70*np.exp(-t*34); y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)+.35*np.sin(2*np.pi*190*t)*np.exp(-t*26); y[:900]+=bp(rng.normal(size=900),700,3000)*np.exp(-np.arange(900)/160)*.9; return np.tanh(y*1.6*k)
def na():
    t=np.arange(int(.18*SR))/SR; return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f,a,d in((410,.7,30),(655,.5,38),(930,.3,46),(1500,.2,70)))+bp(rng.normal(size=len(t)),1200,6000)*np.exp(-t*70)*.8
def kart():
    t=np.arange(int(.22*SR))/SR; return sum(np.sin(2*np.pi*f*t+p)*np.exp(-t*d) for f,d,p in((4180,24,0),(5630,28,1),(7120,34,2),(8890,40,3)))*.3+bp(rng.normal(size=len(t)),5000,14000)*np.exp(-t*60)*.5
def clap():
    y=np.zeros(int(.2*SR))
    for d in(0,.009,.019,.03): i=int(d*SR); y[i:]+=bp(rng.normal(size=len(y)-i),900,3600)*np.exp(-np.arange(len(y)-i)/SR*(70 if d<.03 else 26))
    return y*.8
def pluck(m,dur=.9,br=.5):
    f=hz(m); p=int(SR/f); b=rng.uniform(-1,1,p); b=np.convolve(b,[br,1-br],'same'); n=int(dur*SR); y=np.zeros(n); y[:p]=b
    from scipy.signal import lfilter
    y=lfilter([1],np.concatenate([[1],np.zeros(p-1),[-.4975,-.4975]]),y); return bp(y,90,7000)*np.exp(-np.arange(n)/SR*2.2)
def flute(m,dur):
    n=int(dur*SR); t=np.arange(n)/SR; f=hz(m)*(1+.006*np.sin(2*np.pi*5*t)*np.clip(t*4-.8,0,1)); ph=2*np.pi*np.cumsum(f)/SR; e=np.clip(t/.06,0,1)*np.clip((dur-t)/.08,0,1); return (np.sin(ph)+.22*np.sin(2*ph)+.08*np.sin(3*ph)+bp(rng.normal(size=n),900,5000)*.12)*e
DH=[dha() for _ in range(3)]; NA=[na() for _ in range(3)]; KA=[kart() for _ in range(3)]; CL=[clap() for _ in range(3)]
V1=[[('গাজীর',0,2,['A','A']),('নামে',2,2,['C','B']),('ধরলাম',4,2,['A','G']),('পাড়ি',6,2,['A'])],[('ডরাই',0,2,['F','G']),('না',2,1,['A']),('রে',3,1.5,['G','F']),('আর',5,3,['E','D'])],
    [('বাঘে',0,2,['A','B']),('মাঝি',2,2,['C','C']),('এক',4,1,["D'"]),('ঘাটে',5,1.5,['C','B']),('খায়',6.5,1.5,['A'])],[('এক',0,1,['F']),('নদীর',1,2,['G','A']),('দুই',3,1.5,['G','F']),('পার',5,3,['E','D'])]]
RIFF=['D','A','D',"D'",'C','A','G','A','F','A','G','F','E','C','D','D']
for b in range(BARS*4):
    t=b*BT; bar=b//4; full=bar>=4
    if b%4==0: put(DH[b%3],t,.62)
    if b%4==2 and full: put(DH[b%3],t+BT/2,.4)
    for s in range(4):
        tt=max(0,t+s*BT/4+rng.normal()*.004); k=(b%4)*4+s
        if k in (3,6,8,11,14): put(NA[k%3],tt,.3 if k in(6,14) else .2,.18)
        if s==2: put(KA[b%3],tt,.1,.4)
    for s in range(2):
        m=NT[RIFF[(b*2+s)%16]]; put(pluck(m+12,.9,.5),t+s*BT/2+rng.normal()*.003 if b else s*BT/2,.42,-.3)
        if s==0 and b%4==0: put(pluck(38,1.6,.6),t,.5)
def verse(b0,g=1):
    for i,line in enumerate(V1):
        for w,s,d,n in line:
            t=(b0+i*8+s)*BT; put(sing(w,d*BT*.97,n),t,.5*g); put(sing(w,d*BT*.97,n,1.05,.07),t+.02,.16*g,.4)
def tune(b0,g=.2): # the bamboo flute answers with the same tune
    for i,line in enumerate(V1):
        for w,s,d,n in line:
            for j,k in enumerate(n): put(flute(NT[k]+24,d*BT/len(n)),(b0+i*8+s+j*d/len(n))*BT,g,.25)
tune(0); verse(32); tune(64,.15)
ir=np.zeros((int(.8*SR),2))
for _ in range(300): i=int(rng.uniform(.012,.8)*SR); ir[i,rng.integers(2)]+=rng.normal()*np.exp(-i/SR*5)
wet=np.stack([fftconvolve(L[:,c],ir[:,c]) for c in(0,1)],1); w=wet[:N].copy(); r=wet[N:]; w[:len(r)]+=r # the echo of the end falls on the beginning: the loop has no seam
L=L+w*.09; L=np.tanh(L/np.percentile(np.abs(L),99.9)*1.02)*.9
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','highpass=f=40,loudnorm=I=-18:TP=-1.5,aresample=44100','-b:a','96k',OUT],stdin=subprocess.PIPE); p.communicate(L.astype('<f4').tobytes())
print(N/SR,'s')
