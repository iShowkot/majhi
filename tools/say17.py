# free Bangla voices (Meta MMS-TTS, CC BY-NC 4.0) and the song for Mission 17. python3 tools/say17.py <game> <model dir> [ids...]
# The model has one man's voice. pyworld takes it apart (pitch, colour, breath) and puts it together again as a woman, an old man, a call, a whisper or a singer.
import re,sys,subprocess,unicodedata,numpy as np,onnxruntime as ort,pyworld as pw,soundfile as sf
G,MD=sys.argv[1:3];only=set(sys.argv[3:]);SR=16000
s=open(G+'/src/nishi17.js').read()
L=[(a,w,b) for a,w,b in re.findall(r"\['(q_z\d+)', '([^']+)', '([^']+)'",s)]
L+=[('s_'+k,w,b) for k,b,w in re.findall(r"(z\w+): \['([^']+)', '[^']*', '([^']+)'\]",s)]
T={}
for l in open(MD+'/tokens.txt',encoding='utf8').read().split('\n'):
    if l: k,v=l.rsplit(' ',1); T[k if k else ' ']=int(v)
S=ort.InferenceSession(MD+'/model.onnx')
def say(t,ls,ns=.6):
    t=unicodedata.normalize('NFC',t).replace('\u09dc','\u09a1\u09bc').replace('\u09dd','\u09a2\u09bc').replace('\u09df','\u09af\u09bc'); ids=[0]
    for c in t:
        if c in T: ids+=[T[c],0]
    f=lambda v:np.array([v],np.float32)
    x=S.run(None,{'x':np.array([ids],np.int64),'x_length':np.array([len(ids)],np.int64),'noise_scale':f(ns),'length_scale':f(ls),'noise_scale_w':f(.5)})[0].ravel().astype(float)
    e=np.convolve(np.abs(x),np.ones(320)/320,'same'); i=np.where(e>.06*e.max())[0]; return x[max(0,i[0]-300):i[-1]+500]
def world(x): f,t=pw.harvest(x,SR,f0_floor=60,f0_ceil=330); return f,pw.cheaptrick(x,f,t,SR),pw.d4c(x,f,t,SR)
def formant(m,k): # the colour of a smaller (k>1) or larger body
    n=m.shape[1]; i=np.minimum(np.arange(n)/k,n-1); a=i.astype(int); b=np.minimum(a+1,n-1); w=i-a; return m[:,a]*(1-w)+m[:,b]*w
def warp(f,sp,ap,n): i=np.linspace(0,len(f)-1,n).round().astype(int); return f[i],sp[i],ap[i]
def body(x,pitch,k,breath=0,flat=1.0):
    f,sp,ap=world(x); v=f>0; m=np.exp(np.log(f[v]).mean()) if v.any() else 120; g=np.where(v,m*(np.maximum(f,1)/m)**flat*2**(pitch/12),0)
    return pw.synthesize(g,np.ascontiguousarray(formant(sp,k)),np.ascontiguousarray(np.clip(ap+breath,0,1)),SR)
# notes: half-tones above the singer's Sa; every word is stretched to its length and carries its own notes
SONG=[('ও',1.5,[7,9,7]),('নদী',.95,[7,5]),('রে',1.7,[4,5,4,2]),(None,.35,0),('ঘাটে',.8,[4,5]),('আমার',.8,[7,7]),('বাত্তি',.75,[9,7]),('জ্বলে',1.35,[5,4,2]),(None,.4,0),('নাও',.75,[2,4]),('আমার',.8,[5,4]),('চেনে',.95,[2,0]),('বাড়ি',2.1,[-2,0,0,0])]
def sing(W,sa,k,breath):
    out=[]
    for w,d,N in W:
        n=int(d*200)
        if w is None: out.append(np.zeros(int(d*SR))); continue
        f,sp,ap=world(say(w,1.9,.4)); f,sp,ap=warp(f,sp,ap,n); v=f>0; u=np.linspace(0,1,n); at=(np.arange(len(N))+.5)/len(N)
        p=np.interp(u,at,N); st=np.array(N)[np.minimum((u*len(N)).astype(int),len(N)-1)]; p=np.convolve(np.pad(.35*p+.65*st,12,'edge'),np.hanning(25)/np.hanning(25).sum(),'valid')
        t=np.arange(n)/200; p=p+.28*np.sin(2*np.pi*5.1*t)*np.clip((t-.35)/.5,0,1)+np.cumsum(np.random.randn(n))*.004
        fill=np.convolve(v,np.ones(9),'same')>0; g=np.where(fill,sa*2**(p/12),0); y=pw.synthesize(g,np.ascontiguousarray(formant(sp,k)),np.ascontiguousarray(np.clip(ap+breath,0,1)),SR)
        r=int(.03*SR); y[:r]*=np.linspace(0,1,r); y[-3*r:]*=np.linspace(1,0,3*r); out.append(y/np.abs(y).max()*(.8 if w!='ও' else .7))
    return np.concatenate(out)
