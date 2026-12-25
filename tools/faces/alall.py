import sys;sys.path.insert(0,'/tmp/w/ct')
import ctc,numpy as np,subprocess,json,re,os
k,n=int(sys.argv[1]),int(sys.argv[2]);R=[]
for l in open('/home/user/majhi/voice/README.md'):
    m=re.match(r'\| (\S+) \| (.*?) \| (.*) \|$',l.strip())
    if m and m[1] not in('id','---') and os.path.exists(f'/home/user/majhi/voice/{m[1]}.mp3'): R.append(m.groups())
out={}
for id,who,t in R[k::n]:
    try:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'/home/user/majhi/voice/{id}.mp3','-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,dtype='float32')
        y=ctc.logp(x);cs=[c for c in ctc.norm(t) if c in ctc.V and c!=' '];r=ctc.align(y,cs)
        e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same')[::160])
        out[id]=dict(who=who,t=t,d=len(x)/16000,al=[(c,round(a*.02,2),round(b*.02,2),round(float(s),1)) for c,(a,b,s) in zip(cs,r)],e=[int(v*1000) for v in e])
    except Exception as ex: out[id]=dict(err=str(ex),t=t)
json.dump(out,open(f'/tmp/w/A{k}.json','w'),ensure_ascii=False);print(k,len(out),'done')
