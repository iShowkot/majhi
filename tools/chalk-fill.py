# python3 tools/chalk-fill.py, from the repo folder: a tile of the মাঝি lettering's own chalk (loading screen), made to repeat without a seam
import numpy as np;from PIL import Image
S=640;Y,X=np.mgrid[0:S,0:S]
f=np.fft.fftfreq(S)*S;fy,fx=np.meshgrid(f,f,indexing='ij')
def filt(seed,H):
    n=np.fft.ifft2(np.fft.fft2(np.random.default_rng(seed).standard_normal((S,S)))*H).real;return (n-n.mean())/n.std()
def noise(s,seed): return filt(seed,np.exp(-2*(np.pi*s/S)**2*(fx**2+fy**2)))
t=np.deg2rad(33);u=fx*np.cos(t)-fy*np.sin(t);v=fx*np.sin(t)+fy*np.cos(t)
st=filt(5,np.exp(-2*(np.pi/S)**2*((34*u)**2+(1.5*v)**2)))
g=noise(1.6,12)-noise(14,12)*.1;g/=g.std()
p=1.25+.17*st+.2*g+.17*noise(.8,3)-.02
a=np.clip((p-.6)/.26,0,1);tone=(.93+.045*st+.035*noise(.9,7))[...,None]*np.array((1,.955,.87))
im=(np.dstack([np.clip(tone,0,1),a])*255).astype('uint8');im=Image.fromarray(im).resize((512,512),Image.LANCZOS)
im.save('brand/chalk-fill.webp',quality=60,alpha_quality=70)
