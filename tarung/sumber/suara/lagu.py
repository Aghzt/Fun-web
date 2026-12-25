# lagu.py [panggung|kota|candi|karang|badai|menu ...] : musik Tarung Senja. Alat musiknya milik Balap Senja (balap-senja/sumber/suara).
import sys,os; sys.dont_write_bytecode=True; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../balap-senja/sumber/suara'))
import musik; from musik import *; from alat import *
musik.O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../aset/')
def bdrk(v=1): return bdr(v,46,.34,.45)
def besar(v=1,f=70): t=T(.7); return (np.sin(fase(f*(1+.9*np.exp(-t/.035))))*np.exp(-t/.22)+.35*bp(desis(len(t)),180,1400)*np.exp(-t/.03)+.2*np.sin(2*PI*f*2.3*t)*np.exp(-t/.09))*np.minimum(1,(.7-t)/.05)*v # tambur besar
def gt(f,d): return gitar([f,f*1.4983,f*2],d,1,1 if d<.13 else 0)
def panggung(): # koplo malam pertandingan: kendang rapat, suling dan terompet bersahutan
    s=Lagu(148,32); A=['Dm','Dm','Gm','A7','Dm','Bb','A7','Dm']; B=['F','C','Gm','Dm','Bb','C','A7','A7']; C=['Dm','C','Bb','A7']; PR=C+C+A+A+B
    mA='d5/2 f5/2 a5/3 g5 f5/2 e5/2 d5/4 | d5/2 f5/2 a5/3 bb5 a5/2 g5/2 a5/4 | bb5/2 bb5/2 d6/3 c6 bb5/2 a5/2 g5/4 | a5/2 a5 g5 f5/2 e5/2 c#5/4 e5/4 | d5/2 f5/2 a5/3 g5 a5/2 bb5/2 c6/4 | d6/3 c6 bb5/2 a5/2 bb5/4 g5/4 | a5/2 bb5 a5 g5/2 f5/2 e5/2 f5 e5 c#5/4 | d5/6 -/2 a5 bb5 c#6 d6 e6 d6 c#6 a5'
    mB='c6/4 a5/2 c6/2 f6/4 e6/2 d6/2 | e6/3 d6 c6/2 g5/2 c6/6 -/2 | bb5/4 g5/2 bb5/2 d6/4 c6/2 bb5/2 | a5/3 g5 f5/2 d5/2 a5/6 -/2 | bb5/2 bb5/2 d6/2 f6/2 e6/2 d6/2 c6/2 d6/2 | e6/2 e6/2 c6/2 e6/2 g6/4 f6/2 e6/2 | c#6/3 d6 e6/2 g6/2 f6/2 e6/2 c#6/2 a5/2 | a5/4 c#6/4 e6/2 g6/2 a6/4'
    rf='d4/2 d4 f4/2 d4 a4/2 g4/2 f4/2 d4/4 | c4/2 c4 e4/2 c4 g4/2 f4/2 e4/2 c4/4 | bb3/2 bb3 d4/2 bb3 f4/2 e4/2 d4/2 bb3/4 | a3/2 a3 c#4/2 a3 e4/2 g4/2 e4/2 c#4/4'
    for b in(0,4): s.mel('mel',tiup,rf,b,.80,-.1); s.mel('git',gt,rf,b,.34,.35,-1)
    s.mel('mel',suling,'-/8 a5 bb5 c#6 d6 e6/2 a5/2 | -/8 g5 a5 bb5 c6 e6/2 c6/2 | -/8 f5 g5 a5 bb5 d6/2 bb5/2 | -/4 a5 bb5 c#6 e6 g6 e6 c#6 bb5 a5 g5 e5 c#5',4,.58,.2,luncur=True)
    s.mel('mel',suling,mA,8,.60,.1,luncur=True); s.mel('hias',tiup,mA,8,.26,-.3,-1); s.mel('mel',tiup,mA,16,.66,-.05); s.mel('hias',suling,mA,16,.40,.25,luncur=True); s.mel('mel',suling,mB,24,.62,.05,luncur=True); s.mel('hias',tiup,mB,24,.52,-.2,-1)
    s.kunci('akor',orgen,PR,0,[2,6,10,14],.38,.3,62,1.3); s.kunci('akor',gt,PR,8,[],0) if 0 else None; s.arp('akor',lambda f,d:petik(f,.4,1,.65),PR,0,[None,0,None,2,None,1,3,2],.24,.5,69)
    s.bas(PR,0,[(0,0,2),(3,0,1),(4,'5',2),(6,0,2),(8,'8',2),(10,'5',2),(12,0,2),(14,'-1',2)],.95,'petik')
    s.pola('kdg',dut,'9..7..8.9..7.89.',0,32,.92); s.pola('kdg',lambda:tung(),'..6..6....6..6..',0,32,.62,.2); s.pola('kdg',tak,'.5..6.7..5.67..6',0,32,.55,.3); s.pola('kdg',ket,'4.4.4.4.4.4.4.4.',0,32,.30,-.2)
    s.pola('dram',bdrk,'9...8...9...8...',0,32,.74); s.pola('dram',snr,'....8.......8.4.',0,32,.48); s.pola('dram',topi,'5.7.5.7.5.7.5.7.',0,32,.18,.35); s.pola('dram',kocok,'2424242424242424',0,32,.2,-.4)
    for b in(7,15,23,31): s.pola('kdg',tung,'........5.67899.',b,1,.8,.1); s.pola('dram',lambda:besar(1,80),'............8.9.',b,1,.7)
    for b in(0,8,16,24): s.p.t('dram',simbal(1,1.8),b*16*s.d,.45,.2); s.p.t('kdg',gong(62,1,3.),b*16*s.d,.40)
    s.campur(dict(mel=(1,.28),hias=(.62,.24),akor=(.5,.14),git=(.42,.08),bas=(.80,0),kdg=(.98,.10),dram=(.95,.05)),'panggung',rms=-16)
