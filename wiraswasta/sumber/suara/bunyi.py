# bunyi.py efek | s-kota : bunyi pendek Wiraswasta dan suasana kota. Sebagian dipinjam dari Kasir Senja dan Pulang Kampung, sisanya baru.
import sys,os,json,importlib.util; sys.dont_write_bytecode=True; D=os.path.dirname(os.path.abspath(__file__)); W=os.path.join(D,'../../..'); O=os.path.join(D,'../../aset/')
sys.path.insert(0,W+'/balap-senja/sumber/suara')
def _m(n,p):
    s=importlib.util.spec_from_file_location(n,W+p); m=importlib.util.module_from_spec(s); sys.modules[n]=m; s.loader.exec_module(m); return m
ks=_m('bunyi_kasir','/kasir/sumber/suara/bunyi.py'); pk=_m('bunyi_pk','/pulang-kampung/sumber/suara/bunyi.py'); from alat import *
kan,taruh,sapu,letup,ruang,rapi,urut,bn,tk,H=ks.kan,ks.taruh,ks.sapu,ks.letup,ks.ruang,ks.rapi,ks.urut,ks.bn,ks.tk,ks.H
sys.modules['bunyi']=ks; sr=open(W+'/kasir/sumber/suara/bunyi2.py').read(); KS=dict(ks.E); exec(sr[:sr.index('R.seed(5); pt=')],dict(globals())); K2=dict(ks.E); PK=dict(pk.E); E={}
def ambil(S,ke,dari=None,n=None):
    dari=dari or ke
    for i in range(1,9):
        k=dari if i==1 else dari+str(i)
        if k in S and (n is None or i<=n): E[ke if i==1 else ke+str(i)]=S[k]
for k in 'bip tet klik ambil taruh lembar laci koin cring stiker hati pas gumam meong kresek pintu'.split(): ambil(KS,k)
for k in 'hpMasuk chat kirim lempar plung colek gigit gulung putusL dapat papan'.split(): ambil(K2,k)
for a,b in dict(tolak='tolak',tidur='tidur',makan='makan',masak='masak',ayam='ayam',gedebuk='gedebuk',peluit='peluit',luput='luput',sorak='sorak',tepuk='tepuk',langkah='langkah_tanah',langkahR='langkah_rumput',langkahD='langkah_kayu').items(): ambil(PK,a,b)
def ef(n,f,k=1):
    for i in range(k): E[n+(str(i+1) if i else '')]=(lambda i=i:f(i))
bsk=lambda d,a,b,f:bp(desis(int(d*SR)),a,b)*f(T(d))
def tembang(f,d,a=.008,r=.03): n=int(d*SR); return tambah(f,d,saw,lambda t:3200+0*t,K=18)*amplop(n,a,0,1.,r)
ef('klakson',lambda i:(lambda d:taruh(taruh(kan(d+.30),(tembang(392+18*i,.13)+tembang(494+22*i,.13))*.32,0),(tembang(392+18*i,.24)+tembang(494+22*i,.24))*.32,.18))(.30),2)
ef('jeduk',lambda i:tk(.34,82,.07,1.2)+bn(.34,200,1900,.045)*1.3+taruh(kan(.34),modal(640,.28,[(1,1,.05),(1.8,.5,.03)],.4)*.4,.01))
def _starter(i):
    d=1.35; x=kan(d); [taruh(x,bn(.05,300,2400,.018)*.8+tk(.05,150,.02,.5),j*.085) for j in range(6)]; n=int(.8*SR); t=np.arange(n)/SR; f=34+46*np.exp(-t/.10)+22*np.minimum(1,t/.35); ph=2*np.pi*np.cumsum(f)/SR; m=np.tanh(2.6*np.sin(ph)+1.2*np.sin(2*ph+.6)); taruh(x,lp(m+desis(n)*.10,900)*np.minimum(1,t/.02)*np.minimum(1,(.8-t)/.35)*.7,.53); return x
