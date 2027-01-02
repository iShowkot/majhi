# graft.py TARGET DONOR : gives a model whole hands. Its own torn hands (skin that Meshy joined to the cloth) are cut off at the wrist, the cloth is closed and tied to the body only, and the donor's hands are put in the same
# place, in the target's own skin colour, painted into free room of its own picture. Writes TARGET.out.json + TARGET.out.png for put.mjs
from look import *
from PIL import ImageDraw, ImageFilter
CF={ # cut: where the own hand ends (along the hand, in body heights); don: where the new one begins; k: size; dy/dx/dz: shift of the new hand
 'rabeya':dict(cut=-.010,don=-.012,k=.88,ring=[(-.016,.0045,'y'),(-.008,.0032,'w'),(-.001,.0045,'y'),(.007,.0032,'w')],cloth=dict(Left=(72,16,62),Right=(72,16,62))), 'purple':dict(cut=-.010,don=-.012,k=.88,ring=[(-.016,.0045,'y'),(-.008,.0032,'w'),(-.001,.0045,'y'),(.007,.0032,'w')],cloth=dict(Left=(72,16,62),Right=(72,16,62))), 'kid':dict(sides=('Right',),tight=0,cut=-.085,don=-.09,k=.80,skin=(190,128,88),chr=.055,ring=[(-.012,.0045,'y'),(-.004,.0045,'y')],cloth=dict(Right=(95,110,45)),gap=.11),
 'burqa':dict(tight=0,cut=.012,don=-.012,k=.86,sleeve=1), 'shawlw':dict(tight=0,cut=.012,don=-.012,k=.86,sleeve=1) }