def kota(): # atap di malam hari: synth lebar dan dentum empat ketukan
    s=Lagu(140,32); A=['Cm','Ab','Eb','Bb','Cm','Ab','Fm','G7']; B=['Ab','Bb','Cm','Cm','Ab','Bb','G7','G7']; PR=A+A+B+A
    mA='c5/2 eb5/2 g5/4 f5/2 eb5/2 g5/4 | ab5/3 g5/3 eb5/2 c5/6 -/2 | g5/2 bb5/2 eb6/4 d6/2 bb5/2 g5/4 | f5/3 g5/3 bb5/2 f5/6 -/2 | c6/3 bb5/3 g5/2 eb5/2 f5/2 g5/4 | ab5/2 c6/2 eb6/4 d6/2 c6/2 ab5/4 | f5/2 ab5/2 c6/2 f6/2 eb6/2 d6/2 c6/2 ab5/2 | b5/4 d6/4 g6/6 -/2'
    mB='eb6/6 d6/2 c6/4 ab5/4 | d6/6 c6/2 bb5/4 f5/4 | c6/3 d6/3 eb6/2 g6/8 | f6/3 eb6/3 d6/2 c6/8 | ab5/2 c6/2 eb6/2 ab6/2 g6/4 eb6/4 | f6/2 d6/2 bb5/2 f6/2 eb6/4 d6/4 | d6/3 b5/3 g5/2 f6/3 d6/3 b5/2 | g5/4 b5/4 d6/4 g6/4'
    s.mel('hias',nadi,mA,0,.44,.2); s.mel('mel',supersaw,mA,8,.56); s.mel('mel',supersaw,mB,16,.54); s.mel('hias',paduan,mB,16,.36,.15); s.mel('mel',supersaw,mA,24,.54,-.1); s.mel('hias',lonceng,mA,24,.24,.3,1)
    rf='c3 c3 - c3 - c3 eb3 c3 - c3 - c3 g3/2 f3/2 | ab2 ab2 - ab2 - ab2 c3 ab2 - ab2 - ab2 eb3/2 c3/2 | eb3 eb3 - eb3 - eb3 g3 eb3 - eb3 - eb3 bb3/2 g3/2 | bb2 bb2 - bb2 - bb2 d3 bb2 - bb2 - bb2 f3/2 d3/2'
    for b in(0,4,24): s.mel('git',gt,rf,b,.40,-.35); s.mel('git',gt,rf,b,.38,.38)
    s.arp('akor',lambda f,d:nadi(f,d,1,.5),PR,0,[0,2,1,3,2,4,3,1],.28,.55,70); s.kunci('akor',supersaw,PR,8,[(0,15)] ,.17,0,60,sebar=1.,fc=1200,a=.05)
    s.bas(PR,0,[(l,0,1) if l%4!=2 else (l,'8',1) for l in range(16)],.78,'synth',0); s.pola('dram',bdrk,'9...9...9...9...',0,32,.98); s.pola('dram',lambda:snr(1,180,.32,.13),'....9.......9..3',0,32,.60); s.pola('dram',tepuk,'....7.......7...',0,32,.40,.1); s.pola('dram',topi,'..9...9...9...9.',0,32,.28,.2); s.pola('dram',topi,'3.3.3.3.3.3.3.3.',0,32,.15,-.3)
    for b in(7,15,23,31): s.pola('dram',lambda:snr(1,190,.2),'........5.6.7788',b,1,.55); s.pola('kdg',besar,'9.....9.........',b,1,.8)
    for b in(0,8,16,24): s.p.t('dram',simbal(1,2.),b*16*s.d,.45,0)
    s.campur(dict(mel=(.95,.22),hias=(.60,.28),git=(.46,.08),akor=(.66,.24),bas=(.78,0),dram=(.94,.05),kdg=(.8,.2)),'kota',rms=-16,gm=1.9,duk=s.dukung([0,4,8,12]))