ef('starter',_starter); ef('bel',lambda i:ruang(taruh(taruh(kan(1.3),lonceng(H('e6'),1.1,.6),0),lonceng(H('c6'),1.1,.6),.34),.4,.08)); ef('pintuT',lambda i:ruang(urut(['b5','e6'],lambda f,d:lonceng(f,d,.45),.10,.7),.3,.06))
ef('gosok',lambda i:bsk(.24,700+160*i,3800,lambda t:np.sin(PI*np.minimum(1,t/.24))**1.2*(1+.3*np.sin(2*PI*(26+5*i)*t)))*.8+sum(taruh(kan(.24),letup(.04,500+R.rand()*700,900+R.rand()*800,.22),R.rand()*.18) for _ in range(5)),3)
ef('semprot',lambda i:bsk(.40,1600,9500,lambda t:np.minimum(1,t/.03)*np.minimum(1,(.40-t)/.12))*.75,2); ef('lap',lambda i:tambah(1500+180*i,.17,lambda k:1/k**2.2,lambda t:6000+0*t,geser=lambda t:1+.30*np.sin(PI*t/.17),K=5)*np.sin(PI*T(.17)/.17)**1.5*.5+bsk(.17,1200,5000,lambda t:np.sin(PI*t/.17))*.2,2)
ef('mundur',lambda i:np.sin(2*PI*1318.5*T(.12))*amplop(int(.12*SR),.004,0,1,.02)*.5); ef('karung',lambda i:tk(.34,74+8*i,.07,1.)+bn(.34,160,1300,.05)*1.2+taruh(kan(.34),bsk(.24,900,5000,lambda t:np.exp(-t/.06))*.35,.03),2)
ef('truk',lambda i:(lambda d:taruh(lp(np.tanh(2*np.sin(2*np.pi*np.cumsum(38+14*np.sin(PI*T(d)/d))/SR))+desis(int(d*SR))*.35,520)*np.sin(PI*T(d)/d)**.8*.8,bsk(.5,2000,8000,lambda t:np.exp(-t/.13))*.5,1.2))(1.9)); ef('minum',lambda i:sum(taruh(kan(.8),letup(.10,230+30*j,520,.8),j*.21+.04)+taruh(kan(.8),bn(.08,400,1800,.02)*.4,j*.21) for j in range(3)))
# kota besar: klakson dan roda kereta, bel palang, kamera tilang, tawaran ojol, pompa bensin, dan capit
def _tuut(i): d=1.7-.5*i; return ruang(sum(tembang(f*(1+.004*i),d,.05,.18)*a for f,a in((233,.30),(311,.30),(392,.24),(466,.14))),.7,.10)
ef('tuut',_tuut,2); ef('rel',lambda i:sum(taruh(taruh(kan(.5),tk(.20,96+10*i,.035,.8),q),modal(1250+90*i,.14,[(1,.5,.03),(1.7,.3,.02)],.3)*.22,q) for q in(0,.13)),2); ef('ting',lambda i:taruh(taruh(kan(.7),lonceng(H('a5'),.6,.55)*.8,0),modal(2100,.4,[(1,.5,.12),(2.76,.3,.06)],.2)*.25,0))
ef('jepret',lambda i:taruh(taruh(kan(.30),bsk(.05,1800,9000,lambda t:np.exp(-t/.012))*1.4,0),bsk(.08,1200,7000,lambda t:np.exp(-t/.02))*1.1,.09)); ef('order',lambda i:ruang(urut(['g5','b5','d6','g6'],lambda f,d:lonceng(f,d,.4)+uk(f,d)*.4,.085,.55),.3,.06) if 'uk' in globals() else ruang(urut(['g5','b5','d6','g6'],lambda f,d:lonceng(f,d,.5),.085,.55),.3,.06))
ef('pompa',lambda i:bn(.10,300,1800,.03)*.6+tk(.10,210+14*i,.018,.6),3); ef('capit',lambda i:(lambda d:np.sin(2*np.pi*np.cumsum(150+60*T(d)/d)/SR)*.35*amplop(int(d*SR),.02,0,1,.05)+bsk(d,900,3200,lambda t:.18+0*t))(.32))
def kota(): # dengung jalan raya jauh, motor lewat, burung gereja, dan tukang es sesekali
    d=14.; N=int(d*SR); t=np.arange(N)/SR; b=lambda a,z:ks.efb.bulat(np.concatenate([bp(desis(N),a,z)]*2)[:N+int(.4*SR)],N); o=np.stack([b(70,520)*(1+.35*np.sin(2*np.pi*(2/d)*t+k*1.4)) for k in(0,1)])*.42+np.stack([b(500,2600) for _ in(0,1)])*.035
    for s,dr,f0,p in((1.2,3.4,62,-.6),(6.1,2.8,78,.5),(10.0,3.2,55,.2)):
        n=int(dr*SR); u=np.arange(n)/SR; g=np.exp(-((u-dr/2)/(dr*.19))**2); f=f0*(1.10-.20/(1+np.exp(-(u-dr/2)*4))); m=lp(np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR))+desis(n)*.2,900)*g*.13; i=int(s*SR); l=np.clip(p+(u/dr-.5)*(1 if p<0 else -1)*1.2,-1,1); o[0,i:i+n]+=m*(1-l)*.7; o[1,i:i+n]+=m*(1+l)*.7
    for _ in range(26):
        s=R.rand()*(d-.3); f=3000+R.rand()*1500; q=.05+.05*R.rand(); x=np.sin(2*np.pi*np.cumsum(f*(1+.18*np.sin(PI*T(q)/q)))/SR)*np.sin(PI*T(q)/q)*.045*(.3+R.rand()); i=int(s*SR); p=R.rand(); o[0,i:i+len(x)]+=x*p; o[1,i:i+len(x)]+=x*(1-p)
    return beres(o,-25,.6)
if __name__=='__main__':
    for a in sys.argv[1:]:
        if a=='efek':
            R.seed(3); pt=[np.zeros(int(.05*SR)),np.ones(8)*.95,np.zeros(int(.10*SR))]; pos=sum(map(len,pt)); I={}
            for n,f in E.items(): x=rapi(np.asarray(f())); q=int(.012*SR); x[-q:]*=np.linspace(1,0,q); r=np.sqrt((x**2).mean()); I[n]=[round(pos/SR,4),round(len(x)/SR,3),round(float(np.clip(.15/r,.35,1.5)),2)]; pt+=[x,np.zeros(int(.08*SR))]; pos+=len(x)+int(.08*SR)
            z=simpan(O+'fx.mp3',np.concatenate(pt),80); json.dump(I,open(O+'suara.json','w'),separators=(',',':')); print('efek',len(I),round(pos/SR,1),'dtk',round(z/1e3),'KB',flush=True)
        else: R.seed(9); x=kota(); g=int(.16*SR); z=simpan(O+a+'.mp3',np.concatenate([x[:,-g:],x,x[:,:g]],1),72); print(a,round(z/1e3),'KB',flush=True)
