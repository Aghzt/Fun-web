# musik.py [lagu ...] : sembilan lagu putar dan dua lagu pendek. Melodi: "nada/langkah", satu langkah = seperenambelas ketukan.
import sys; sys.dont_write_bytecode=True
from alat import *
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../aset/')
AK={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'dim':(0,3,6),'5':(0,7,12),'sus':(0,5,7),'9':(0,4,10,14),'m9':(0,3,10,14)}
def akor(s,dasar=48,rap=None): # 'F#m7' -> nada midi, akarnya di sekitar dasar
    i=2 if len(s)>1 and s[1] in '#b' else 1; r=nada(s[:i].lower()+'0')%12; b=dasar+((r-dasar)%12); q=[b+x for x in AK[s[i:]]]; return b,q
def dekat(q,pusat=64): return sorted(pusat-6+((x-(pusat-6))%12) for x in q) # susunan akor rapat di sekitar pusat
class Lagu:
    def __init__(s,bpm,bar,ayun=0.): s.d=60/bpm/4; s.bar=bar; s.ayun=ayun; s.p=Pita(bar*16*s.d); s.bpm=bpm
    def w(s,l): return (l+(s.ayun if int(l)%2 else 0))*s.d
    def mel(s,bus,alat,teks,bar,v=1.,p=0.,ok=0,ikat=.92,luncur=False,**k):
        l=bar*16; dr=None
        for q in teks.split():
            if q=='|': continue
            n,_,t=q.partition('/'); t=float(t or 1)
            if n[0]!='-':
                a=n.endswith('!'); n=n.rstrip('!'); f=hz(nada(n)+12*ok); kw=dict(k); 
                if luncur and dr: kw['dari']=dr
                s.p.t(bus,alat(f,t*s.d*ikat,**kw),s.w(l),v*(1.18 if a else 1)*(1+.05*(l%4==0)),p); dr=f
            else: dr=None
            l+=t
    def pola(s,bus,alat,teks,bar,n=1,v=1.,p=0.,acak=.08): # tiap huruf satu langkah: angka = kuat 1..9
        teks=teks.replace(' ','')
        for b in range(n):
            for i,c in enumerate(teks):
                if c!='.': s.p.t(bus,alat(),s.w((bar+b*(len(teks)//16 or 1))*16+i),v*(int(c)/9)*(1-acak*R.rand()),p)
    def kunci(s,bus,alat,prog,bar,langkah,v=1.,p=0.,pusat=64,pj=2,sebar=.5,**k):
        for b,c in enumerate(prog):
            _,q=akor(c); q=dekat(q,pusat)
            for l in langkah: 
                l,t=(l if isinstance(l,tuple) else (l,pj))
                for i,m in enumerate(q): s.p.t(bus,alat(hz(m),t*s.d*.9,**k),s.w((bar+b)*16+l)+i*.004,v,p+sebar*(i/(len(q)-1)-.5))
    def bas(s,prog,bar,pola,v=1.,jenis='bulat',ok=0): # pola: [(langkah, selang, panjang)]
        for b,c in enumerate(prog):
            r,q=akor(c,33); 
            for l,x,t in pola: m=r+(q[x]-r if isinstance(x,int) and x<len(q) else {'8':12,'5':q[2]-r,'-1':-1,'-5':q[2]-r-12,'2':2,'6':9}[x] if isinstance(x,str) else 0); s.p.t('bas',bas(hz(m+12*ok),t*s.d*.95,1,jenis),s.w((bar+b)*16+l),v)
    def arp(s,bus,alat,prog,bar,urut,v=1.,p=0.,pusat=72,pj=1.,lg=1,geser=0,**k):
        for b,c in enumerate(prog):
            _,q=akor(c); q=dekat(q,pusat); q=q+[x+12 for x in q]
            for i in range(int(16/lg)): u=urut[i%len(urut)]; 
            for i in range(int(16/lg)):
                u=urut[i%len(urut)]
                if u is None: continue
                s.p.t(bus,alat(hz(q[u]),pj*s.d*lg,**k),s.w((bar+b)*16+i*lg+geser),v*(1.1 if i%4==0 else .9),p*(1 if i%2 else -1))
    def campur(s,G,nm,rms=-15.5,gm=1.6,cerah=5200,duk=None,kbps=112):
        o=np.zeros((2,s.p.n)); kirim=np.zeros((2,s.p.n))
        for k,b in s.p.B.items():
            g,e=G.get(k,(1,.1)); x=b*g
            if k=='bas': x=x*.86+.30*np.stack([bp(np.tanh(c*3.2),170,1900) for c in x]) # harmonik supaya bas terdengar di pengeras suara HP
            o+=x*(1 if k in('dram','bas') or duk is None else duk); kirim+=x*e
        o+=gema(kirim,gm,cerah); o=np.stack([hp(np.tile(c,2),38)[s.p.n:] for c in o]); o=o+.42*np.stack([hp(np.tile(c,2),2300)[s.p.n:] for c in o])+.30*np.stack([hp(np.tile(c,2),6500)[s.p.n:] for c in o]); o=tekan(o,-17,2.6,.14); o=beres(o,rms); L=s.p.n/SR; g=int(.16*SR); y=np.concatenate([o[:,-g:],o,o[:,:g]],1); z=simpan(O+f'm-{nm}.mp3',y,kbps); print(nm,'panjang',round(L,4),'dtk',s.bar,'bar',round(z/1e3),'KB puncak',round(float(np.abs(o).max()),2)); return L
    def dukung(s,langkah,dalam=.55,pulih=.16): # musik merunduk tiap dentum bas dram
        e=np.ones(s.p.n); n=int(pulih*SR); k=1-dalam*np.exp(-np.arange(n)/SR/(pulih/3))
        for b in range(s.bar):
            for l in langkah: i=int((b*16+l)*s.d*SR); m=min(n,s.p.n-i); e[i:i+m]=np.minimum(e[i:i+m],k[:m])
        return e
def pasar():
    s=Lagu(141,32); A=['Am','Am','Dm','E7','Am','F','E7','Am']; B=['C','G','Am','Em','F','G','E7','E7']; C=['Am','G','F','E7']*2; PR=A+A+B+C
    mA='e5/2 a5/2 a5 g#5 a5/2 b5/2 c6/2 b5/2 a5/2 | c6/3 b5 a5/2 e5/2 -/2 e5/2 a5/2 b5/2 | d6/3 c6 b5/2 a5/2 f5/4 a5/2 d6/2 | c6/2 b5/2 a5/2 g#5/2 b5/6 -/2 | e5/2 a5/2 a5 g#5 a5/2 b5/2 c6/2 d6/2 e6/2 | f6/3 e6 d6/2 c6/2 a5/4 c6/2 d6/2 | e6/2 d6 c6 b5/2 g#5/2 a5 b5 c6/2 b5/2 g#5/2 | a5/6 -/2 e5 f5 g#5 a5 b5 c6 b5 g#5'
    mB='g5/4 e5/2 g5/2 c6/4 b5/2 c6/2 | d6/4 b5/2 g5/2 b5/6 -/2 | c6/4 a5/2 c6/2 e6/4 d6/2 c6/2 | b5/4 g5/2 b5/2 e5/6 -/2 | a5/2 a5/2 c6/2 f6/2 e6/2 d6/2 c6/2 a5/2 | b5/2 b5/2 d6/2 g6/2 f6/2 e6/2 d6/2 b5/2 | e6/3 f6 e6/2 d6/2 c6/2 b5/2 a5/2 g#5/2 | b5/4 g#5/4 e5/2 f5/2 g#5/2 b5/2'
    mC='a4/3 c5/3 e5/2 a5/4 -/4 | g4/3 b4/3 d5/2 g5/4 -/4 | f4/3 a4/3 c5/2 f5/4 -/4 | e4/3 g#4/3 b4/2 e5/4 d5/2 b4/2'
    jw='-/8 e6 d6 c6 b5 c6/2 a5/2 | -/8 d6 c6 b5 a5 b5/2 g5/2 | -/8 c6 b5 a5 g5 a5/2 f5/2 | -/4 b5 c6 b5 a5 g#5 a5 b5 c6 d6 c6 b5 g#5'
    for b,t in((0,mA),(16,mB)): s.mel('mel',suling,t,b,.62,.08,luncur=True)
    s.mel('mel',suling,mA,8,.58,.12,luncur=True); s.mel('hias',tiup,mA,8,.42,-.25,-1); s.mel('hias',tiup,mC,24,.8,-.15); s.mel('hias',tiup,mC,28,.8,-.15); s.mel('mel',suling,jw,24,.6,.2,luncur=True); s.mel('mel',suling,jw,28,.6,.2,luncur=True)
    s.kunci('akor',orgen,PR,0,[2,6,10,14],.42,.25,62,1.4); s.kunci('akor',lambda f,d:petik(f,d,1,.6),PR,0,[4,7,12,15],.20,-.45,67,1.2); s.bas(PR,0,[(0,0,3),(3,0,1),(6,'5',2),(8,0,2),(11,'8',1),(12,'5',2),(14,'-1',2)],.95,'petik')
    s.pola('kdg',dut,'9.....6...8...7.',0,32,.95); s.pola('kdg',lambda:tung(),'...6..5....7..5.',0,32,.62,.2); s.pola('kdg',tak,'..7..4..6..4.7.5',0,32,.55,.3); s.pola('kdg',ket,'.4..3..4.3..4..3',0,32,.4,-.2); s.pola('dram',bdr,'9.......9.......',0,32,.62); s.pola('dram',snr,'....8.......8..3',0,32,.42); s.pola('dram',topi,'5.7.5.7.5.7.5.7.',0,32,.17,.35); s.pola('dram',kocok,'2424242424242424',0,32,.22,-.4)
    for b in(7,15,23,31): s.pola('kdg',tung,'........5.6.789.',b,1,.8,.1); s.pola('kdg',dut,'............7.8.',b,1,.8)
    for b in(0,8,16,24): s.p.t('dram',simbal(),b*16*s.d,.42,.2)
    s.campur(dict(mel=(1,.30),hias=(.62,.22),akor=(.55,.14),bas=(.80,0),kdg=(.95,.10),dram=(.95,.05)),'pasar')
def pantai():
    s=Lagu(128,32,.10); A=['C','F','G','C','Am','Dm','G','C']; B=['F','G','C','Am','F','G','C','C']; PR=A+A+B+B
    mA='e5/2 g5/2 c6/3 b5 a5/2 g5/2 e5/2 g5/2 | a5/3 g5 f5/2 a5/2 c6/6 -/2 | b5/2 b5/2 d6/3 c6 b5/2 a5/2 g5/2 f5/2 | e5/3 f5 g5/2 e5/2 c5/6 -/2 | c6/2 c6/2 e6/3 d6 c6/2 b5/2 a5/2 c6/2 | d6/3 c6 a5/2 f5/2 a5/6 -/2 | g5/2 a5/2 b5/2 c6/2 d6/2 e6/2 f6/2 d6/2 | e6/3 d6 b5/2 g5/2 c6/6 -/2'
    mB='a5/4 c6/4 f6/4 e6/2 d6/2 | d6/4 b5/4 g5/6 -/2 | c6/4 e6/4 g6/4 f6/2 e6/2 | e6/4 c6/4 a5/6 -/2 | f5/2 a5/2 c6/2 a5/2 f6/2 e6/2 d6/2 c6/2 | g5/2 b5/2 d6/2 b5/2 g6/2 f6/2 e6/2 d6/2 | c6/2 e6/2 g6/4 e6/2 d6/2 c6/2 g5/2 | c6/8 -/8'
    s.mel('mel',panci,mA,0,.55,.1); s.mel('mel',panci,mA,8,.52,.15); s.mel('hias',siul,mA,8,.26,-.2); s.mel('mel',siul,mB,16,.40,0,luncur=True); s.mel('hias',panci,mB,16,.26,.3,-1); s.mel('mel',panci,mB,24,.52,.1); s.mel('hias',tiup,mB,24,.34,-.25,-1)
    s.kunci('akor',lambda f,d:petik(f,d,1,.7,.992),PR,0,[2,6,10,14],.40,.4,69,1.3); s.kunci('akor',orgen,PR,0,[(2,1),(3,1),(6,1),(10,1),(11,1),(14,1)],.20,-.35,64); s.bas(PR,0,[(0,0,3),(4,1,2),(6,'5',2),(8,'8',3),(12,'5',2),(14,1,2)],.95); s.arp('hias',marimba,PR,0,[0,None,2,None,1,None,3,2],.20,.6,72)
    s.pola('dram',bdr,'9.....5.8.......',0,32,.8); s.pola('dram',snr,'....6.......7...',0,32,.45); s.pola('dram',topi,'..8...8...8...8.',0,32,.22,.3); s.pola('dram',kocok,'5353535353535353',0,32,.28,-.4); s.pola('kdg',lambda:tom(300,1,.2),'...5..6....5.67.',0,32,.42,.45); s.pola('kdg',lambda:tom(210,1,.25),'......4...6.....',0,32,.42,.3)
    for b in(7,15,23,31): s.pola('kdg',lambda:tom(180,1,.3),'........7.7.8.8.',b,1,.7); 
    for b in(0,16): s.p.t('dram',simbal(),b*16*s.d,.38,-.2)
    s.campur(dict(mel=(1,.22),hias=(.8,.25),akor=(.62,.14),bas=(.85,0),kdg=(.7,.14),dram=(.85,.05)),'pantai',gm=1.3)
def malam():
    s=Lagu(150,32); A=['Em','C','D','Bm','Em','C','D','D']; B=['C','D','Em','G','Am','C','D','B7']; PR=A+A+B+B
    mA='e5/3 g5/3 b5/2 a5/3 g5/3 f#5/2 | g5/3 e5/3 c5/2 e5/6 d5/2 | f#5/3 a5/3 d6/2 c6/3 b5/3 a5/2 | b5/8 f#5/4 a5/4 | e6/3 d6/3 b5/2 g5/3 a5/3 b5/2 | c6/3 b5/3 g5/2 e5/6 g5/2 | a5/3 b5/3 d6/2 f#6/3 e6/3 d6/2 | e6/12 -/4'
    mB='c6/4 b5/2 g5/2 e6/6 d6/2 | d6/4 a5/4 f#6/6 e6/2 | e6/4 b5/4 g6/6 f#6/2 | g6/4 d6/4 b5/8 | c6/4 e6/4 a6/6 g6/2 | g6/4 e6/4 c6/8 | a6/3 g6/3 f#6/2 d6/3 e6/3 f#6/2 | b5/2 d#6/2 f#6/2 a6/2 b6/8'
    s.mel('mel',supersaw,mA,8,.55); s.mel('mel',supersaw,mB,16,.58); s.mel('hias',nadi,mB,24,.55,.25); s.mel('mel',supersaw,mB,24,.52,-.1); s.mel('hias',nadi,mA,0,.42,.2)
    s.arp('akor',lambda f,d:nadi(f,d,1,.5),PR,0,[0,1,2,3,2,1,4,2],.30,.55,70); s.arp('akor',lambda f,d:lonceng(f,.5,.6),PR,16,[4,None,None,3,None,None,2,None],.22,.4,76); s.kunci('akor',supersaw,PR,0,[(0,15)],.20,0,60,sebar=1.,fc=1300,a=.05)
    s.bas(PR,0,[(l,0 if l%4 else 0,1) if l%4!=2 else (l,'8',1) for l in range(16)],.8,'synth',0); s.pola('dram',lambda:bdr(1,50,.30,.5),'9...9...9...9...',0,32,.98); s.pola('dram',lambda:snr(1,180,.32,.14),'....9.......9...',0,32,.62); s.pola('dram',tepuk,'....7.......7..2',0,32,.42,.1); s.pola('dram',topi,'..9...9...9...9.',0,32,.30,.2); s.pola('dram',topi,'3.3.3.3.3.3.3.3.',0,32,.16,-.3)
    for b in(7,15,23,31): s.pola('dram',lambda:snr(1,190,.2),'........5.6.7788',b,1,.55); s.pola('kdg',lambda:tom(90,1,.4),'....7..7........',b,1,.8)
    for b in(0,8,16,24): s.p.t('dram',simbal(1,2.),b*16*s.d,.45,0)
    s.campur(dict(mel=(.95,.22),hias=(.62,.28),akor=(.70,.25),bas=(.78,0),dram=(.92,.05),kdg=(.8,.2)),'malam',gm=2.,duk=s.dukung([0,4,8,12]))
def sawah():
    s=Lagu(130,32,.06); PR=['C','C','F','G','C','C','G','C']; B=['Am','C','Dm','F','C','F','G','C']; P4=PR+PR+B+B
    mA='g5/2 c6/2 b5/2 g5/2 f5/2 e5/2 f5/2 g5/2 | c6/4 b5/2 g5/2 b5/6 -/2 | e6/2 f6/2 e6/2 c6/2 b5/2 g5/2 b5/2 c6/2 | g5/4 f5/2 e5/2 g5/6 -/2 | c6/2 b5/2 c6/2 e6/2 f6/3 e6 c6/2 b5/2 | g5/2 b5/2 c6/2 b5/2 g5/4 f5/4 | e5/2 f5/2 g5/2 b5/2 c6/2 b5/2 g5/2 f5/2 | e5/3 f5 g5/2 b5/2 c6/6 -/2'
    mB='e5/3 g5 a5/4 c6/4 a5/2 g5/2 | e5/4 d5/2 e5/2 g5/8 | a5/3 c6 d6/4 e6/4 d6/2 c6/2 | a5/4 g5/2 a5/2 c6/8 | e6/3 d6 c6/4 d6/4 c6/2 a5/2 | g5/4 a5/2 c6/2 a5/4 g5/4 | e5/2 g5/2 a5/2 c6/2 d6/2 c6/2 a5/2 g5/2 | c6/12 -/4'
    s.mel('mel',angklung,mA,0,.62,.1,ikat=.98); s.mel('mel',angklung,mA,8,.55,.2,ikat=.98); s.mel('hias',suling,mA,8,.46,-.15,luncur=True); s.mel('mel',suling,mB,16,.60,0,luncur=True); s.mel('hias',angklung,mB,16,.30,.35,-1,ikat=.98); s.mel('mel',suling,mB,24,.56,-.1,luncur=True); s.mel('hias',angklung,mB,24,.50,.25,ikat=.98)
    cal='c5 g5 e5 g5 b4 g5 e5 f5 c5 g5 e5 g5 b4 f5 e5 g5'; [s.mel('akor',gambang,cal,b,.42,-.4) for b in range(16)]; s.arp('akor',gambang,B+B,16,[0,2,1,2,3,2,1,2],.42,.45,66)
    s.bas(P4,0,[(0,0,4),(6,'5',2),(8,0,3),(12,'5',2),(14,'8',2)],.8,'petik'); s.pola('kdg',dut,'8.....6.9.......8.....6.9...5.7.',0,16,.9); s.pola('kdg',lambda:tung(1,262),'...6.5.....6.5.6...6.5.....7.6.5',0,16,.62,.2); s.pola('kdg',tak,'..6....5..6...4...6....5..6..6.7',0,16,.52,.3); s.pola('kdg',ket,'.3.3.3.3.3.3.3.3',0,32,.28,-.3); s.pola('dram',kocok,'4.6.4.6.4.6.4.6.',0,32,.3,.4); s.pola('dram',bdr,'7.......7.......',0,32,.5)
    for b in range(0,32,4): s.p.t('gong',gong(65.4),b*16*s.d,.62)
    for b in range(2,32,4): s.p.t('gong',gong(98,1,2),b*16*s.d,.30,.3)
    for b in(7,15,23,31): s.pola('kdg',lambda:tung(1,262),'........67.7899.',b,1,.75,.1)
    s.campur(dict(mel=(1,.26),hias=(.72,.26),akor=(.62,.16),bas=(.72,0),kdg=(.88,.12),dram=(.8,.05),gong=(.75,.2)),'sawah',gm=1.5)
def geni():
    s=Lagu(158,32); A=['D5','D5','Eb5','D5','D5','Bb5','C5','D5']; B=['Dm','Bb','C','Dm','Gm','Bb','A','A']; PR=A+A+B+A
    mA='d5/4 eb5/2 f#5/2 g5/4 f#5/2 eb5/2 | d5/8 a4/4 d5/4 | a5/4 bb5/2 a5/2 g5/4 f#5/4 | eb5/8 f#5/4 g5/4 | a5/4 c6/2 bb5/2 a5/4 g5/4 | f5/4 g5/2 a5/2 bb5/8 | a5/2 g5/2 f#5/2 eb5/2 g5/2 f#5/2 eb5/2 c5/2 | d5/12 -/4'
    mB='d5/8 f5/4 a5/4 | bb5/8 a5/4 f5/4 | g5/8 c6/4 bb5/4 | a5/12 f5/4 | bb5/8 d6/8 | d6/4 c6/4 bb5/4 a5/4 | a5/8 c#6/8 | e6/8 a5/8'
    s.mel('mel',tiup,mA,8,.72,.05); s.mel('hias',bonang,mA,8,.30,-.3); s.mel('mel',paduan,mB,16,.55); s.mel('hias',tiup,mB,16,.34,.2,-1); s.mel('mel',tiup,mA,24,.72,-.05); s.mel('hias',gesek,mA,24,.40,.3,1)
    rif='d3 d3 - d3 - d3 eb3/2 d3 d3 - d3 f#3/2 eb3/2 | d3 d3 - d3 - d3 g3/2 f#3/2 eb3/2 d3/4'
    def gt(f,d): return gitar([f,f*1.4983,f*2],d,1,1 if d<.12 else 0)
    for b in list(range(0,16,2))+list(range(24,32,2)): s.mel('git',gt,rif,b,.55,-.35); s.mel('git',gt,rif,b,.50,.38)
    for b,c in enumerate(B): s.p.t('git',gt(hz(akor(c,38)[0]),s.d*15),(16+b)*16*s.d,.42,-.3); s.p.t('git',gt(hz(akor(c,38)[0]),s.d*15),(16+b)*16*s.d,.42,.3)
    bn='d5 a5 g5 a5 d6 a5 g5 d5 d5 g5 a5 g5 d6 a5 g5 a4'; [s.mel('akor',bonang,bn,b,.26,.35 if b%2 else -.35) for b in range(32)]
    s.bas(PR,0,[(l,0,1) for l in range(0,16) if l%4!=3],.75,'synth'); s.pola('dram',lambda:bdr(1,46,.34,.6),'9..7..9...7.9...',0,16,1.); s.pola('dram',lambda:bdr(1,46,.34,.6),'9.......9.......',16,8,1.); s.pola('dram',lambda:bdr(1,46,.34,.6),'9..7..9...7.9...',24,8,1.); s.pola('dram',lambda:snr(1,175,.3,.13),'....9.......9..4',0,16,.7); s.pola('dram',lambda:snr(1,175,.3,.13),'........9.......',16,8,.75); s.pola('dram',lambda:snr(1,175,.3,.13),'....9.......9..4',24,8,.7); s.pola('dram',topi,'7.5.7.5.7.5.7.5.',0,32,.26,.3)
    s.pola('kdg',lambda:tom(74,1,.5),'9..7..7.9.7.7...',0,32,.6,-.2); s.pola('kdg',lambda:tom(104,1,.4),'......6....6..88',0,32,.5,.3)
    for b in range(0,32,4): s.p.t('gong',gong(55),b*16*s.d,.6); s.p.t('dram',simbal(1,2.),b*16*s.d,.38,.2)
    for b in(15,23): s.pola('dram',lambda:snr(1,190,.2),'4455667788889999',b,1,.6)
    s.campur(dict(mel=(.95,.24),hias=(.6,.26),git=(.70,.08),akor=(.6,.25),bas=(.66,0),dram=(.95,.06),kdg=(.75,.2),gong=(.7,.25)),'geni',gm=2.)
def hutan():
    s=Lagu(134,32,.16); A=['Cm','Cm','Fm','G7','Cm','Ab','G7','Cm']; B=['Ab','Eb','Fm','Cm','Db','Ab','G7','G7']; PR=A+A+B+A
    mA='g5/6 ab5/2 g5/4 eb5/4 | c5/4 eb5/4 g5/8 | f5/4 ab5/4 c6/8 | b5/6 c6/2 b5/2 ab5/2 g5/4 | eb5/6 f5/2 g5/4 c6/4 | c6/6 d6/2 eb6/4 c6/4 | d6/2 b5/2 ab5/2 g5/2 f5/4 d5/4 | c5/12 -/4'
    mB='eb6/6 d6/2 c6/4 ab5/4 | bb5/8 g5/8 | ab5/4 g5/2 f5/2 c6/4 ab5/4 | g5/12 -/4 | f5/4 ab5/4 db6/6 c6/2 | c6/4 ab5/4 eb6/8 | d6/3 eb6 d6/2 b5/2 ab5/2 g5/2 f5/2 d5/2 | g5/4 b5/4 d6/4 f6/4'
    x='c6 b5 c6 g5 eb5 g5 c6/2 -/8 | c6 b5 c6 g5 eb5 g5 eb6 d6 c6/2 -/6 | f5 g5 ab5 c6 ab5 c6 f6/2 -/8 | g5 ab5 b5 d6 b5 ab5 g5 f5 d5/2 -/6'
    s.mel('mel',teremin,mA,0,.50,.1,luncur=True); s.mel('mel',teremin,mA,8,.44,.1,luncur=True); s.mel('hias',lambda f,d:petik(f,min(d,.3),1,.5,.985),mA,8,.55,-.25,-1); s.mel('mel',paduan,mB,16,.52); s.mel('hias',kotakm,mB,16,.42,.3,1); s.mel('mel',teremin,mA,24,.46,.1,luncur=True); s.mel('hias',gesek,mA,24,.34,-.3,-1)
    for b in(0,4,8,12,24,28): s.mel('hias',tulang,x,b,.42,.45)
    s.kunci('akor',lambda f,d:petik(f,.22,1,.45,.98),PR,0,[4,12],.55,-.2,62,1); s.kunci('akor',orgen,B,16,[(0,7),(8,7)],.22,.2,60); s.bas(PR,0,[(0,0,3),(8,'-5',3)],1.,'petik'); s.pola('dram',lambda:bdr(1,52,.3,.2),'8.......7.......',0,32,.7); s.pola('dram',lambda:snr(1,210,.12,.04),'....5..3....5.35',0,32,.42); s.pola('kdg',lambda:tulang(900+300*R.rand(),.12),'..5..4..6..4.5.4',0,32,.30,.5); s.pola('dram',kocok,'..4...4...4...4.',0,32,.3,-.4)
    for b in range(0,32,8): s.p.t('gong',gong(49),b*16*s.d,.62); s.p.t('gong',lonceng(hz(nada('c4')),3),b*16*s.d,.28,-.3)
    for b in(7,15,31): s.pola('kdg',lambda:tom(82,1,.5),'........7.7.8.9.',b,1,.8)
    s.campur(dict(mel=(.9,.36),hias=(.72,.30),akor=(.62,.2),bas=(.85,.03),dram=(.85,.1),kdg=(.6,.25),gong=(.75,.3)),'hutan',gm=2.6,cerah=4200)
def meja():
    s=Lagu(144,32,.08); A=['G','C','D7','G','Em','A7','D7','D7']; B=['C','D','Bm','Em','Am','D7','G','G']; PR=A+A+B+A
    mA='g5/2 b5 b5 d6/2 b5/2 g5/2 b5/2 a5/2 g5/2 | e5/2 g5 g5 c6/2 g5/2 e5/4 -/4 | f#5/2 a5 a5 d6/2 c6/2 b5/2 a5/2 f#5/2 a5/2 | g5/2 d5/2 b4/2 d5/2 g5/4 -/4 | e6/2 d6 b5 g5/2 b5/2 e6/2 d6/2 b5/2 g5/2 | c#6/2 a5 a5 e5/2 a5/2 c#6/4 -/4 | d6/2 c6/2 b5/2 a5/2 f#5/2 g5/2 a5/2 b5/2 | a5/2 f#5/2 d5/2 f#5/2 a5/4 d6/4'
    mB='e6/6 d6/2 c6/4 g5/4 | f#5/4 a5/4 d6/8 | d6/6 c#6/2 b5/4 f#5/4 | g5/4 b5/4 e6/8 | c6/4 e6/4 a6/4 g6/2 e6/2 | f#6/4 d6/4 c6/4 a5/4 | b5/4 d6/4 g6/8 | g6/12 -/4'
    s.mel('mel',kotakm,mA,0,.62,.1); s.mel('mel',marimba,mA,8,.60,.1); s.mel('hias',lambda f,d:nadi(f,d,1,.125),mA,8,.42,-.3); s.mel('mel',siul,mB,16,.42,0,luncur=True); s.mel('hias',kotakm,mB,16,.30,.35,1); s.mel('mel',marimba,mA,24,.55,.1); s.mel('hias',tiup,mA,24,.34,-.25,-1); s.mel('hias',lambda f,d:nadi(f,d,1,.125),mA,24,.30,.3,1)
    s.kunci('akor',lambda f,d:petik(f,.25,1,.6,.985),PR,0,[4,6,12,14],.46,-.35,67,1); s.kunci('akor',rhodes,PR,0,[(0,3),(8,3)],.22,.3,62); s.bas(PR,0,[(0,0,2),(4,'5',2),(8,0,2),(10,1,2),(12,'5',2),(14,'6',2)],.9); s.pola('dram',bdr,'9.....6.9.......',0,32,.75); s.pola('dram',snr,'....7.......7..3',0,32,.42); s.pola('dram',tepuk,'....5.......6...',0,32,.32,.2); s.pola('dram',topi,'5.6.5.6.5.6.5.6.',0,32,.17,.3)
    s.pola('kdg',lambda:modal(1500,.12,[(1,1,.03),(2.6,.5,.02)],.4),'..6..5..7..5.6..',0,32,.34,.5); s.pola('kdg',lambda:modal(980,.14,[(1,1,.035),(2.4,.4,.02)],.4),'......5....6....',0,32,.34,-.5)
    for b in(7,15,23,31): s.pola('dram',lambda:snr(1,220,.14,.05),'........5.6.7.88',b,1,.5)
    s.campur(dict(mel=(1,.20),hias=(.66,.20),akor=(.62,.12),bas=(.85,0),dram=(.88,.05),kdg=(.7,.15)),'meja',gm=1.1)
def awan():
    s=Lagu(152,32); A=['D','A','Bm','G','D','G','A','A']; B=['G','A','F#m','Bm','G','A','D','D']; PR=A+A+B+B
    mA='f#5/4 a5/4 d6/6 c#6/2 | e6/4 c#6/4 a5/8 | b5/4 d6/4 f#6/6 e6/2 | d6/4 b5/4 g5/8 | a5/4 d6/4 f#6/4 a6/4 | g6/4 e6/4 b5/4 d6/4 | c#6/3 d6/3 e6/2 g6/4 f#6/2 e6/2 | e6/8 a5/8'
    mB='b5/3 d6/3 g6/2 f#6/4 d6/4 | c#6/3 e6/3 a6/2 g6/4 e6/4 | f#6/4 c#6/4 a5/4 c#6/4 | d6/8 f#6/8 | g6/3 f#6/3 d6/2 b5/4 d6/4 | a6/3 g6/3 e6/2 c#6/4 e6/4 | f#6/8 a6/8 | d6/12 -/4'
    s.mel('mel',lonceng,mA,0,.50,.1); s.mel('hias',gesek,mA,0,.40,-.2,-1); s.mel('mel',gesek,mA,8,.58); s.mel('hias',lonceng,mA,8,.26,.3,1); s.mel('mel',supersaw,mB,16,.46); s.mel('hias',paduan,mB,16,.40,.1); s.mel('mel',supersaw,mB,24,.42,-.1); s.mel('hias',tiup,mB,24,.40,.2,-1); s.mel('hias',lonceng,mB,24,.26,.3)
    s.arp('akor',lambda f,d:petik(f,.5,1,.6),PR,0,[0,1,2,3,4,3,2,1],.42,.6,69); s.kunci('akor',paduan,PR,0,[(0,15)],.16,0,64,sebar=1.2); s.kunci('akor',gesek,PR,0,[(0,15)],.16,0,57,sebar=1.4)
    s.bas(PR,0,[(0,0,3),(3,0,1),(6,0,2),(8,'8',2),(11,0,1),(12,'5',2),(14,'8',2)],.8,'synth'); s.pola('dram',lambda:bdr(1,50,.3,.4),'9...9...9...9...',0,32,.9); s.pola('dram',lambda:snr(1,185,.26,.11),'....8.......8...',0,32,.5); s.pola('dram',tepuk,'....7.......7...',0,32,.36,-.1); s.pola('dram',topi,'..8...8...8...8.',0,32,.26,.25); s.pola('dram',kocok,'3535353535353535',0,32,.2,-.4)
    for b in(7,15,23,31): s.pola('dram',lambda:snr(1,200,.18),'........55667788',b,1,.5)
    for b in(0,8,16,24): s.p.t('dram',simbal(1,2.2),b*16*s.d,.42,0)
    s.campur(dict(mel=(.95,.30),hias=(.66,.32),akor=(.72,.28),bas=(.66,0),dram=(.86,.05)),'awan',gm=2.3,duk=s.dukung([0,4,8,12],.42))
def menu():
    s=Lagu(98,16,.22); PR=['Fmaj7','Dm7','Gm7','C7','Am7','Dm7','Gm7','C7']*2
    m1='-/4 c5/2 e5/2 a5/6 g5/2 | f5/3 e5 d5/4 a4/4 -/4 | -/4 bb4/2 d5/2 f5/4 g5/2 a5/2 | g5/10 -/6 | -/4 c6/3 b5 a5/4 e5/4 | f5/4 a5/2 f5/2 d5/6 -/2 | bb5/3 a5 g5/2 f5/2 d5/4 f5/2 g5/2 | e5/10 -/6'
    s.mel('mel',suling,m1,0,.50,.1,luncur=True); s.mel('mel',kotakm,m1,8,.44,.2,1); s.kunci('akor',rhodes,PR,0,[(0,5),(6,3),(11,4)],.42,-.15,62); s.arp('akor',lambda f,d:petik(f,.9,1,.45),PR,0,[None,0,None,2,None,3,None,1],.30,.4,67); s.bas(PR,0,[(0,0,5),(6,'5',2),(8,0,4),(14,'5',2)],.9); s.pola('dram',lambda:bdr(1,48,.3,.12),'8......5.7......',0,16,.62); s.pola('dram',ket,'....5.......5..2',0,16,.55,.1); s.pola('dram',kocok,'5.3.5.3.5.3.5.3.',0,16,.24,.35); s.pola('kdg',lambda:tung(1,220),'..........4..5..',0,16,.4,-.3)
    s.campur(dict(mel=(1,.32),akor=(.75,.2),bas=(.8,0),dram=(.8,.06),kdg=(.7,.15)),'menu',rms=-18,gm=1.7,cerah=4200)
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
