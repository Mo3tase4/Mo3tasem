# قص السطلين من الصور الأصلية (بدون أي تعديل على الملصق)
import cv2,numpy as np
def smooth(t,px,py):
    v=np.interp(t,px,py); k=min(161,len(t)//4*2+1); q=np.pad(v,k//2,mode='reflect',reflect_type='odd'); g=np.hanning(k+2)[1:-1]; return np.convolve(q,g/g.sum(),'valid')
P=lambda px,py,extrapolate=True:(lambda t:np.where(t<px[0],py[0]+(t-px[0])*(py[1]-py[0])/(px[1]-px[0]),np.where(t>px[-1],py[-1]+(t-px[-1])*(py[-1]-py[-2])/(px[-1]-px[-2]),smooth(t,px,py))))
U='/root/.claude/uploads/04610c94-4529-5dff-9c27-7e2d4e15f361/'; K=1.449
def curve(pts,n): p=np.array(pts,float)*K; f=P(p[:,0],p[:,1],extrapolate=True); return f(np.arange(n))
def side(pts,n): p=np.array(pts,float)*K; f=P(p[:,1],p[:,0],extrapolate=True); return f(np.arange(n))  # x(y)
def soft(d,s): return np.clip(d/s+.5,0,1)
def cut(f,top,bot,left,right,out,s):
    im=cv2.imread(U+f); H,W=im.shape[:2]; y,x=np.mgrid[0:H,0:W].astype(np.float32)
    m=soft(y-curve(top,W)[None],s)*soft(curve(bot,W)[None]-y,s)
    if left: m*=soft(x-side(left,H)[:,None],s)
    if right: m*=soft(side(right,H)[:,None]-x,s)
    cv2.imwrite(out,np.dstack([im,(m*255).astype(np.uint8)])); 
    bg=np.full_like(im,(90,150,40)); v=(im*m[...,None]+bg*(1-m[...,None])).astype(np.uint8); return cv2.resize(v,(1000,int(H/K)))
a=cut('cdbf642c-image.jpg',
  [(0,187),(100,172),(200,168),(300,171),(400,178),(550,187),(700,200),(850,215),(1000,236)],
  [(18,1140),(30,1172),(60,1210),(120,1250),(200,1283),(300,1308),(400,1322),(500,1328),(600,1322),(700,1300),(780,1268),(840,1225),(870,1190),(890,1150),(905,1090)],
  [(-60,400),(-20,800),(8,1000),(18,1100),(22,1160),(30,1190),(40,1400)],
  [(1100,400),(1003,600),(983,700),(957,850),(928,985),(903,1080),(893,1140),(885,1170),(860,1400)],'/tmp/claude-0/s/566056665400/scratchpad/feed/p/grow.png',2.5)
b=cut('01d5f3e6-image.jpg',
  [(0,362),(100,358),(300,355),(500,356),(700,362),(800,368),(900,382),(940,392),(958,402),(975,440)],
  [(0,1262),(60,1296),(130,1325),(200,1347),(300,1370),(400,1380),(500,1377),(600,1358),(700,1320),(760,1286),(800,1256),(830,1225),(850,1185)],
  None,
  [(958,390),(960,425),(972,440),(973,456),(966,460),(966,545),(960,555),(925,560),(918,680),(903,800),(888,900),(870,1010),(858,1100),(848,1180),(835,1235),(820,1300)],'/tmp/claude-0/s/566056665400/scratchpad/feed/p/lacto.png',4)
cv2.imwrite('/tmp/claude-0/s/566056665400/scratchpad/feed/cutview.jpg',np.hstack([a[100:1500],b[100:1500]]))
