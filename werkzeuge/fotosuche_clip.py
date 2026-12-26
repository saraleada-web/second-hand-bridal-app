import numpy as np, json
from math import sqrt
from safetensors.numpy import load_file
from tokenizers import Tokenizer
from PIL import Image, ImageOps
def erf(x):
    s=np.sign(x);u=np.abs(x);k=1/(1+.3275911*u)
    return s*(1-((((1.061405429*k-1.453152027)*k+1.421413741)*k-.284496736)*k+.254829592)*k*np.exp(-u*u))
gelu=lambda x:.5*x*(1+erf(x/sqrt(2)))
class Clip:
    def __init__(s,d):
        s.w=load_file(d+'/model.safetensors');s.c=json.load(open(d+'/config.json'));s.tok=Tokenizer.from_file(d+'/tokenizer.json')
    def lin(s,x,n): b=s.w.get(n+'.bias');y=x@s.w[n+'.weight'].T;return y if b is None else y+b
    def ln(s,x,n): m=x.mean(-1,keepdims=True);v=x.var(-1,keepdims=True);return (x-m)/np.sqrt(v+1e-5)*s.w[n+'.weight']+s.w[n+'.bias']
    def enc(s,x,pre,L,H,mask=None):
        for l in range(L):
            p=f'{pre}.encoder.layers.{l}.';n=s.ln(x,p+'layer_norm1');B,T,D=n.shape
            q,k,v=[s.lin(n,p+f'self_attn.{a}_proj').reshape(B,T,H,D//H).transpose(0,2,1,3) for a in'qkv']
            a=q@k.transpose(0,1,3,2)/sqrt(D//H)
            if mask is not None:a=a+mask
            a=np.exp(a-a.max(-1,keepdims=True));a/=a.sum(-1,keepdims=True)
            x=x+s.lin((a@v).transpose(0,2,1,3).reshape(B,T,D),p+'self_attn.out_proj')
            x=x+s.lin(gelu(s.lin(s.ln(x,p+'layer_norm2'),p+'mlp.fc1')),p+'mlp.fc2')
        return x
    def image(s,px): # B,224,224,3 uint8
        c=s.c['vision_config'];P=c['patch_size'];D=c['hidden_size'];R=224//P;B=len(px)
        x=(px.astype('f4')-np.array([122.7709,116.7460,104.0937],'f4'))/np.array([68.5005,66.6322,70.3232],'f4')
        x=x.reshape(B,R,P,R,P,3).transpose(0,1,3,5,2,4).reshape(B,R*R,-1)
        x=x@s.w['vision_model.embeddings.patch_embedding.weight'].reshape(D,-1).T
        x=np.concatenate([np.broadcast_to(s.w['vision_model.embeddings.class_embedding'],(B,1,D)),x],1)+s.w['vision_model.embeddings.position_embedding.weight']
        x=s.enc(s.ln(x,'vision_model.pre_layrnorm'),'vision_model',c['num_hidden_layers'],c['num_attention_heads'])
        y=s.lin(s.ln(x[:,0],'vision_model.post_layernorm'),'visual_projection');return y/np.linalg.norm(y,axis=-1,keepdims=True)
    def text(s,ts):
        c=s.c['text_config'];ids=np.full((len(ts),77),49407);e=[]
        for i,t in enumerate(ts):
            t=s.tok.encode(t).ids
            if t[0]!=49406:t=[49406]+t+[49407]
            ids[i,:len(t)]=t;e.append(len(t)-1)
        x=s.w['text_model.embeddings.token_embedding.weight'][ids]+s.w['text_model.embeddings.position_embedding.weight']
        x=s.enc(x,'text_model',c['num_hidden_layers'],c['num_attention_heads'],np.triu(np.full((77,77),-1e9,'f4'),1))
        y=s.lin(s.ln(x,'text_model.final_layer_norm')[np.arange(len(ts)),e],'text_projection');return y/np.linalg.norm(y,axis=-1,keepdims=True)
def pad(f,S=224):
    im=ImageOps.exif_transpose(Image.open(f)).convert('RGB');im.thumbnail((S,S),Image.BICUBIC);o=Image.new('RGB',(S,S),'white');o.paste(im,((S-im.width)//2,(S-im.height)//2));return np.array(o)
def crop(f,S=224): return np.array(ImageOps.fit(ImageOps.exif_transpose(Image.open(f)).convert('RGB'),(S,S),Image.BICUBIC))