def call(t,pitch,k,breath): # the last syllable is drawn out, up and then down, as one calls over water
    f,sp,ap=world(say(t,1.35)); n=len(f); c=int(n*.62); tail=int(200*1.05); f0=np.exp(np.log(f[f>0]).mean()); i=np.r_[np.arange(c),np.linspace(c,n-1,tail).round().astype(int)]; f,sp,ap=f[i],sp[i],ap[i]
    u=np.linspace(0,1,len(f)); p=np.interp(u,[0,.3,.5,.75,1],[0,2.5,5,4.2,-1.5])+pitch+.2*np.sin(2*np.pi*5*u*len(f)/200)*(u>.5); g=np.where(np.convolve(f>0,np.ones(9),'same')>0,f0*2**(p/12),0)
    return pw.synthesize(g,np.ascontiguousarray(formant(sp,k)),np.ascontiguousarray(np.clip(ap+breath,0,1)),SR)
def whisper(t): f,sp,ap=world(say(t,1.5)); y=pw.synthesize(np.where(f>0,f*.62,0),sp,np.ascontiguousarray(np.clip(ap+.72,0,1)),SR); return y
#        pitch, body, breath, pace, melody kept, ffmpeg tail
R={'Majhi':(0,1,0,.98,1,'anull'),'Sona Mia':(1.6,1.05,.06,1.05,1,'aecho=0.8:0.35:150:0.16'),'Sona Mia’s wife':(9.2,1.17,.04,1.02,.8,'highpass=f=120'),'Old man':(-1.6,.95,.05,1.18,.85,'tremolo=f=5.5:d=0.14,bass=g=2')}
V={'s':(1.6,1.05,.06),'w':(9.2,1.17,.05),'o':(-1.6,.95,.06)}
np.random.seed(17); out={}
def write(k,x,fx,I=-18):
    sf.write('/tmp/mms/%s.wav'%k,x/np.abs(x).max()*.8,SR); o=f'{G}/voice/{k}.mp3'
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/mms/%s.wav'%k,'-af',f'aresample=44100,{fx},loudnorm=I={I}:TP=-2,aresample=44100','-ac','1','-b:a','80k',o],check=True)
    out[k]=round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o])),2)
for k,w,b in L+[('s_zsong0','song','')]:
    if only and k not in only: continue
    if k=='q_z3': write(k,sing(SONG,233,1.17,.05),'aecho=0.8:0.4:180:0.14'); continue
    if k=='s_zsong0': write(k,np.r_[sing(SONG,146,1.05,.08),np.zeros(int(1.1*SR))],'aecho=0.8:0.5:230|410:0.22|0.12',-20); continue
    if k=='s_zsong1': write(k,sing(SONG[-4:],146,1.05,.08),'aecho=0.8:0.4:200:0.14'); continue
    if k=='s_zsong2': W=SONG[-4:]; W=W[:2]+[('ভোলে',)+W[2][1:]]+W[3:]; write(k,sing(W,146,1.05,.08),'aecho=0.8:0.4:200:0.14'); continue
    if k=='s_zback': write(k,whisper('মাঝি'),'bass=g=5'); continue
    m=re.match(r's_zc([swo])([12])',k)
    if m: write(k,call('মাঝি' if m[2]=='1' else 'ও মাঝি',*V[m[1]]),'highpass=f=140,aecho=0.8:0.45:240:0.2'); continue
    p,q,br,pace,fl,fx=R[w]; a=[]
    for part in [x.strip() for x in re.split(r'[!?।…]+',b) if x.strip()]: a+=[say(part,pace*1.13),np.zeros(int(SR*.24))]
    x=np.concatenate(a[:-1]); write(k,x if w=='Majhi' else body(x,p,q,br,fl),fx)
print(', '.join(f'{k}: {v}' for k,v in out.items()))
