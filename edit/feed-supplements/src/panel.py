# لوحات المنتج: الصورة الأصلية + دوران أسطواني خفيف + ضوء متحرك. الملصق ما بيتغير.
import cv2,numpy as np,subprocess,sys
cv2.setNumThreads(1)
S='/tmp/claude-0/s/566056665400/scratchpad/feed/'; K=1.449
# cx,cy ,R top/bottom (وحدات), انحناء k أعلى/أسفل, y أعلى/أسفل, تعديل ألوان
G={'grow':dict(cx=458,rt=545,rb=432,kt=-25,kb=190,yt=170,yb=1328,gain=1.14,xl=0),
   'lacto':dict(cx=405,rt=560,rb=455,kt=-20,kb=165,yt=355,yb=1380,gain=1.06,xl=0)}
def load(n):
    a=cv2.imread(S+f'p/{n}.png',-1).astype(np.float32); g=G[n]['gain']
    c=a[...,:3]/255; c=1-(1-np.clip(c,0,1))**g if g>1 else c      # تفتيح بسيط
    c=np.clip((c-.5)*1.06+.5,0,1); al=a[...,3:]/255
    return np.dstack([c*al,al]).astype(np.float32)
def back(w,h,still,seed=0):
    b=cv2.imread(still); b=cv2.resize(b,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    b=cv2.GaussianBlur(b,(0,0),w/16); y,x=np.mgrid[0:h,0:w].astype(np.float32)
    g=np.array([48,74,8],np.float32)/255                                                  # أخضر أليف BGR
    b=b*.42+g*.75; d=np.hypot((x/w-.5)/.62,(y/h-.42)/.62); b*=np.clip(1.25-.75*d,.18,1.3)[...,None]
    fl=np.clip((y/h-.80)/.05,0,1)[...,None]; b=b*(1-.35*fl); return b
def frame(img,n,bg,t,u,w,h,z,phi,cy,sweep):
    # u=وحدات عرض ظاهرة، cy=مركز عمودي بالوحدات
    g=G[n]; s=w/u*z; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    x0=g['x0'] if 'x0' in g else 500
    ux=(X-w/2)/s+x0; uy=(Y-h/2)/s+cy
    f=np.clip((uy-g['yt'])/(g['yb']-g['yt']),0,1); R=g['rt']+(g['rb']-g['rt'])*f; k=g['kt']+(g['kb']-g['kt'])*f
    q=np.clip((ux-g['cx'])/R,-1,1); th=np.arcsin(q); th2=np.clip(th+phi,-1.57,1.57)
    inside=(np.abs(q)<1); sx=np.where(inside,g['cx']+R*np.sin(th2),ux); fade=np.cos(th)
    sy=np.where(inside,uy+k*(np.cos(th2)-np.cos(th)),uy)
    # القناع ثابت (حدود السطل ما بتتحرك)، والمحتوى بيلف
    c=cv2.remap(img,(sx*K).astype(np.float32),(sy*K).astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    m=cv2.remap(img[...,3],(ux*K).astype(np.float32),(uy*K).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    col=np.clip(c[...,:3]/np.maximum(c[...,3:],.02),0,1); 
    raw=cv2.remap(img,(ux*K).astype(np.float32),(uy*K).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    w_=np.clip((c[...,3]-.6)/.35,0,1)[...,None]; col=col*w_+np.clip(raw[...,:3]/np.maximum(raw[...,3:],.02),0,1)*(1-w_)
    col=col+.05*np.clip(col-cv2.GaussianBlur(col,(0,0),2.2),-.3,.3)*12*.5
    p=(X+.35*Y)/w-sweep; col=col+(.16*np.exp(-(p/.10)**2))[...,None]*(.3+.7*col)
    # ظل على الأرضية
    by=(g['yb']-cy)*s+h/2; bx=(g['cx']-x0)*s+w/2
    sh=np.exp(-(((X-bx)/(g['rb']*s*1.08))**2)**2-((Y-by+10)/(70*s/1.5))**2)[...,None]
    o=bg*(1-.75*sh); m=np.clip(m,0,1)[...,None]
    return np.clip(o*(1-m)+col*m,0,1)
def pipe(o,w,h): return subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','25','-i','-','-c:v','libx264','-threads','2','-crf','12','-preset','veryfast','-g','10','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
e=lambda t:t*t*(3-2*t)
job=sys.argv[1]; test='-t' in sys.argv; rng=np.random.default_rng(1)
G['lacto']['x0']=497; G['grow']['x0']=500
def run(o,w,h,N,fn):
    if test:
        for i in (0,N//2,N-1): cv2.imwrite(S+f'p/t_{o}_{i}.jpg',cv2.resize((fn(i)*255).astype(np.uint8),None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA))
        return
    p=pipe(S+f'v/{o}.mp4',w,h)
    for i in range(N): p.stdin.write(((fn(i)+rng.normal(0,.004,(h,w,1)))*255).clip(0,255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait(); print(o,'ok')
D=np.pi/180
if job in('grow','lacto'):
    im=load(job); w,h=1500,2160; bg=back(w,h,S+f'p/still_{job}.jpg'); N=120; cy=(G[job]['yt']+G[job]['yb'])/2
    r=(-7,0) if job=='grow' else (-.5,-7)
    run('hero_'+job,w,h,N,lambda i:frame(im,job,bg,0,985,w,h,1.02+.05*i/N,(r[0]+(r[1]-r[0])*e(i/N))*D,cy+8,-.4+2.2*i/N))
if job=='duo':
    a=load('lacto'); b=load('grow'); w,h=1160,1500; N=182
    bl=back(2*w,h,S+'p/still_grow.jpg'); 
    fn=lambda i:np.hstack([frame(a,'lacto',bl[:,:w],0,985,w,h,1.02+.03*i/N,(-6+5.5*e(i/N))*D,890,-.5+2.0*i/N),
                           frame(b,'grow',bl[:,w:],0,985,w,h,1.02+.03*i/N,(-.5-5.5*e(i/N))*D,753,-1.4+2.0*i/N)])
    run('duo',2*w,h,N,fn)