def candi(): # gamelan perang: bonang, gambang, tambur besar, gong
    s=Lagu(124,32,.03); A=['D5','D5','Eb','D5','Gm','Gm','Eb','D5']; B=['Bb','F','Gm','D5','Eb','Bb','Eb','A5']; PR=A+A+B+A
    mA='d5/2 eb5/2 g5/4 a5/2 g5/2 eb5/4 | d5/3 eb5 d5/2 a4/2 d5/6 -/2 | bb5/4 a5/2 g5/2 eb5/4 g5/4 | a5/3 bb5 a5/2 g5/2 a5/6 -/2 | d6/4 bb5/2 a5/2 g5/4 a5/4 | bb5/2 a5/2 g5/2 eb5/2 g5/6 -/2 | eb5/2 g5/2 bb5/2 a5/2 g5/2 eb5/2 g5/2 eb5/2 | d5/8 -/4 a5 bb5 a5 g5'
    mB='d6/3 eb6 d6/2 bb5/2 f5/4 bb5/4 | c6/4 a5/4 f5/6 g5/2 | bb5/2 d6/2 g6/4 f6/2 d6/2 bb5/4 | a5/3 bb5/3 a5/2 d6/6 -/2 | eb6/4 d6/2 bb5/2 g5/4 bb5/4 | d6/2 c6/2 bb5/2 a5/2 f5/6 -/2 | g5/2 a5/2 bb5/2 d6/2 eb6/2 d6/2 bb5/2 g5/2 | a5/6 g5/2 e5/2 a5/2 e6/4'
    s.mel('mel',bonang,mA,0,.62,.1); s.mel('mel',suling,mA,8,.62,-.05,luncur=True); s.mel('hias',bonang,mA,8,.34,.3); s.mel('mel',tiup,mB,16,.66,.05); s.mel('hias',suling,mB,16,.44,-.25,luncur=True); s.mel('mel',tiup,mA,24,.60,.1); s.mel('hias',paduan,mA,24,.44,0); s.mel('hias',bonang,mA,24,.24,.35,1)
    im='d5 a5 g5 a5 eb5 a5 g5 d6 d5 a5 bb5 a5 g5 eb5 g5 a5'; [s.mel('akor',gambang,im,b,.34,.4 if b%2 else -.4) for b in range(32)]; s.kunci('akor',gesek,PR,8,[(0,15)],.16,0,57,sebar=1.3)
    s.bas(PR,0,[(0,0,3),(4,0,2),(6,'5',2),(8,0,3),(12,'8',2),(14,'5',2)],.85); s.pola('dram',besar,'9.....7.8..7....',0,32,.95); s.pola('dram',lambda:besar(1,104),'...6....5....787',0,32,.62,.3); s.pola('kdg',dut,'8..6..7.8..6..7.',0,32,.62,-.1); s.pola('kdg',tak,'..6.5..6..6.5.66',0,32,.46,.25); s.pola('dram',kocok,'4242424242424242',0,32,.24,-.4); s.pola('dram',ket,'....7.......7..4',0,32,.55,.15)
    for b in range(0,32,4): s.p.t('kdg',gong(55 if b%8 else 49,1,4.),b*16*s.d,.62)
    for b in(7,15,23,31): s.pola('dram',besar,'8..8..8.8.8.9999',b,1,.75)
    s.campur(dict(mel=(1,.30),hias=(.68,.30),akor=(.62,.20),bas=(.72,0),kdg=(.86,.16),dram=(.98,.12)),'candi',rms=-16,gm=2.2)
