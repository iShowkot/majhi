# voice/talk.json: mood and mouth shapes for every recorded line, from the aligned letters (A*.json) and the moods (mood.json)
import json,re,sys,subprocess,numpy as np
A={};[A.update(json.load(open(f'/tmp/w/A{k}.json'))) for k in(0,1,2)];M=json.load(open('/tmp/w/mood.json'))
VOW={'আ':'a','া':'a','ই':'i','ঈ':'i','ি':'i','ী':'i','উ':'u','ঊ':'u','ু':'u','ূ':'u','এ':'e','ে':'e','ও':'o','ো':'o','অ':'o','ঐ':'oi','ৈ':'oi','ঔ':'ou','ৌ':'ou','ঋ':'i','ৃ':'i'}
SKIP='়ঁঃ্ৗ';out={};bad=[];nk=0
def rle(ev,d):
    s='';t=0;last='.0'
    for x,k,v in ev:
        x=min(x,d);n=max(0,round((x-t)*50))
        while n>85: s+=chr(35+85)+last; t+=85/50; n-=85
        last=k+chr(48+int(max(0,min(9,round(v*8))))) ; s+=chr(35+n)+last; t+=n/50
    return s
for id,r in A.items():
    if 'err' in r:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'/home/user/majhi/voice/{id}.mp3','-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,dtype='float32')
        r=dict(d=len(x)/16000,al=[],e=[1000*v for v in np.sqrt(np.convolve(x**2,np.ones(480)/480,'same')[::160])])
    e=np.array(r['e'],float);d=r['d'];p90=np.percentile(e,90)+1e-6;al=r['al'];E=lambda t:e[min(len(e)-1,max(0,int(t*100)))]/p90;Em=lambda a,b:float(e[max(0,int(a*100)):max(int(a*100)+1,int(b*100))].max())/p90 if int(a*100)<len(e) else 0
    sc=np.mean([x[3] for x in al]) if al else -99;ev=[]
    Me=lambda a,b:float(e[int(a*100):max(int(a*100)+1,int(b*100))].mean())/p90 if int(a*100)<len(e) else 0
    st=lambda t0,t1:min(1.1,.42+.62*min(1.1,Me(t0,min(t1,t0+.2))))
    if sc<-9 or len(al)<3 or id in('s_zscream','s_zbreath'): # no words: the loudness alone
        bad.append((id,round(float(sc),1)));t=0
        while t<d: v=E(t);ev.append((t,'a' if v>.25 else '.',min(1.1,.3+.8*v)));t+=.12
    else:
        n=len(al);i=0
        while i<n:
            c,t,b,_=al[i]
            nx=al[i+1][1] if i+1<n else min(d,b+.25)
            if c in SKIP: i+=1;continue
            hs=i>0 and al[i-1][0]=='্'
            if c in VOW:
                v=VOW[c];ev.append((max(0,t-.02),v[0],st(t,nx)))
                if len(v)>1: ev.append((t+max(.08,(nx-t)*.5),v[1],.8))
            elif hs and c in 'যর': pass
            elif c in 'পবভফম':
                ev.append((max(0,t-.02),'p',.62 if c in 'ফভ' else 1.05))
                follow=next((al[j][0] for j in range(i+1,n) if al[j][0] not in 'ঁঃ়'),'')
                if follow not in VOW and follow!='্' and nx-t>.12: ev.append((t+.05,'o',.45*st(t,nx)))
            else:
                ev.append((max(0,t-.02),'u' if c=='ৱ' else 'c',.5 if c in 'কখগঘঙহরল' else .75))
                follow=next((al[j][0] for j in range(i+1,n) if al[j][0] not in 'ঁঃ়'),'')
                if follow not in VOW and follow!='্' and nx-t>.12: ev.append((t+min(.09,(nx-t)*.5),'o',.45*st(t,nx)))
            # the mouth closes in a silence
            if nx-t>.22:
                q=None;x=t+.08
                while x<nx-.06:
                    if e[int(x*100):int((x+.08)*100)].max(initial=0)<.12*p90: q=x;break
                    x+=.02
                if q is not None:
                    ev.append((q,'.',0))
            i+=1
        ev.append((min(d,(al[-1][2]+.12)),'.',0))
        ev.sort(key=lambda x:x[0]);o=[]
        for x in ev: # nothing shorter than 40 ms; a closed lip wins
            if o and x[0]-o[-1][0]<.04:
                if o[-1][1]=='p' : x=(o[-1][0]+.045,)+x[1:]
                elif x[1] in 'c.': continue
                else: o.pop() if o[-1][1]=='c' else None
            o.append(x)
        ev=o
        # accents: the loudest vowels, at least .9 s apart
        c=sorted([k for k in range(len(ev)) if ev[k][1] in 'aeiou'],key=lambda k:-Em(ev[k][0],ev[k][0]+.12));acc=[]
        for k in c:
            if Em(ev[k][0],ev[k][0]+.12)>.8 and all(abs(ev[k][0]-ev[j][0])>.9 for j in acc): acc.append(k)
        for k in acc: ev[k]=(ev[k][0],ev[k][1].upper(),ev[k][2])
    nk+=len(ev);out[id]=[M.get(id,'t'),rle(ev,d)]
json.dump(out,open('/home/user/majhi/voice/talk.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(out),'lines',nk,'keys',sorted(bad,key=str)[:40])
s=np.array([np.mean([x[3] for x in r['al']]) for r in A.values() if r.get('al')]);print('score pct 1,5,25,50',np.percentile(s,[1,5,25,50]))
