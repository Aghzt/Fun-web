# bunyi.py efek | s-toko : bunyi pendek Kasir Senja dan dengung toko. Alatnya milik Balap Senja.
import sys,os,json,importlib.util; sys.dont_write_bytecode=True; SB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../balap-senja/sumber/suara'); sys.path.insert(0,SB)
from alat import *
_s=importlib.util.spec_from_file_location('efb',os.path.join(SB,'efek.py')); efb=importlib.util.module_from_spec(_s); _s.loader.exec_module(efb); kan,taruh,sapu,letup,ruang,rapi=efb.kan,efb.taruh,efb.sapu,efb.letup,efb.ruang,efb.rapi
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../aset/'); E={}; H=lambda s:hz(nada(s))
def ef(n,f,k=1):
    for i in range(k): E[n+(str(i+1) if i else '')]=(lambda i=i:f(i))
def urut(L,alat,j=.09,d=1.,v=.5): x=kan(j*len(L)+d); [taruh(x,alat(H(q),d),i*j,v) for i,q in enumerate(L)]; return x
bn=lambda d,a,b,l:bp(desis(int(d*SR)),a,b)*np.exp(-T(d)/l); tk=lambda d,f,l,v=1:np.sin(fase(f*(1+.5*np.exp(-T(d)/.01))))*np.exp(-T(d)/l)*v
def bip_(i): # pemindai: gelombang kotak pendek yang dibulatkan, dengan dengung kecil
    d=.13; t=T(d); f=1174.66; x=np.sin(2*PI*f*t)+.33*np.sin(2*PI*3*f*t)*.5+.12*np.sin(2*PI*2*f*t); e=np.minimum(1,t/.0015)*np.where(t<.075,1,np.exp(-(t-.075)/.014)); return x*e*.6