def karang(): # bawah laut: lonceng, siulan, dan ketukan yang mengapung
    s=Lagu(118,32); A=['Dmaj7','Bm7','Gmaj7','A','Dmaj7','F#m','Gmaj7','A']; B=['Gmaj7','A','F#m','Bm','Em','A','Dmaj7','D']; PR=A+A+B+A
    mA='f#5/4 a5/4 c#6/4 b5/2 a5/2 | b5/6 a5/2 f#5/6 -/2 | g5/4 b5/4 d6/4 c#6/2 b5/2 | a5/12 -/4 | f#6/4 e6/2 d6/2 c#6/4 a5/4 | c#6/6 b5/2 a5/4 f#5/4 | b5/3 c#6/3 d6/2 e6/3 d6/3 b5/2 | c#6/8 e6/4 a6/4'
    mB='d6/4 b5/2 d6/2 g6/4 f#6/4 | e6/6 c#6/2 a5/6 -/2 | c#6/4 a5/2 c#6/2 f#6/4 e6/4 | d6/6 b5/2 f#5/6 -/2 | g5/2 b5/2 e6/4 d6/2 b5/2 g5/4 | a5/2 c#6/2 e6/4 g6/2 e6/2 c#6/4 | f#6/8 e6/4 d6/4 | d6/12 -/4'
    s.mel('mel',lonceng,mA,0,.46,.1); s.mel('mel',siul,mA,8,.44,0,luncur=True); s.mel('hias',lonceng,mA,8,.22,.35,1); s.mel('mel',gesek,mB,16,.60); s.mel('hias',siul,mB,16,.26,.2); s.mel('mel',supersaw,mA,24,.40,-.05); s.mel('hias',lonceng,mA,24,.30,.3)
    s.arp('akor',lambda f,d:marimba(f,.6),PR,0,[0,2,1,3,4,3,2,1],.40,.6,69); s.kunci('akor',paduan,PR,0,[(0,15)],.16,0,64,sebar=1.2); s.kunci('akor',rhodes,PR,0,[(0,6),(6,4),(10,6)],.26,-.2,62)
    s.bas(PR,0,[(0,0,3),(3,0,1),(6,0,2),(8,'8',2),(10,0,2),(13,'5',1),(14,'8',2)],.82,'synth'); s.pola('dram',bdrk,'9.....7.9.......',0,32,.86); s.pola('dram',lambda:snr(1,180,.3,.12),'....8.......8...',0,32,.46); s.pola('dram',tepuk,'....5.......5..3',0,32,.3,-.1); s.pola('dram',kocok,'5353535353535353',0,32,.24,-.4); s.pola('kdg',lambda:tung(1,300),'...6..5....6..5.',0,32,.36,.4); s.pola('kdg',lambda:tung(1,210),'......4....4....',0,32,.36,-.35)
    for b in(7,15,23,31): s.pola('dram',lambda:tom(150,1,.3),'........6.6.7.88',b,1,.55)
    for b in(0,8,16,24): s.p.t('dram',simbal(1,2.4),b*16*s.d,.36,0)
    s.campur(dict(mel=(.95,.36),hias=(.64,.36),akor=(.72,.30),bas=(.72,0),kdg=(.8,.24),dram=(.88,.08)),'karang',rms=-16.5,gm=2.4,duk=s.dukung([0,6,8],.35))
