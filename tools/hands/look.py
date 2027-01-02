import json,numpy as np,sys
from PIL import Image
from scipy.spatial import cKDTree
def load(n):
    d=json.load(open(n+'.json')); o=type('M',(),{})(); o.n=n; o.P=np.array(d['P'],float).reshape(-1,3); o.N=np.array(d['N'],float).reshape(-1,3); o.U=np.array(d['U']).reshape(-1,2); o.J=np.array(d['J'],int).reshape(-1,4); o.W=np.array(d['W'],float).reshape(-1,4); o.I=np.array(d['I'],int).reshape(-1,3); o.names=d['names']; o.par=d['par']; o.T=d['T']
    o.ib=np.array([np.array(m).reshape(4,4).T for m in d['ib']]); o.B=np.linalg.inv(o.ib); o.h=np.ptp(o.P[:,1]); u=d['uv']; o.uo=np.array(u['o']); o.us=np.array(u['s']); o.UV=o.U*o.us+o.uo; o.img=np.array(Image.open(n+'.png').convert('RGB')).astype(float); o.W/=np.maximum(o.W.sum(1,keepdims=True),1e-9); return o
def col(o,uv=None):
    uv=o.UV if uv is None else uv; H,W=o.img.shape[:2]; return o.img[np.clip((uv[:,1]*H).astype(int),0,H-1),np.clip((uv[:,0]*W).astype(int),0,W-1)]
def wt(o,pred): m=np.array([bool(pred(n)) for n in o.names]); return (o.W*m[o.J]).sum(1)
def frame(o,b): M=o.B[o.names.index(b)]; R=M[:3,:3]/np.linalg.norm(M[:3,:3],axis=0); return M[:3,3].copy(),R
