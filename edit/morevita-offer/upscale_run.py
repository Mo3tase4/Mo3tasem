import sys,subprocess,time,torch,numpy as np,torch.nn.functional as F
sys.path.insert(0,'sr')
from net import load
torch.set_num_threads(4); n=load(.5); rng=np.random.default_rng(3)
W,H=1440,2560
U='/root/.claude/uploads/04610c94-4529-5dff-9c27-7e2d4e15f361/ae3941e4-186138.mp4'
CUT='/home/user/Mo3tasem/reels/public/morevita/cut.mp4'
JOBS=[('sr_cut.mp4',CUT,'crop=618:1098:462:452',618,1098,96,set(),'null'),
 ('sr_a.mp4',U,'fps=30,trim=0.2667:12.3,setpts=PTS-STARTPTS',720,1280,361,set(range(238,324)),'eq=contrast=1.06:brightness=0.02:saturation=1.08,colorbalance=rm=.02:bm=-.02')]
for out,src,vf,w,h,N,skip,post in JOBS:
    r=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-vf',vf,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-vf',post,'-c:v','libx264','-crf','12','-preset','fast','-g','15','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    t=time.time()
    for i in range(N):
        b=r.stdout.read(w*h*3)
        if len(b)<w*h*3: print('short',i); break
        x=torch.from_numpy(np.frombuffer(b,np.uint8).reshape(h,w,3).copy()).permute(2,0,1)[None].float()/255
        base=F.interpolate(x,(H,W),mode='bicubic',antialias=True)
        if i not in skip:
            with torch.inference_mode(),torch.autocast('cpu',torch.bfloat16): y=n(x.to(memory_format=torch.channels_last))
            y=F.interpolate(y.float(),(H,W),mode='bicubic',antialias=True)*.8+base*.2
        else: y=base
        g=F.interpolate(torch.from_numpy(rng.normal(0,.012,(1,1,H*2//3,W*2//3)).astype(np.float32)),(H,W),mode='bilinear')
        p.stdin.write(((y+g)[0].clamp(0,1)*255).round().byte().permute(1,2,0).numpy().tobytes())
        if i%20==0: print(out,i,round(time.time()-t),flush=True)
    p.stdin.close(); p.wait(); r.stdout.close()
print('DONE')
