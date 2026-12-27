# موسيقى أصلية لإعلان المكملات (40 ثانية، 120 BPM). ما عليها حقوق لحد.
# python3 feed_music.py out_dir  ->  out_dir/music.wav
import sys, wave, numpy as np
SR=48000; D=40.0; N=int(D*SR); BT=.5; rng=np.random.default_rng(7)
dry=np.zeros((N,2)); wet=np.zeros((N,2)); pump=np.ones(N)
def add(buf,y,t,g=1,pan=0):
    s=int(t*SR)
    if s>=N or s<0: return
    y=y[:N-s]; buf[s:s+len(y),0]+=y*g*np.sqrt((1-pan)/2)*1.414; buf[s:s+len(y),1]+=y*g*np.sqrt((1+pan)/2)*1.414
tt=lambda d:np.arange(int(d*SR))/SR
def fil(x,lo=0,hi=24000,s=2):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR)
    X*=1/(1+(f/hi)**(2*s)); 
    if lo: X*=1/(1+(lo/np.maximum(f,1e-3))**(2*s))
    return np.fft.irfft(X,len(x))
F=lambda m:440*2**((m-69)/12)
def saw(f,d,det=(-.08,0,.09)):
    t=tt(d); return sum(2*((F(69+12*np.log2(f/440)+k)*t+rng.random())%1)-1 for k in det)/len(det)
def kick(): t=tt(.42); return np.sin(2*np.pi*(50*t+110/28*(1-np.exp(-28*t))))*np.exp(-8*t)+.25*rng.normal(size=len(t))*np.exp(-300*t)
def clap(): t=tt(.3); e=sum(np.where(t>=k,np.exp(-(t-k)*(110 if k<.02 else 17)),0) for k in(0,.011,.022)); return fil(rng.normal(size=len(t))*e,900,7500)*.6
def hat(o=0): t=tt(.22 if o else .07); return fil(rng.normal(size=len(t)),7500)*np.exp(-t*(16 if o else 70))
def pluck(m,d=.5): t=tt(d); x=saw(F(m),d); return (fil(x,150,3800)*np.exp(-t*9)+fil(x,150,1200)*np.exp(-t*4)*.5)
def bass(m,d): t=tt(d); return np.tanh(1.6*(fil(saw(F(m),d,(0,)),0,420)+.7*np.sin(2*np.pi*F(m)*t)))*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.03)
def pad(ms,d):
    t=tt(d); e=np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5); return sum(fil(saw(F(m),d,(-.12,-.04,.05,.11)),180,1900) for m in ms)*e/len(ms)
def boom(): t=tt(2.2); return np.sin(2*np.pi*(38*t+30/6*(1-np.exp(-6*t))))*np.exp(-2.2*t)+.3*fil(rng.normal(size=len(t)),0,900)*np.exp(-5*t)
def crash(): t=tt(2.4); return fil(rng.normal(size=len(t)),3500,14000)*np.exp(-2.1*t)
# Am F C G (طاقة مع أمل)
CH=[(45,[57,60,64,69]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])]
bar=lambda b:CH[b%4]
CUTS=[6,15,24,33]
for b in range(20):
    r,c=bar(b); T=b*2.0
    add(wet,pad(c,2.4),T-.0,.30)
    quiet=b<3; brk=(b==7) ; end=b==19
    if end: continue
    # بلك متتابع
    for k in range(8):
        n=c[[0,2,1,3,2,1,3,2][k]]+12
        g=(.13+.05*b/3) if quiet else .20
        add(wet,pluck(n),T+k*.25,g,(-.5 if k%2 else .5)); 
        if b>=12: add(wet,pluck(n+12,.3),T+k*.25+.125,.07,(.6 if k%2 else -.6))
    if not quiet:
        for k in(0,.75,1.0,1.75): add(dry,bass(r-12+(12 if k==1.75 else 0),.42 if k!=.75 else .22),T+k,.40)
        for k in range(4):
            if not(brk and k==3): add(dry,kick(),T+k*.5,.85); s=int((T+k*.5)*SR); m=int(.3*SR); pump[s:s+m]*=1-.45*np.exp(-tt(.3)[:len(pump[s:s+m])]*11)
            add(dry,hat(1),T+k*.5+.25,.10,.25)
        for k in(.5,1.5): add(wet,clap(),T+k,.42)
        for k in range(16):
            if k%2 or b>=12: add(dry,hat(),T+k*.125,.05+.03*(k%4==2),-.25)
    else:
        for k in(0,1.5): add(dry,kick(),T+k,.45)
for c in CUTS:
    # بدون مؤثر هوا صاعد (قاعدة أليف): دقات طبل خفيفة قبل المشهد بدل منه
    for k in range(4): add(dry,kick(),c-.5+k*.125,.22+.06*k)
    add(dry,boom(),c,.50); add(wet,crash(),c,.05)
add(dry,boom(),0,.55); add(wet,crash(),0,.04); add(dry,boom(),38,.5); add(wet,crash(),38,.05)
add(wet,pad([57,60,64,69,72],2),38,.25)
def rev(x):
    t=tt(1.7); out=np.zeros_like(x)
    for ch in(0,1):
        h=fil(rng.normal(size=len(t)),250,6500)*np.exp(-t*4.2); h/=np.sqrt((h**2).sum()); n=2*N
        out[:,ch]=np.fft.irfft(np.fft.rfft(x[:,ch],n)*np.fft.rfft(h,n),n)[:N]
    return out
mix=dry+(wet+.38*rev(wet))*pump[:,None]
mix=np.tanh(mix*1.15); mix[-int(1.3*SR):]*=np.linspace(1,0,int(1.3*SR))[:,None]**1.5
mix/=abs(mix).max()/.9
o=sys.argv[1]
w=wave.open(o+'/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes())
print('peak',abs(mix).max()); print('rms/s',[round(20*np.log10(np.sqrt((mix[i*SR:(i+1)*SR]**2).mean())+1e-9)) for i in range(40)])
