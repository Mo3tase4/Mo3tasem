# يحتاج ملفات صوت منظّفة بـ MossFormer2_SE_48K (pip install clearvoice): dn/a_mf.wav, dn/b_mf.wav, dn/c_mf.wav
import numpy as np,wave
SR=48000; N=lambda f:f*1600
def cut(k,a,n,g,fo=.03):
    x=np.frombuffer(wave.open(f'dn/{k}_mf.wav').readframes(10**9),np.int16).astype(np.float32)/32768
    s=round(a*SR); y=x[s:s+N(n)].copy(); y=np.pad(y,(0,N(n)-len(y)))
    k=int(.02*SR); y[:k]*=np.linspace(0,1,k); k=int(fo*SR); y[-k:]*=np.linspace(1,0,k)
    return y*10**(g/20)
v=np.concatenate([cut('a',.2667,361,8.6),cut('b',.5,152,7.8),cut('c',1.4333,109,8.8)])
T=706; m=np.zeros(N(T)); m[:len(v)]=v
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
add(pop(),.12,.08); add(pop(620),9.25,.10); add(impact(),12.1,.38); add(ding(),12.15,.11)
add(pop(420),14.33,.10); add(pop(600),19.35,.10); add(ding(),20.95,.11)
m=np.clip(m,-1,1); w=wave.open('mix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m*32767).astype(np.int16).tobytes())
print(abs(m).max())
