import torch,torch.nn as nn,torch.nn.functional as F
from huggingface_hub import hf_hub_download
class Net(nn.Module):
    def __init__(s,nf=64,nc=32,up=4):
        super().__init__(); s.up=up; b=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(nc): b+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        b+=[nn.Conv2d(nf,3*up*up,3,1,1)]; s.body=nn.ModuleList(b); s.ps=nn.PixelShuffle(up)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.ps(o)+F.interpolate(x,scale_factor=s.up,mode='nearest')
def load(dn=.5):
    g=lambda f:torch.load(hf_hub_download('leonelhs/realesrgan',f),map_location='cpu',weights_only=True)['params']
    a,b=g('realesr-general-x4v3.pth'),g('realesr-general-wdn-x4v3.pth')
    n=Net(); n.load_state_dict({k:a[k]*dn+b[k]*(1-dn) for k in a}); return n.eval().to(memory_format=torch.channels_last)
