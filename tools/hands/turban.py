# the stick was one piece with his left fist, and bent and tore with every move: it is taken away
from look import *
t=load('turban'); c=col(t); p,R=frame(t,'LeftHand'); L=(t.P-p)@R/t.h; arm=wt(t,lambda a:a.startswith('LeftHand') or a=='LeftForeArm')
sk=np.array([137,88,60.]); d=np.linalg.norm(c/np.maximum(c.sum(1,keepdims=True),1)-sk/sk.sum(),axis=1); r=np.hypot(L[:,0],L[:,2])
hand=(d<.05)&(c.sum(1)>190)&(r<.04)
white=c.min(1)>140
_,w=np.unique(np.round(t.P/t.h*20000).astype(int),axis=0,return_inverse=True); w=w.ravel()
dark=(c.sum(1)<290)&~hand
m=dark&(r<.06)
def same(m): return np.isin(w,np.unique(w[m]))
hx=t.P[:,0]; y=t.P[:,1]/t.h
for _ in range(400):
    k=m.sum(); e=np.unique(t.I[m[t.I].any(1)]); g=np.zeros(len(m),bool); g[e]=True; m=same(m|(g&dark&(y>.0)&(y<.80)))
    if m.sum()==k: break
m=same(m|((hx/t.h>.325)&(hx/t.h<.41)&(c.sum(1)<430)&~hand&(r>.03)))
print('stick',m.sum(),'x',np.percentile(hx[m]/t.h,[0,50,100]).round(3),'y',np.percentile(y[m],[0,50,100]).round(3))
hi=t.names.index('Hips'); J=t.J.copy(); W=t.W.copy(); J[m]=[hi,0,0,0]; W[m]=[1,0,0,0]
am=(arm>.5)&~m; drop=m[t.I].any(1); I=t.I[~drop]; print('sword points',m.sum(),'dropped',drop.sum(), np.percentile(L[m],[5,50,95],axis=0).round(2).tolist())
json.dump(dict(P=t.P.ravel().tolist(),N=t.N.ravel().tolist(),U=t.U.ravel().tolist(),J=J.ravel().tolist(),W=W.ravel().tolist(),I=I.ravel().tolist(),ib=[np.linalg.inv(b).T.ravel().tolist() for b in t.B],nj={}),open('turban.out.json','w')); Image.fromarray(t.img.astype(np.uint8)).save('turban.out.png'); Image.open('turban-n.png').convert('RGB').save('turban.out-n.png')