CF['turban']=dict(sides=('Left',),tight=0,cut=.03,don=.016,k=.95,skin=(138,88,60),chr=.07,sleeve=1)
def main(n,dn):
    T=load(n);
    if n=='turban':
        q=json.load(open('turban.out.json')); T.J=np.array(q['J']).reshape(-1,4); T.W=np.array(q['W']).reshape(-1,4); T.I=np.array(q['I']).reshape(-1,3)
    D=load(dn); C=CF.get(n,{}); h=T.h; tc=col(T)
    bl=load(n); bl.img=np.array(Image.fromarray(T.img.astype(np.uint8)).filter(ImageFilter.BoxBlur(7))).astype(float); tb=col(bl); newV=[]; drop=np.zeros(len(T.I),bool); arm_side={}
    F={}; tree=None; newT={}; J=T.J.copy(); W=T.W.copy(); B=T.B.copy()
    skin0=None; patches=[]; bands=np.zeros(len(T.P),bool); kill=np.zeros(len(T.P),bool); cloth=np.zeros(len(T.P),bool)
    armw=wt(T,lambda a:('ForeArm' in a) or ('Hand' in a))
    for S in C.get('sides',('Left','Right')):
        c=dict(C); c.update(C.get(S,{})); cut,don,k=c['cut'],c['don'],c['k']; LOW=c.get('low',.15)
        pT,RT=frame(T,S+'Hand'); pD,RD=frame(D,S+'Hand'); s=h/D.h*k; off=np.array([c.get('dx',0),c.get('dy',0),c.get('dz',0)])*h
        X=lambda P,pT=pT,RT=RT,pD=pD,RD=RD,s=s,off=off:((P-pD)@RD*s+off)@RT.T+pT; XN=lambda N,RD=RD,RT=RT:(N@RD)@RT.T
        # donor part
        wd=wt(D,lambda a:a==S+'ForeArm' or a.startswith(S+'Hand')); Ld=((D.P-pD)@RD)*s/h
        y0=don/1.0; inn=(wd>.5)&(Ld[:,1]>y0-.03)&(np.hypot(Ld[:,0],Ld[:,2])<.12); tri=D.I[(inn[D.I].all(1))&((Ld[D.I,1]>y0).any(1))]
        used=np.unique(tri); mp=-np.ones(len(D.P),int); mp[used]=np.arange(len(used)); L=Ld[used].copy()
        P=X(D.P[used]); N=XN(D.N[used]); patches.append(dict(S=S,tri=mp[tri],P=P,N=N,L=L,uvd=D.UV[used],J=D.J[used],W=D.W[used]))
        # target parts
        Lt=(T.P-pT)@RT/h; dist,_=cKDTree(P).query(T.P); dist/=h
        ws=wt(T,lambda a:a==S+'ForeArm' or a.startswith(S+'Hand'))
        r=np.hypot(Lt[:,0],Lt[:,2]); z=(Lt[:,1]<cut)&(Lt[:,1]>-.10)&(r<.03)&(ws>.6)
        # skin colour of the forearm or of the hand
        sm=(ws>.9)&(Lt[:,1]>cut)&(r<.03); sk=np.median(tc[sm],0) if sm.sum()>10 else np.array([180.,130,100]); sk=np.array(c['skin'],float) if 'skin' in c else sk; F[S]=sk
        chroma=lambda q:q/np.maximum(q.sum(-1,keepdims=True),1); isk=(np.linalg.norm(chroma(tc)-chroma(sk),axis=1)<c.get('chr',.06))&(np.abs(tc.sum(1)-sk.sum())<230)
        near=(Lt[:,1]>cut)&(Lt[:,1]<.15)&(r<.075)
        pF=T.B[T.names.index(S+'ForeArm')][:3,3]; ab=pT-pF; tt=np.clip(((T.P-pF)@ab)/(ab@ab),0,1); ra=np.linalg.norm(T.P-pF-tt[:,None]*ab,axis=1)/h
        R_,G_,B_=tc.T; band=(ra<c.get('arm',.042))&(ws>.02)&(((ra<.028)&(ws>.5))|((ws>.3)&isk)|((R_>165)&(G_>125)&(B_<135))|((tc.min(1)>120)&(r<.034)))&(Lt[:,1]<=cut)&(Lt[:,1]>-LOW);
        R_,G_,B_=tc.T; gold=((R_>165)&(G_>125)&(B_<135))|(tc.min(1)>120); kl=near&(((ws>.3)&isk)|((ws>.03)&isk&(dist<.025))|(bool(c.get('ring'))&gold&(ws>.02)&(r<.05)&(Lt[:,1]<.045)&(Lt[:,1]>-.05))); kill|=kl
        hi=T.names.index(S+'Hand'); fi=T.names.index(S+'ForeArm'); g=np.clip((Lt[:,1]+.02)/.03,0,1)
        for v in np.where(band&(ws<.999)&(Lt[:,1]>-.10))[0]: J[v]=[hi,fi,0,0]; W[v]=[g[v],1-g[v],0,0]
        bands|=band
        arm_side[S]=(Lt,z,ws)
        scrap=(Lt[:,1]>-.09)&(Lt[:,1]<.11)&(r<.1)&~band&~kl&bool(c.get('ring'))&(((R_>175)&(G_>130)&(B_<105)&(R_-B_>90))|(isk&(r<.06)&(ws>.01)&(tc.sum(1)>340))); kill|=scrap; print('scraps',scrap.sum())
        cl=near&~kl&(ws>.001)&((not c.get('sleeve'))|(ws<.7)); cloth|=cl
        cloth|=(Lt[:,1]<=cut)&(Lt[:,1]>-LOW)&(ws>.001)&~band&bool(c.get('tight',1))
        print(n,S,'skin',sk.astype(int),'killed',kl.sum(),'cloth',cl.sum(),'donor',len(used))
        # finger joints of the donor, same place on the new hand
        newT[S]=(X,RT,RD,s)
    # triangles that go: with any point of the old hand, or between arm and cloth
    am=((armw>.5)|bands)&~cloth&~kill; I=T.I; drop=kill[I].any(1)|((cloth[I].any(1))&(am[I].any(1)))
    # cloth follows the body: the weights of the nearest cloth that never belonged to the arm
    body=(armw<.01)&~kill; bi=np.where(body)[0]; q=np.where(cloth)[0]; _,j=cKDTree(T.P[bi]).query(T.P[q],k=4)
    for a,v in enumerate(q):
        acc={}
        for b in bi[j[a]]:
            for x,y in zip(T.J[b],T.W[b]): acc[x]=acc.get(x,0)+y/4
        t=sorted(acc.items(),key=lambda e:-e[1])[:4]; t+= [(0,0)]*(4-len(t)); J[v]=[e[0] for e in t]; W[v]=[e[1] for e in t]
    W/=W.sum(1,keepdims=True)
    P,N,UV=T.P,T.N,T.UV
    # holes: edges that have lost their neighbour (points at one place count as one)
    _,wid=np.unique(np.round(P/h*20000).astype(int),axis=0,return_inverse=True); wid=wid.ravel()
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    def comp(t): w=wid[t]; a=np.r_[w[:,0],w[:,1]]; b=np.r_[w[:,1],w[:,2]]; return connected_components(coo_matrix((np.ones(len(a)),(a,b)),shape=(wid.max()+1,)*2),directed=False)[1][w[:,0]]
    kt=np.where(~drop)[0]; lc=comp(I[kt]); l0=comp(I); cn=np.bincount(lc); c0=np.bincount(l0); small=(cn[lc]<90)&(c0[l0[kt]]>cn[lc]); drop[kt[small]]=True; print('loose pieces',small.sum()); keep=I[~drop]
    def edges(t):
        e={}
        for a in t:
            for x,y in ((a[0],a[1]),(a[1],a[2]),(a[2],a[0])): e.setdefault((wid[x],wid[y]),(x,y))
        return e
    e0=edges(I); e1=edges(keep); op={k2:v for k2,v in e1.items() if (k2[1],k2[0]) not in e1 and (k2[1],k2[0]) in e0}
    isArm=lambda v:am[v]
    nx={}; 
    for (a,b),(x,y) in op.items():
        if isArm(x) or isArm(y): continue
        nx.setdefault(b,[]).append((a,x,y)) # the filling runs the other way round
    fill=[]; addP=[];addN=[];addU=[];addJ=[];addW=[]; base=len(P)
    seen=set(); loops=0; paths=0
    starts=list(nx)
    for st in starts:
        while nx.get(st):
            path=[]; cur=st
            while nx.get(cur): a,x,y=nx[cur].pop(); path.append(y); cur=a; last=x
            if cur!=st: path.append(last); paths+=1
            else: loops+=1
            if len(path)<3: continue
            pp=np.array(path); cu=tc[pp]; md=np.median(cu,0); ref=pp[np.argmin(np.linalg.norm(cu-md,axis=1))]; i0=base+len(addP); ce=P[pp].mean(0)
            if n=='purple': ref=np.argmin(np.linalg.norm(tb-np.array([66,20,42]),axis=1)+np.linalg.norm(tc-np.array([60,14,45]),axis=1)+(armw>0)*99)
            A=P[pp]-ce; nn=np.cross(A,np.roll(A,-1,0)).sum(0); nn/=max(np.linalg.norm(nn),1e-9); nr=N[pp].mean(0); nr/=max(np.linalg.norm(nr),1e-9)
            for v in pp: addP.append(P[v]);addN.append(N[v]);addU.append(UV[ref]);addJ.append(J[v]);addW.append(W[v])
            acc=np.bincount(J[pp].ravel(),W[pp].ravel(),minlength=len(T.names)); t=np.argsort(-acc)[:4]; addP.append(ce);addN.append(nr);addU.append(UV[ref]);addJ.append(t);addW.append(acc[t]/acc[t].sum())
            m=len(pp); fill+=[[i0+q2,i0+(q2+1)%m,i0+m] for q2 in range(m)]
    # and behind the cloth, where the hand had been part of it, a piece of the same cloth lies a little deeper
    from scipy.spatial import Delaunay
    bv=sorted({v for e in op.values() for v in e if not am[v]}); hp=T.B[T.names.index('Hips')][:3,3]
    for S in newT:
        Lt,_,_=arm_side[S]; q=np.array([v for v in bv if -.13<Lt[v,1]<.14 and np.hypot(Lt[v,0],Lt[v,2])<.09],int)
        if len(q)<4: continue
        _,u=np.unique(wid[q],return_index=True); q=q[u]; d=P[q]-hp; rr=np.hypot(d[:,0],d[:,2]); th=np.arctan2(d[:,0],d[:,2]); th=(th-np.median(th)+np.pi)%(2*np.pi)-np.pi; R0=np.median(rr); tr=Delaunay(np.c_[th*R0,d[:,1]]).simplices; md=np.median(tc[q],0); okv=np.linalg.norm(tc[q]-md,axis=1); nb=0
        cl3=c0_[S] if (c0_:=C.get('cloth')) else None; qa=np.where(body)[0]; bu=UV[q[np.argmin(okv)]] if cl3 is None else UV[qa[np.argmin(np.linalg.norm(tb[qa]-np.array(cl3),axis=1)+.3*np.linalg.norm(tc[qa]-np.array(cl3),axis=1))]]; i0=base+len(addP); dr=d.copy(); f=(rr-.009*h)/rr; 
        for a,v in enumerate(q): addP.append([hp[0]+d[a,0]*f[a],P[v,1],hp[2]+d[a,2]*f[a]]);nq=np.array([d[a,0],0,d[a,2]])/rr[a];addN.append(nq);addU.append(bu);addJ.append(J[v]);addW.append(W[v])
        for t in tr:
            A=P[q[t]]; 
            if max(np.linalg.norm(A[0]-A[1]),np.linalg.norm(A[1]-A[2]),np.linalg.norm(A[0]-A[2]))>c.get('gap',.085)*h: continue
            n3=np.cross(A[1]-A[0],A[2]-A[0]); t=t if n3@np.array([d[t[0],0],0,d[t[0],2]])>0 else t[::-1]; fill.append([i0+x for x in t]); nb+=1
        print('backing',S,len(q),nb)
    print('dropped',drop.sum(),'loops',loops,'open paths',paths,'fill',len(fill))
    # free room in the picture
    H0,W0=T.img.shape[:2]; occ=Image.new('L',(W0,H0),0); dr=ImageDraw.Draw(occ)
    for t in keep: dr.polygon([tuple(UV[v]*[W0,H0]) for v in t],fill=255,outline=255)
    oc=np.array(occ.filter(ImageFilter.MaxFilter(5)))>0; out=Image.fromarray(T.img.astype(np.uint8)); ps=C.get('px',900) # pixels for one body height
    fo=oc.copy(); dimg=D.img; dsk=None; V={'P':[],'N':[],'U':[],'J':[],'W':[]}; tris=[]; cnt=base+len(addP)
    nrm=Image.open(n+'-n.png').convert('RGB')
    def place(w,hh):
        sat=np.pad(fo.cumsum(0).cumsum(1),((1,0),(1,0))); f=(sat[hh:,w:]-sat[:-hh,w:]-sat[hh:,:-w]+sat[:-hh,:-w])==0; yx=np.argwhere(f); return None if not len(yx) else yx[0]
    if not C.get('skin'): m2=np.mean(list(F.values()),0); F={q:m2 for q in F}
    for p in patches:
        L=p['L']; L=L.copy(); front=None; Nl=(p['N']@newT[p['S']][1]); side=(np.array([Nl[t].mean(0)[2] for t in p['tri']])>0).astype(int) # palm and back, each laid flat
        dc=dimg[np.clip((p['uvd'][:,1]*dimg.shape[0]).astype(int),0,1023),np.clip((p['uvd'][:,0]*dimg.shape[1]).astype(int),0,1023)]; gain=F[p['S']]/np.median(dc,0); print('gain',np.round(gain,2))
        for sd in (0,1):
            tr=p['tri'][side==sd]; us=np.unique(tr); q=L[us][:,[0,1]]; lo=q.min(0); sz=(q.max(0)-lo)
            z=ps
            while True:
                w,hh=int(sz[0]*z)+8,int(sz[1]*z)+8; at=place(w,hh); rot=False
                if at is None: at=place(hh,w); rot=at is not None
                if at is not None: break
                z*=.92
            if rot: w,hh=hh,w
            fo[at[0]:at[0]+hh,at[1]:at[1]+w]=True
            uvp=((q-lo)*z+4); uvp=uvp[:,::-1] if rot else uvp; px=uvp+np.array([at[1],at[0]])
            # paint: every pixel takes the donor's colour
            buf=np.zeros((hh,w,3)); msk=np.zeros((hh,w),bool); zb=np.full((hh,w),-1e9); loc={v:i for i,v in enumerate(us)}
            for t in tr:
                a=uvp[[loc[v] for v in t]]; mn=np.floor(a.min(0)).astype(int)-1; mx=np.ceil(a.max(0)).astype(int)+1; gx,gy=np.meshgrid(np.arange(max(mn[0],0),min(mx[0],w)),np.arange(max(mn[1],0),min(mx[1],hh)))
                det=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1]); 
                if abs(det)<1e-6: continue
                cx,cy=gx+.5,gy+.5; l0=((a[1,1]-a[2,1])*(cx-a[2,0])+(a[2,0]-a[1,0])*(cy-a[2,1]))/det; l1=((a[2,1]-a[0,1])*(cx-a[2,0])+(a[0,0]-a[2,0])*(cy-a[2,1]))/det; l2=1-l0-l1; ok=(l0>-.05)&(l1>-.05)&(l2>-.05)
                if not ok.any(): continue
                zz=(l0*L[t[0],2]+l1*L[t[1],2]+l2*L[t[2],2])*(1 if sd else -1); gyk,gxk=gy[ok],gx[ok]; zk=zz[ok]; b=zk>zb[gyk,gxk]; u=l0[ok][:,None]*p['uvd'][t[0]]+l1[ok][:,None]*p['uvd'][t[1]]+l2[ok][:,None]*p['uvd'][t[2]]
                co=dimg[np.clip((u[:,1]*dimg.shape[0]).astype(int),0,1023),np.clip((u[:,0]*dimg.shape[1]).astype(int),0,1023)]; gyk,gxk,co,zk=gyk[b],gxk[b],co[b],zk[b]; buf[gyk,gxk]=co; zb[gyk,gxk]=zk; msk[gyk,gxk]=True
            from scipy.ndimage import distance_transform_edt as edt
            ii=edt(~msk,return_indices=True)[1]; buf=buf[ii[0],ii[1]]; med=np.median(buf[msk],0); buf=np.clip(med+(buf-med)*.5,0,255)*gain
            out.paste(Image.fromarray(np.clip(buf,0,255).astype(np.uint8)),(int(at[1]),int(at[0]))); nrm.paste((128,128,255),(int(at[1]),int(at[0]),int(at[1]+w),int(at[0]+hh)))
            i0=cnt+len(V['P']); names=T.names
            def jn(j):
                a=D.names[j]
                if a in names: return names.index(a)
                f=a[-1]; b=p['S']+'HandMiddle'+f
                if 'Thumb' not in a and 'Hand' in a and b in names: return names.index(b)
                return names.index(p['S']+'Hand') if 'Hand' in a else names.index(p['S']+'ForeArm')
            for v,c2 in zip(us,px):
                acc={}
                for x,y in zip(p['J'][v],p['W'][v]):
                    if y>0: q3=jn(x); acc[q3]=acc.get(q3,0)+y
                t4=sorted(acc.items(),key=lambda e:-e[1])[:4]; t4+=[(0,0)]*(4-len(t4)); V['P'].append(p['P'][v]);V['N'].append(p['N'][v]);V['U'].append(c2/[W0,H0]);V['J'].append([e[0] for e in t4]);V['W'].append([e[1] for e in t4])
            tris+=[[i0+loc[v] for v in t] for t in tr]; print('  patch',p['S'],sd,'px/body',int(z),'at',at,w,hh)
    for p in patches: # new bangles over the joint
        rg=C.get('ring')
        if not rg: continue
        X=newT[p['S']][0]; S=p['S']; pT,RT=frame(T,S+'Hand'); hi=T.names.index(S+'Hand'); fi=T.names.index(S+'ForeArm'); L=p['L']
        cu=(tc.min(1)<130)&(tc[:,0]>195)&(tc[:,1]>150)&(tc[:,2]<110); yl=T.UV[np.where(cu)[0][np.argmin(np.abs(tc[cu]-np.median(tc[cu],0)).sum(1))]] if cu.any() else None
        cw=(tc.min(1)>165)&(tc.max(1)-tc.min(1)<32); wh=T.UV[np.where(cw)[0][np.argmin(np.abs(tc[cw]-np.median(tc[cw],0)).sum(1))]] if cw.any() else yl
        for y,tr,co in rg:
            m=np.abs(L[:,1]-y)<.014; x0,x1=np.percentile(L[m,0],[1,99]); z0,z1=np.percentile(L[m,2],[1,99]); cx,cz,a,b=(x0+x1)/2,(z0+z1)/2,(x1-x0)/2+tr*.75,(z1-z0)/2+tr*.75; i0=cnt+len(V['P']); nu,nv=18,6
            for i in range(nu):
                for j in range(nv):
                    u,w=2*np.pi*i/nu,2*np.pi*j/nv; d3=np.array([np.cos(u)*np.cos(w),np.sin(w),np.sin(u)*np.cos(w)]); q=np.array([cx+a*np.cos(u),y,cz+b*np.sin(u)])+d3*tr*np.array([1,1.25,1])
                    V['P'].append(pT+RT@(q*h));V['N'].append(RT@d3);V['U'].append(yl if co=='y' else wh);V['J'].append([hi,fi,0,0]);V['W'].append([.5,.5,0,0])
            for i in range(nu):
                for j in range(nv): A,B_,C_,D_=[i0+((i+x)%nu)*nv+(j+y2)%nv for x,y2 in ((0,0),(1,0),(1,1),(0,1))]; tris+=[[A,C_,B_],[A,D_,C_]]
    nj={}
    for S,(X,RT,RD,s) in newT.items():
        sc=np.linalg.norm(B[T.names.index(S+'Hand')][:3,:3],axis=0).mean()
        for i,a in enumerate(T.names):
            if a.startswith(S+'Hand') and a!=S+'Hand' and a in D.names: M=D.B[D.names.index(a)]; R=M[:3,:3]/np.linalg.norm(M[:3,:3],axis=0); B[i]=np.eye(4); B[i][:3,:3]=RT@(RD.T@R)*sc; B[i][:3,3]=X(M[None,:3,3])[0]; nj[i]=1
        for i in sorted(nj): 
            if T.names[i].startswith(S): nj[i]=(np.linalg.inv(B[T.par[i]])@B[i]).tolist()
    cat=lambda a,*b:np.concatenate([a]+[np.array(x,float).reshape(-1,a.shape[1]) for x in b]); P2,N2,U2,J2,W2=cat(P,addP,V['P']),cat(N,addN,V['N']),cat(UV,addU,V['U']),cat(J,addJ,V['J']).astype(int),cat(W,addW,V['W'])
    I2=np.concatenate([keep]+[np.array(x,int).reshape(-1,3) for x in (fill,tris)]); us=np.unique(I2); mp=np.zeros(len(P2),int); mp[us]=np.arange(len(us))
    json.dump(dict(P=P2[us].ravel().tolist(),N=(N2[us]/np.maximum(np.linalg.norm(N2[us],axis=1,keepdims=True),1e-9)).ravel().tolist(),U=((U2[us]-T.uo)/T.us).ravel().tolist(),J=J2[us].ravel().tolist(),W=W2[us].ravel().tolist(),I=mp[I2].ravel().tolist(),ib=[np.linalg.inv(b).T.ravel().tolist() for b in B],nj=nj),open(n+'.out.json','w')); out.save(n+'.out.png'); nrm.save(n+'.out-n.png'); print('points',len(us),'triangles',len(I2))
main(*sys.argv[1:3])
