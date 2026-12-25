# the points of every face, from the face reader's landmarks (pixels of the 1020 px front picture, 0.34 m wide)
import json,numpy as np,cv2
L=json.load(open('/tmp/w/fc/lm.json'));M=json.load(open('/tmp/w/fc/meta.json'));Z=json.load(open('/tmp/w/fc/z.json')) if __import__('os').path.exists('/tmp/w/fc/z.json') else {}
UP=[78,191,80,81,82,13,312,311,310,415,308];LO=[78,95,88,178,87,14,317,402,318,324,308]
EY=[([33,246,161,160,159,158,157,173,133],[33,7,163,144,145,153,154,155,133]),([362,398,384,385,386,387,388,466,263],[362,382,381,380,374,373,390,249,263])];BR=[[70,63,105,66,107],[336,296,334,293,300]]
SM=[(EY[0][0]),]
out={}
for n,q in L.items():
    c=M[n]['c'];h=.17;P=np.array(q);P=np.c_[c[0]+(P[:,0]/1020-.5)*2*h,c[1]-(P[:,1]/1020-.5)*2*h]
    if n=='majhi': hw=.029;up=lo=np.c_[np.linspace(-hw,hw,11),1.6512+.0036*np.linspace(-1,1,11)**2]
    else: up=P[UP];lo=P[LO]
    e=(P[EY[1][0]]+P[EY[1][1]]).mean(0)/2-(P[EY[0][0]]+P[EY[0][1]]).mean(0)/2;a=float(np.arctan2(e[1],e[0]))
    ec=(P[EY[0][0]+EY[0][1]].mean(0)+P[EY[1][0]+EY[1][1]].mean(0))/2
    gap=float(np.linalg.norm(up[5]-lo[5]));teeth=gap>.0035
    mid=lo if teeth else (up+lo)/2
    R=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])
    m2=(mid-mid.mean(0))@R.T; cx=(m2[0,0]+m2[-1,0])/2; org=mid.mean(0)+R.T@np.array([cx,m2[5,1]])
    hw=np.abs(m2[-1,0]-m2[0,0])/2*(1.0 if n=='majhi' else 1.10)      # the lips part a little beyond the reader's inner corners
    s=float(hw/.029); s_face=float(np.linalg.norm(ec-org)/np.linalg.norm(np.array([0,1.7124-1.6512]))) # face size against the majhi's
    out[n]=dict(org=org,a=a,hw=hw,sf=s_face,mid=(mid-org)@R.T,eyes=[[(P[i]-org)@R.T for i in E] for E in EY],br=[(P[b]-org)@R.T for b in BR],chin=((P[152]-org)@R.T)[1],gap=gap if teeth else 0,up=(up-org)@R.T)
json.dump({n:dict(sf=round(o['sf'],3),hw=round(o['hw']*1e3,1),a=round(np.degrees(o['a']),1),gap=round(o['gap']*1e3,1),chin=round(o['chin']/o['sf']*1e3,1)) for n,o in out.items()},open('/tmp/w/fc/sum.json','w'))
for n,o in out.items(): print(n,round(o['sf'],3),'hw',round(o['hw']*1e3,1),'/s',round(o['hw']/o['sf']*1e3,1),'ang',round(np.degrees(o['a']),1),'gap',round(o['gap']*1e3,1),'chin',round(o['chin']/o['sf']*1e3,1))
import pickle;pickle.dump(out,open('/tmp/w/fc/p.pkl','wb'))
S0=out['majhi']['sf'];D={}
from PIL import Image
for n,o in out.items():
    s=o['sf']/S0;m=o['mid']/s;hw=max(.021,min(.034,o['hw']/s))
    u=np.clip(m[:,0]/hw,-1.2,1.2);co=np.polyfit(u,m[:,1],3)[::-1]
    e=[[ [ [round(float(v),5) for v in q/s] for q in E] for E in pr] for pr in o['eyes']]
    b=[[[round(float(v),5) for v in q/s] for q in B] for B in o['br']]
    c=M[n]['c'];im=np.asarray(Image.open(f'/tmp/w/fc/{n}.jpg').convert('RGB')).astype(float)/255
    cy=o['org'];px=int((cy[0]-c[0])/.34*1020+510);py=int((c[1]-cy[1])/.34*1020+510)
    col=(im[py-2:py+3,px-40:px+41].reshape(-1,3).mean(0)**2.2)
    D[n]=dict(o=[round(float(v),5) for v in o['org']],a=round(o['a'],4),s=round(s,4),h=round(hw,5),m=[round(float(v),6) for v in co],b=round(float(o['chin']/s),4),t=round(float(max(p[1] for B in b for p in B)),4),g=round(float(o['gap']/s),4),c=[round(float(v)*.62,3) for v in col],e=e,w=b)
for q in ['crew1','elder']: D[q]['f']=1
D['elder']['n']=.25;D['crew1']['n']=.5;del D['gjeans'];D['fishseller']['q']=.0045;D['fishseller']['n']=0
D['mukti1']['j']=.0013 # open cracks beside the nose
D['pak2']['u']=.013 # his helmet
import os
if os.path.exists('/tmp/w/fc/kr.json'):
    K=json.load(open('/tmp/w/fc/kr.json'))
    for n in D:
        if K.get(n): D[n]['k'],D[n]['r']=K[n][0],[float('%.6g'%v) if abs(v)>1e-12 else 0 for v in K[n][1]]
js='// The points of every face (tools/faces/): o middle of the lips, a tilt, s size, h half width of the mouth, m curve of the lip line, b chin, t top of the brows, c colour of the lips, k which mesh holds the face, r from its units to the resting model, e eyes (upper lid, lower lid), w brows, g painted teeth, f something stands before the eyes (glasses, hair), q height of the lid skin, n strength of the brows, j how wide the cracks are that must be closed, u room over the brows\nexport default '+json.dumps(D,default=float,separators=(',',':'))+';\n'
open('/home/user/majhi/src/facedata.js','w').write(js);print(len(js),D['majhi'])