ef('bip',bip_); ef('tet',lambda i:taruh(taruh(kan(.42),nadi(196,.15,.8,.4),0),nadi(185,.2,.8,.4),.19)); ef('klik',lambda i:tulang(H('d6'),.12,.6)); ef('ambil',lambda i:bn(.09,900,5200,.014)*.6+tk(.09,420,.012,.3),2)
ef('taruh',lambda i:tk(.18,150+22*i,.032,.9)+bn(.18,280,2400,.014)*.9,3); ef('timbang',lambda i:taruh(taruh(kan(.5),modal(740,.4,[(1,1,.06),(2.3,.4,.03)],.4),0),np.sin(2*PI*1568*T(.07))*amplop(int(.07*SR),.003,0,1,.02)*.4,.26))
def _kresek(i): d=.34+.06*i; x=kan(d); [taruh(x,bn(.05,1500+R.rand()*2500,9500,.006+.01*R.rand())*(.35+.65*R.rand()),R.rand()**1.3*(d-.06)) for _ in range(38)]; return x*np.minimum(1,(d-T(d))/.08)+bp(desis(int(d*SR)),2500,8000)*np.sin(PI*T(d)/d)**2*.22
ef('kresek',_kresek,3); ef('krek',lambda i:sum(taruh(kan(.45),bn(.05,900+R.rand()*1500,6500,.008)*(1-.05*j)+tk(.05,260+R.rand()*200,.01,.5),j*.024+R.rand()*.012) for j in range(9)))
ef('lonceng',lambda i:ruang(urut(['d6','f#6','a5'],lambda f,d:lonceng(f,d,.6),.17,1.1),.5,.10)); ef('pintu',lambda i:sapu(.55,300,900,.8,.08)*.7*np.minimum(1,(.55-T(.55))/.12)+lp(desis(int(.55*SR)),200)*1.2*np.sin(PI*T(.55)/.55)+taruh(kan(.55),tk(.12,120,.03,.6),.42))
ef('laci',lambda i:taruh(taruh(taruh(kan(1.),lonceng(H('e7'),.9,.55)+taruh(kan(.9),lonceng(H('b6'),.8,.3),.015),.05),tk(.2,95,.05,1.)+bn(.2,300,2600,.02)*1.2,0),bp(desis(int(.3*SR)),500,3500)*np.sin(PI*T(.3)/.3)*.35,.04)); ef('laciT',lambda i:taruh(bp(desis(int(.40*SR)),400,3000)*np.minimum(1,T(.40)/.16)**2*np.exp(-np.maximum(0,T(.40)-.17)/.01)*.4,tk(.2,88,.05,1.1)+bn(.2,250,2400,.025)*1.3+sum(taruh(kan(.2),modal(3100+R.rand()*2400,.12,[(1,1,.02)],.3)*.12,R.rand()*.07) for _ in range(5)),.17))
_kn=lambda f:modal(f,.32,[(1,1,.07),(1.51,.6,.05),(2.33,.5,.035),(3.6,.3,.02)],.5,(3000,12000)); ef('koin',lambda i:taruh(taruh(kan(.5),_kn(3300+240*i)*.6,0),_kn(3900+180*i)*.45,.055+.01*i),3); ef('recehan',lambda i:sum(taruh(kan(1.),_kn(2900+R.rand()*1900)*(.25+.35*R.rand()),R.rand()**1.4*.62) for _ in range(24)))
ef('lembar',lambda i:bp(desis(int(.16*SR)),1400,8000)*np.sin(PI*np.minimum(1,T(.16)/.15))**1.4*(1+.7*np.sin(2*PI*(52+8*i)*T(.16)))*.7,3); ef('kertas',lambda i:sum(taruh(kan(.5),bp(desis(int(.13*SR)),1300,8500)*np.sin(PI*T(.13)/.13)**1.5*(.4+.5*R.rand()),R.rand()*.34) for _ in range(5)))
ef('cring',lambda i:ruang(taruh(taruh(kan(.9),lonceng(H('a6'),.8,.5),0),lonceng(H('d7'),.7,.6),.075),.35,.08)); ef('hp',lambda i:urut(['a5','d6','f#6','a6'],lambda f,d:marimba(f,.3)*.7+np.pad(nadi(f,.10,.5,.5),(0,int(.3*SR)-int(.10*SR))),.075,.34,.7)); ef('pas',lambda i:urut(['d6','a6'],marimba,.085,.5,.7)+urut(['f#5','d6'],kotakm,.085,.5,.4)); ef('pop',lambda i:letup(.09,380,980,.9))
ef('tumpah',lambda i:sum(taruh(kan(.7),letup(.06,300+R.rand()*600,600+R.rand()*900,.4),R.rand()*.5) for _ in range(16))+sapu(.7,1800,500,.7,.02)*.6*np.exp(-T(.7)/.2)); ef('hati',lambda i:ruang(urut(['f#5','a5','d6','f#6'],kotakm,.07,.8,.5),.5,.12)); ef('stiker',lambda i:taruh(bn(.5,1200,7500,.03)+tk(.5,210,.03,.6),urut(['a6','d7'],lonceng,.07,.3,.35)[:int(.44*SR)],.05))
ef('sapa',lambda i:urut([['d5','a5'],['f#5','b5'],['e5','a5']][i],marimba,.09,.3),3); ef('neon',lambda i:(nadi(120,.12,.7,.2)+hp(desis(int(.12*SR)),4200)*(R.rand(int(.12*SR))>.6)*.35)*np.exp(-T(.12)/.05),2); ef('hurufN',lambda i:ruang(taruh(taruh(kan(2.2),sum(np.sin(2*PI*120*k*T(2.2))/k for k in(1,2,3,5))*.10*np.minimum(1,T(2.2)/.02)*np.exp(-T(2.2)/.7),0),urut(['d5','f#5','b5','a5','d6'],lambda f,d:kotakm(f,d)+lonceng(f*2,d,.15),.13,1.2,.55),.10),.9,.16))
ef('struk',lambda i:sum(taruh(kan(1.0),bp(desis(int(.036*SR)),900,5200)*np.sin(PI*T(.036)/.036)*.8+nadi(210,.036,.18,.5),j*.066) for j in range(14))); ef('nota',lambda i:sum(taruh(kan(.62),bp(desis(int(.03*SR)),1000,5600)*np.sin(PI*T(.03)/.03)*.7,j*.045) for j in range(10))+taruh(kan(.62),bn(.14,1800,9000,.03)*1.3,.46)); ef('padam',lambda i:tambah(120,.9,saw,lambda t:900*np.exp(-t/.25)+80,geser=lambda t:np.exp(-t/.8),K=16)*np.exp(-T(.9)/.3)+taruh(kan(.9),tk(.2,80,.06,1.),0))
def _gm(i): a,b=[(700,1200),(420,1900),(350,900),(560,1700),(480,1050)][i]; q=.085; return tenggorok(q,lambda t:210*np.interp(t/q,[0,.5,1],[1,1.08,.95]),[(lambda t:a+0*t,150,1.),(lambda t:b+0*t,220,.6)],.012,.03,20)
ef('gumam',_gm,5)
def _meong(i): q=.62-.08*i; g=lambda t:np.interp(t/q,[0,.25,.7,1],[520,720,640,430])*(1+.05*i); return tenggorok(q,g,[(lambda t:np.interp(t/q,[0,.4,1],[700,1300,800]),260,1.),(lambda t:np.interp(t/q,[0,.4,1],[1700,2600,1900]),400,.7)],.05,.14,22,.04)
ef('meong',_meong,2)
def toko(): # kulkas berdengung, pendingin ruangan, sesekali kompresor
    d=14.; N=int(d*SR); t=np.arange(N)/SR; o=np.stack([efb.bulat(np.concatenate([bp(desis(N),140,900)]*2)[:N+int(.4*SR)],N) for _ in(0,1)])*.16; h=sum(np.sin(2*PI*round(50*k*d)/d*t+k)/k**1.2 for k in(1,2,3,4,6))*.05*(1+.12*np.sin(2*PI*3/d*t)); return beres(o+h,-28,.5)
