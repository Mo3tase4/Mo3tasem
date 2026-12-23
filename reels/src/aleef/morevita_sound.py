import subprocess,numpy as np,wave
U='/root/.claude/uploads/04610c94-4529-5dff-9c27-7e2d4e15f361/'
SR=48000; N=lambda f:f*1600
def cut(f,a,n,g,fo=.03):
    r=subprocess.run(['ffmpeg','-v','error','-i',U+f,'-af','highpass=f=85,afftdn=nr=8:nf=-42','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(r,np.float32); s=round(a*SR); y=x[s:s+N(n)].copy(); y=np.pad(y,(0,N(n)-len(y)))
    k=int(.02*SR); y[:k]*=np.linspace(0,1,k); k=int(fo*SR); y[-k:]*=np.linspace(1,0,k)
    return y*10**(g/20)
v=np.concatenate([cut('ae3941e4-186138.mp4',.2667,479,8.4,.035),cut('b1ad6924-186139.mp4',.5,152,7.6),cut('e03dc5bb-186141.mp4',1.4333,109,8.6)])
T=824; m=np.zeros(N(T)); m[:len(v)]=v
rng=np.random.default_rng(1)
def add(y,t,g): s=round(t*SR); e=min(s+len(y),len(m)); m[s:e]+=y[:e-s]*g
t=lambda d:np.arange(int(d*SR))/SR
def whoosh(d=.45):
    x=rng.normal(size=int(d*SR)); X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=np.exp(-((np.log2(np.maximum(f,1)/1400))/1.1)**2); x=np.fft.irfft(X,len(x)); x/=abs(x).max(); return x*np.sin(np.pi*np.linspace(0,1,len(x)))**2
def pop(f0=520): a=t(.14); return np.sin(2*np.pi*(f0*a+900*a*a))*np.exp(-a*32)
def impact(): a=t(.7); return np.sin(2*np.pi*(48*a+18*(1-np.exp(-a*18))/3))*np.exp(-a*6.5)+.35*rng.normal(size=len(a))*np.exp(-a*55)
def ding():
    a=t(1.3); return sum(np.sin(2*np.pi*f*a)*np.exp(-a*d)*g for f,d,g in((1318.5,4,.6),(1976,5,.35),(2637,7,.2)))
def scratch(): a=t(.22); x=rng.normal(size=len(a)); x=np.diff(x,prepend=0); return x/abs(x).max()*np.sin(np.pi*a/.22)
add(pop(),.12,.10); add(whoosh(),7.55,.10); add(pop(620),9.25,.12); add(whoosh(),10.75,.08)
add(scratch(),13.2,.13); add(whoosh(.4),14.02,.16); add(impact(),14.4,.42); add(ding(),14.45,.13)
add(pop(),16.05,.12); add(scratch(),18.1,.09); add(whoosh(),20.85,.09); add(pop(600),23.3,.12)
add(whoosh(.5),24.5,.12); add(ding(),24.95,.12)
m=np.clip(m,-1,1); w=wave.open('mix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m*32767).astype(np.int16).tobytes())
print(abs(m).max())
