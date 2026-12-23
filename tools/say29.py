# free Bangla voices (Meta MMS-TTS, CC BY-NC 4.0) for Mission 29. python3 tools/say29.py <game> <model dir> [ids...]
# The model has one man's voice. pyworld takes it apart (pitch, colour, breath) and puts it together again as a woman, an old man.
import re,sys,subprocess,unicodedata,numpy as np,onnxruntime as ort,pyworld as pw,soundfile as sf
G,MD=sys.argv[1:3];only=set(sys.argv[3:]);SR=16000
s=open(G+'/src/temple29.js').read()
L=[(a,w,b) for a,w,b in re.findall(r"\['(q_jm\d+)', '([^']+)', '([^']+)'",s)]
L+=[('s_'+k,w,b) for k,b,w in re.findall(r"(j\w+): \['([^']+)', '[^']*', '([^']+)'\]",s)]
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
#        pitch, body, breath, pace, melody kept, ffmpeg tail
R={'Majhi':(0,1,0,.98,1,'anull'),'Old boatman':(-1.6,.95,.05,1.16,.85,'tremolo=f=5.5:d=0.14,bass=g=2'),'Old woman':(6.6,1.1,.14,1.14,.9,'highpass=f=120,tremolo=f=5:d=0.12')} # the old boatman speaks as in Mission 28
np.random.seed(29); out={}
def write(k,x,fx,I=-18):
    sf.write('/tmp/mms/%s.wav'%k,x/np.abs(x).max()*.8,SR); o=f'{G}/voice/{k}.mp3'
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/mms/%s.wav'%k,'-af',f'aresample=44100,{fx},loudnorm=I={I}:TP=-2,aresample=44100','-ac','1','-b:a','80k',o],check=True)
    out[k]=round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o])),2)
for k,w,b in L:
    if only and k not in only: continue
    parts=[x.strip() for x in re.split(r'[!?।…]+',b) if x.strip()]
    p,q,br,pace,fl,fx=R[w]; a=[]
    for part in parts: a+=[max((say(part,pace*(1.13 if len(part)>17 else 1.3)) for _ in range(1 if len(part)>17 else 3)),key=len),np.zeros(int(SR*(.24)))]
    x=np.concatenate(a[:-1]); write(k,x if w=='Majhi' else body(x,p,q,br,fl),fx)
print(', '.join(f'{k}: {v}' for k,v in out.items()))
rows=[f"| {k} | {w} (free voice, MMS + pyworld, tools/say29.py) | {b} |" for k,w,b in L]
p=G+'/voice/README.md'; t=open(p,encoding='utf8').read().rstrip().split('\n'); t=[l for l in t if not re.match(r'\| (q_jm|s_j(brick|ring|mud|pug|back|solid|hollow|hush))',l)]; open(p,'w',encoding='utf8').write('\n'.join(t+rows)+'\n')
