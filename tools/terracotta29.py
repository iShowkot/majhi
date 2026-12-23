# terracotta tiles for the temple: height fields drawn by code, then colour and normal maps. 4 tiles: lotus, rosette in a diamond, creeper, geometric net
import numpy as np
from PIL import Image,ImageFilter
N=512;y,x=np.mgrid[0:N,0:N];u=(x+.5)/N*2-1;v=1-(y+.5)/N*2;r=np.hypot(u,v);a=np.arctan2(v,u)
st=lambda p,q,t:(lambda k:k*k*(3-2*k))(np.clip((t-p)/(q-p),0,1))
def petals(n,r0,r1,w,ph=0):
    k=np.pi/n;d=np.abs((a-ph+k)%(2*k)-k)/k; t=np.clip((r-r0)/(r1-r0),0,1); width=w*np.sin(np.pi*np.clip(t*.92+.08,0,1))**.7
    m=st(0,.16,width-d)*((r>r0)&(r<r1)); return m*(.55+.45*(1-(d/np.maximum(width,.05)).clip(0,1)**2))*(.75+.25*np.cos(d*np.pi*3)), m
def frame(h,w=.1):
    e=1-np.maximum(abs(u),abs(v)); f=st(0,.03,e)*(1-st(w-.03,w,e)); return np.maximum(h*st(w,w+.03,e),f*.8)
def lotus():
    h=np.zeros((N,N))
    for n,r0,r1,w,ph,k in[(16,.42,.86,.95,0,.55),(12,.26,.66,.9,.26,.8),(8,.1,.44,.9,0,1)]:
        p,m=petals(n,r0,r1,w,ph); h=np.where(m>.3,np.maximum(h*.55,p*k),h)
    return frame(np.maximum(h,(1-st(.1,.15,r))*(1+.1*np.cos(a*8))))
def diamond():
    d=abs(u)+abs(v); h=.7*(st(.86,.9,d)*(1-st(.98,1.02,d))); p,m=petals(8,.1,.6,.85); h=np.maximum(h,p*.95); h=np.maximum(h,(1-st(.1,.14,r)))
    for sx in(-1,1):
        for sy in(-1,1):
            R=np.hypot(u-sx*.72,v-sy*.72); A=np.arctan2(v-sy*.72,u-sx*.72); h=np.maximum(h,(1-st(.14,.2,R*(1+.25*np.cos(A*5))))*.8)
    return frame(h)
def creeper():
    # tiles left to right: one full wave of a stem, a leaf in every bend, a flower in each hollow
    yy=.34*np.sin(np.pi*u); dd=abs(v-yy)/np.sqrt(1+(.34*np.pi*np.cos(np.pi*u))**2); h=1-st(.035,.075,dd); h*=.85
    for cx,cy,s in[(.5,-.34,1),(-.5,.34,1)]:
        U=((u-cx+1)%2)-1; R=np.hypot(U,v-cy); A=np.arctan2(v-cy,U); h=np.maximum(h,(1-st(.24,.3,R*(1+.22*np.cos(A*6))))*(.55+.45*np.cos(A*6)**2)); h=np.maximum(h,1-st(.05,.09,R))
    for k in range(8):
        cx=-1+k*.25+.12; cy=.34*np.sin(np.pi*cx); sd=1 if k%2 else -1; ang=np.arctan(.34*np.pi*np.cos(np.pi*cx))+sd*1.0
        U=((u-cx+1)%2)-1; V=v-cy; p=U*np.cos(ang)+V*np.sin(ang); q=-U*np.sin(ang)+V*np.cos(ang); t=p/.3; w=.085*np.sin(np.pi*np.clip(t,0,1))**.8; m=st(0,.03,w-abs(q))*(t>0)*(t<1); h=np.maximum(h,m*(.5+.4*(1-abs(q)/np.maximum(w,.01)).clip(0,1)))
    e=1-abs(v); return np.maximum(h*st(.1,.13,e),st(0,.03,e)*(1-st(.07,.1,e))*.8)
def net():
    k=2; U=(u*k+100)%1*2-1; V=(v*k+100)%1*2-1; d=abs(U)+abs(V); h=.8*np.exp(-((d-1)/.12)**2); R=np.hypot(U,V); A=np.arctan2(V,U); h=np.maximum(h,(1-st(.4,.5,R*(1+.2*np.cos(A*4))))*(.6+.4*(1-R).clip(0,1))); return frame(h,.06)
def blur(h,s):
    k=np.exp(-.5*(np.arange(-int(3*s),int(3*s)+1)/s)**2); k/=k.sum(); p=len(k)//2; g=np.pad(h,p,'edge'); g=np.apply_along_axis(np.convolve,0,g,k,'valid'); return np.apply_along_axis(np.convolve,1,g,k,'valid')
rng=np.random.default_rng(5)
def noise(s):
    n=sum(np.array(Image.fromarray(rng.random((g,g)).astype(np.float32)).resize((N,N),3))*w for g,w in s); return n/sum(w for _,w in s)
H=[];C=[]
for i,f in enumerate([lotus,diamond,creeper,net]):
    h=f(); wear=noise([(6,3),(14,2),(60,1)]); h=h*(.62+.55*wear); chip=st(.62,.7,noise([(9,3),(30,2)])); h=h*(1-chip*.85)+chip*.12
    h=blur(h,1.6)+noise([(120,1),(250,1)])*.035; H.append(h)
    base=np.array([.57,.29,.18])[None,None]*(.72+.5*noise([(5,2),(20,1),(200,.7)]))[...,None]; low=blur(h,9); cav=np.clip(1+(h-low)*1.7,.32,1.35)[...,None]; c=base*cav
    mold=st(.54,.7,noise([(4,2),(12,2),(50,1)]))[...,None]; c=c*(1-mold*.5)+np.array([.15,.16,.1])*mold*.45; C.append(np.clip(c,0,1))
def nor(h,k=9): gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,1,0)-np.roll(h,-1,0); n=np.dstack([-gx*k,-gy*k,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return n*.5+.5
g=lambda L:np.vstack([np.hstack(L[:2]),np.hstack(L[2:])])
Image.fromarray((g(C)*255).astype(np.uint8)).save('terra.jpg',quality=84); Image.fromarray((g([nor(h) for h in H])*255).astype(np.uint8)).save('terraN.jpg',quality=86)
b=np.asarray(Image.open('castle_brick_02_red.jpg').convert('RGB')).astype(float)/255; l=b.mean(2,keepdims=True); b=(l+(b-l)*.86)*np.array([.93,.88,.86]); Image.fromarray((np.clip(b,0,1)*255).astype(np.uint8)).save('brick.jpg',quality=80); Image.open('cn.jpg').convert('RGB').save('brickN.jpg',quality=82)