def tuang(): # kopi mengalir, diputar berulang
    d=2.; N=int(d*SR); x=efb.bulat(np.concatenate([bp(desis(N),700,4200)]*2)[:N+int(.4*SR)],N)*.5; [taruh(x,letup(.05,500+R.rand()*900,900+R.rand()*1400,.5),R.rand()*(d-.08)) for _ in range(46)]; return beres(np.stack([x,x]),-22,.6)
if __name__=='__main__':
    for a in sys.argv[1:]:
        if a=='efek':
            R.seed(3); pt=[np.zeros(int(.05*SR)),np.ones(8)*.95,np.zeros(int(.10*SR))]; pos=sum(map(len,pt)); I={}
            for n,f in E.items(): x=rapi(f()); q=int(.012*SR); x[-q:]*=np.linspace(1,0,q); r=np.sqrt((x**2).mean()); I[n]=[round(pos/SR,4),round(len(x)/SR,3),round(float(np.clip(.15/r,.35,1.5)),2)]; pt+=[x,np.zeros(int(.08*SR))]; pos+=len(x)+int(.08*SR)
            z=simpan(O+'fx.mp3',np.concatenate(pt),80); json.dump(I,open(O+'suara.json','w'),separators=(',',':')); print('efek',len(I),round(pos/SR,1),'dtk',round(z/1e3),'KB',flush=True)
        else: R.seed(len(a)*7); x=dict(toko=toko,tuang=tuang)[a[2:]](); g=int(.16*SR); z=simpan(O+a+'.mp3',np.concatenate([x[:,-g:],x,x[:,:g]],1),72); print(a,round(z/1e3),'KB',flush=True)
