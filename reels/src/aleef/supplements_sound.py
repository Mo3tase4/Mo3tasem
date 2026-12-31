# صوت د. معتصم المنظّف + نقرات خفيفة وقت ظهور الكتابة (بدون هوا وبدون موسيقى)
import numpy as np,subprocess,sys,wave
SR=48000; src,o=sys.argv[1:3]; O=.38; T=25.6; N=int(T*SR)
r=subprocess.run(['ffmpeg','-v','error','-i',src,'-af','highpass=f=80,equalizer=f=250:width_type=o:width=1.2:g=-1.5,equalizer=f=3500:width_type=o:width=1.4:g=2,acompressor=threshold=-26dB:ratio=2.5:attack=8:release=140:makeup=4dB','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
x=np.frombuffer(r,np.float32)[int(O*SR):int(23.35*SR)].copy(); k=int(.02*SR); x[:k]*=np.linspace(0,1,k); x[-4*k:]*=np.linspace(1,0,4*k)
m=np.zeros(N); m[:len(x)]=x/abs(x).max()*.8
t=lambda d:np.arange(int(d*SR))/SR
def pop(f0): a=t(.14); return np.sin(2*np.pi*(f0*a+900*a*a))*np.exp(-a*32)
def hit(): a=t(.6); return np.sin(2*np.pi*(48*a+18*(1-np.exp(-a*18))/3))*np.exp(-a*7)
def ding(): a=t(1.3); return sum(np.sin(2*np.pi*f*a)*np.exp(-a*d)*g for f,d,g in((1318.5,4,.6),(1976,5,.35),(2637,7,.2)))
def add(y,T0,g): s=int(T0*SR); y=y[:N-s]; m[s:s+len(y)]+=y*g
for T0,f in((2.95-O,560),(8.55-O,620)): add(pop(f),T0,.10)
for T0 in(14.1-O,18.57-O): add(hit(),T0,.26); add(pop(660),T0,.08)
add(ding(),22.55,.09)
m=np.clip(m,-1,1); w=wave.open(o,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m*32767).astype(np.int16).tobytes())
