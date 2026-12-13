import numpy as np
from PIL import Image
S=256
def aniso(seed,along,across,ang=62):
    r=np.random.default_rng(seed);n=r.standard_normal((S,S))
    fy=np.fft.fftfreq(S)[:,None];fx=np.fft.fftfreq(S)[None,:]
    a=np.radians(ang);u=fx*np.cos(a)+fy*np.sin(a);v=-fx*np.sin(a)+fy*np.cos(a)   # u along the stroke
    k=np.exp(-2*(np.pi**2)*((u*along)**2+(v*across)**2))
    o=np.real(np.fft.ifft2(np.fft.fft2(n)*k));o-=o.mean();return o/o.std()
def warp(f,seed,amp=5,scale=40):
    wx=aniso(seed,scale,scale,0)*amp;wy=aniso(seed+1,scale,scale,0)*amp
    yy,xx=np.mgrid[0:S,0:S];x=(xx+wx)%S;y=(yy+wy)%S
    x0=np.floor(x).astype(int);y0=np.floor(y).astype(int);x1=(x0+1)%S;y1=(y0+1)%S;fx=x-x0;fy=y-y0
    return f[y0,x0]*(1-fx)*(1-fy)+f[y0,x1]*fx*(1-fy)+f[y1,x0]*(1-fx)*fy+f[y1,x1]*fx*fy
def sm(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
# stroke field: broad wavy streaks + finer streaks, lightly warped so they ripple
C=0.35*warp(aniso(1,5,.9),11,amp=3.2,scale=26)+0.4*warp(aniso(2,2.8,.55),13,amp=2.4,scale=20)+0.25*warp(aniso(5,1.6,.4),17,amp=1.8,scale=16)
C=(C-C.mean())/C.std()
patch=aniso(3,30,30,0)            # slow pressure variation: heavy/light areas
pits=aniso(4,.55,.55,0)             # paper tooth: tiny pits where pigment misses
pits=sm(pits,1.25,2.0)
def save(name,rgb,alpha):
    im=np.zeros((S,S,4),np.uint8);im[...,0],im[...,1],im[...,2]=rgb;im[...,3]=np.clip(alpha*255,0,255).astype(np.uint8)
    Image.fromarray(im,'RGBA').save(f'tex/crayon-{name}.png',optimize=True)
press=0.75+0.25*np.tanh(patch)
# light: paper showing through (soft streak highlights + white pits)
light=(0.36*sm(C,0.1,1.5)+0.45*pits*(0.6+0.4*sm(C,-1,1)))*press
# dark: pigment piling in streak valleys (soft, multiplied)
dark=0.40*sm(-C,0.1,1.5)*press
fine=(0.16*sm(C,0.0,1.8)+0.28*pits)
save('light',(255,255,255),light*0.9)
save('dark',(150,150,150),dark)   # neutral grey: multiplied, it deepens the component's OWN hue instead of tinting it brown
save('fine',(255,255,255),fine)
print([float((x).mean()) for x in (light,dark,fine)])

# hatch: pencil shading band for the bottom edge of a component (192x56, tileable in x, fades upward)
import random,math
from PIL import ImageDraw
W,H,ss=192,56,4
im=Image.new('RGBA',(W*ss,H*ss),(0,0,0,0));random.seed(7)
for _ in range(210):
    x=random.uniform(0,W*ss);yb=H*ss*(1-random.random()**2.2)          # density grows toward the bottom
    L=random.uniform(9,17)*ss;a=math.radians(random.gauss(62,5));dx=math.cos(a)*L;dy=math.sin(a)*L
    al=int(255*random.uniform(.2,.5)*(0.35+0.65*yb/(H*ss)));w=max(1,round(random.uniform(.8,1.2)*ss))
    layer=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(layer)
    for ox in(-W*ss,0,W*ss): d.line([(x+ox,yb),(x+ox+dx,yb+dy)],fill=(150,150,150,al),width=w)
    im=Image.alpha_composite(im,layer)
im.resize((W,H),Image.LANCZOS).save('tex/crayon-hatch.png',optimize=True)