def badai(): # babak penentuan: gitar, paduan suara, dram cepat
    s=Lagu(164,32); A=['Bm','Bm','G','A','Bm','Bm','Em','F#7']; B=['G','A','Bm','Bm','G','A','F#7','F#7']; PR=A+A+B+A
    mA='b4/2 d5/2 f#5/4 e5/2 d5/2 f#5/4 | b5/3 a5/3 f#5/2 d5/6 -/2 | g5/2 b5/2 d6/4 c#6/2 b5/2 g5/4 | a5/3 b5/3 c#6/2 a5/6 -/2 | d6/3 c#6/3 b5/2 f#5/4 b5/4 | d6/2 c#6/2 b5/2 a5/2 f#5/6 -/2 | e5/2 g5/2 b5/2 e6/2 d6/2 b5/2 g5/2 e5/2 | f#5/4 a#5/4 c#6/4 e6/4'
    mB='d6/6 b5/2 g5/4 d6/4 | c#6/6 a5/2 e5/4 c#6/4 | b5/3 c#6/3 d6/2 f#6/8 | e6/2 d6/2 c#6/2 b5/2 f#5/8 | g5/2 b5/2 d6/2 g6/2 f#6/4 d6/4 | e6/2 c#6/2 a5/2 e6/2 d6/4 c#6/4 | a#5/3 c#6/3 e6/2 f#6/3 e6/3 c#6/2 | f#6/8 a#5/4 c#6/4'
    r1='b2 b2 - b2 b2 - d3/2 b2 b2 - b2 f#3/2 e3/2 | b2 b2 - b2 b2 - d3/2 b2 b2 - b2 a3/2 f#3/2 | g2 g2 - g2 g2 - b2/2 g2 g2 - g2 d3/2 b2/2 | a2 a2 - a2 a2 - c#3/2 a2 a2 - a2 e3/2 c#3/2'; r2='b2 b2 - b2 b2 - d3/2 b2 b2 - b2 f#3/2 e3/2 | b2 b2 - b2 b2 - d3/2 b2 b2 - b2 a3/2 f#3/2 | e3 e3 - e3 e3 - g3/2 e3 e3 - e3 b3/2 g3/2 | f#3 f#3 - f#3 f#3 - a#3/2 f#3 f#3 - f#3 c#4/2 e4/2'
    for b in(0,8,24): 
        for t_,o in((r1,0),(r2,4)): s.mel('git',gt,t_,b+o,.46,-.38); s.mel('git',gt,t_,b+o,.44,.4)
    for b,c in enumerate(B): 
        for q in(-.35,.35): s.p.t('git',gt(hz(akor(c,38)[0]),s.d*15),(16+b)*16*s.d,.40,q)
    s.mel('mel',tiup,mA,8,.66,.05); s.mel('hias',gesek,mA,8,.42,-.25); s.mel('mel',paduan,mB,16,.60); s.mel('hias',supersaw,mB,16,.40,.15); s.mel('mel',supersaw,mA,24,.52,0); s.mel('hias',tiup,mA,24,.46,-.2,-1); s.mel('hias',gesek,mA,0,.34,.2)
    s.kunci('akor',paduan,PR,0,[(0,15)],.18,0,60,sebar=1.2); s.bas(PR,0,[(l,0,1) if l%8!=6 else (l,'8',2) for l in range(0,16,1) if l%8!=7],.80,'synth',0)
    s.pola('dram',bdrk,'9.6.9...9.6.9...',0,32,.95); s.pola('dram',lambda:snr(1,185,.28,.11),'....9.......9...',0,32,.62); s.pola('dram',topi,'7.5.7.5.7.5.7.5.',0,32,.24,.3); s.pola('kdg',besar,'9.......7..7....',0,32,.62)
    for b in(3,11,19,27): s.pola('dram',lambda:tom(120,1,.3),'..........7.7.88',b,1,.6)
    for b in(7,15,23,31): s.pola('dram',lambda:snr(1,190,.2),'........66778899',b,1,.6); s.pola('kdg',besar,'9..9..9.........',b,1,.8)
    for b in range(0,32,4): s.p.t('dram',simbal(1,2.),b*16*s.d,.42,.15)
    s.campur(dict(mel=(.98,.24),hias=(.62,.26),git=(.52,.08),akor=(.56,.28),bas=(.74,0),kdg=(.8,.16),dram=(.95,.05)),'badai',rms=-15.8,gm=1.8)
def menu(): # santai di pinggir ring
    s=Lagu(94,16,.20); PR=['Am7','Dm7','E7','Am7','Fmaj7','C','E7','Am7']*2
    m='-/2 e5/2 a5/4 g5/2 e5/2 c5/4 | d5/3 e5 f5/4 a5/6 -/2 | -/2 g#5/2 b5/4 a5/2 g#5/2 e5/4 | a5/10 -/6 | -/2 c6/2 a5/4 f5/2 a5/2 c6/4 | b5/3 a5 g5/4 e5/6 -/2 | d6/3 c6 b5/2 g#5/2 e5/4 g#5/4 | a5/10 -/6'
    s.mel('mel',suling,m,0,.52,.1,luncur=True); s.mel('mel',tiup,m,8,.44,-.1,-1); s.mel('hias',kotakm,m,8,.26,.3,1); s.kunci('akor',rhodes,PR,0,[(0,5),(6,3),(11,4)],.42,-.15,62); s.arp('akor',lambda f,d:petik(f,.8,1,.5),PR,0,[None,0,None,2,None,3,None,1],.28,.4,67)
    s.bas(PR,0,[(0,0,3),(3,0,1),(6,'5',2),(8,0,3),(11,'8',1),(14,'5',2)],.92,'petik'); s.pola('kdg',dut,'8.....6.7..6....',0,16,.72); s.pola('kdg',tak,'....6..4....6.4.',0,16,.46,.2); s.pola('kdg',lambda:tung(1,220),'..4.......4..5..',0,16,.42,-.3); s.pola('dram',kocok,'5.3.5.3.5.3.5.3.',0,16,.24,.35); s.pola('dram',lambda:bdr(1,48,.3,.12),'8.......7.......',0,16,.5)
    s.campur(dict(mel=(1,.32),hias=(.6,.3),akor=(.74,.2),bas=(.8,0),dram=(.8,.06),kdg=(.8,.15)),'menu',rms=-18,gm=1.7,cerah=4400)
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
