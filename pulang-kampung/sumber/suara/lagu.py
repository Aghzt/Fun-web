# lagu.py [judul|pagi|siang|sore|malam|hujan|pesta|lampion ...] : musik Pulang Kampung. Alat musiknya milik Balap Senja.
# Satu motif (tema pulang) dipakai di semua lagu: c5 f5 a5 . g5 f5 g5
import sys,os; sys.dont_write_bytecode=True; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../balap-senja/sumber/suara'))
import musik; from musik import *; from alat import *
musik.O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../aset/')
gp=lambda f,d:petik(f,max(d,1.3),1,.38,.9965,.22)      # gitar nilon
uk=lambda f,d:petik(f,min(max(d,.45),.8),1,.62,.992,.16) # ukulele
tm='c5/2 f5/2 a5/4 g5/2 f5/2 g5/4 | a5/2 c6/2 d6/4 c6/8 | bb5/2 a5/2 g5/4 f5/2 d5/2 f5/4 | g5/8 -/4 c5/2 d5/2'
tm2='c5/2 f5/2 a5/4 g5/2 f5/2 g5/4 | a5/2 c6/2 f6/4 e6/2 d6/2 c6/4 | d6/2 c6/2 bb5/4 a5/2 g5/2 e5/4 | f5/12 -/4'
br='d6/4 c6/2 bb5/2 a5/4 bb5/4 | c6/6 a5/2 f5/8 | bb5/4 a5/2 g5/2 f5/4 g5/4 | a5/12 -/4 | d6/4 c6/2 bb5/2 a5/4 d6/4 | c6/6 f5/2 a5/8 | g5/2 a5/2 bb5/4 e5/4 g5/4 | f5/4 e5/4 c5/8'
A=['F','Dm','Bb','C','F','Dm','Gm7','F']; A2=['F','Dm','Bb','C','F','Am','Bb','F']; B=['Bb','F','Gm7','F','Bb','F','Gm7','C']
def judul():
    s=Lagu(80,24,.04); P=A+B+A
    s.arp('akor',gp,P,0,[0,1,2,3,2,1,2,3],.42,-.2,64); s.mel('mel',suling,tm+' | '+tm2,0,.50,.08,luncur=True); s.mel('mel',suling,br,8,.52,.08,luncur=True); s.mel('mel',suling,tm+' | '+tm2,16,.54,.08,luncur=True); s.mel('hias',rhodes,tm+' | '+tm2,16,.22,-.3,-1)
    s.kunci('akor',gesek,P,8,[(0,15)],.14,0,60,sebar=1.2); s.mel('hias',angklung,'-/12 f5/4 | -/16 | -/12 d5/4 | -/8 e5/4 g5/4 | -/16 | -/12 a5/4 | -/16 | -/8 a5/2 c6/2 f6/4',0,.20,.4)
    s.bas(P,0,[(0,0,6),(8,'5',6)],.62); s.pola('dram',kocok,'....3.......3...',8,16,.16,.3); s.campur(dict(mel=(1,.30),hias=(.8,.34),akor=(.9,.20),bas=(.7,.03),dram=(.6,.2)),'judul',rms=-19)
def pagi():
    s=Lagu(96,24,.06); P=A2+B+A2; m='c5/2 f5/2 a5/2 -/2 g5 f5 g5/2 c6/2 -/2 | a5 -  a5 bb5 c6/2 d6/2 c6/4 -/4 | d6/2 d6 c6 bb5/2 a5/2 g5/2 f5/2 d5/4 | g5/3 a5 g5/2 e5/2 c5/4 d5/2 e5/2 | f5/2 a5/2 c6/2 -/2 d6 c6 a5/2 c6/2 -/2 | e6/3 d6 c6/2 a5/2 e5/4 a5/4 | d6/2 c6/2 bb5/2 a5/2 g5 a5 bb5 g5 e5/2 g5/2 | f5/6 -/2 f6/2 c6/2 a5/2 f5/2'
    s.pola('akor',lambda:uk(hz(nada('c5')),.2),'................',0,1,.0); s.arp('akor',uk,P,0,[0,None,1,2,None,3,1,2],.40,-.25,67); s.mel('mel',marimba,m,0,.62,.1); s.mel('mel',siul,br,8,.40,.05,luncur=True); s.mel('hias',marimba,br,8,.26,.3,-1); s.mel('mel',suling,m,16,.46,.05,luncur=True); s.mel('hias',marimba,m,16,.34,.25)
    s.bas(P,0,[(0,0,3),(6,0,1),(8,'5',3),(14,'8',2)],.66,'petik'); s.pola('dram',ket,'3...5...3...5.3.',0,24,.26,.2); s.pola('dram',kocok,'2.4.2.4.2.4.2.4.',4,20,.15,-.3); s.pola('dram',lambda:dut(.6),'6.......5..3....',8,16,.30); s.kunci('akor',rhodes,P,16,[0,8],.16,.2,62,6); s.campur(dict(mel=(1,.18),hias=(.7,.22),akor=(.8,.14),bas=(.74,0),dram=(.8,.08)),'pagi',rms=-19)
def siang():
    s=Lagu(88,24,.08); T_=lambda L:[{'F':'G','Dm':'Em','Bb':'C','C':'D','Gm7':'Am7','Am':'Bm'}[q] for q in L]; P=T_(A)+T_(B)+T_(A2); m='b4/2 d5/2 g5/4 -/2 a5/2 b5/4 | g5/6 e5/2 d5/8 | c5/2 e5/2 g5/4 -/2 a5/2 e5/4 | d5/12 -/4 | b5/3 a5 g5/4 d5/4 e5/4 | g5/6 b5/2 d6/8 | c6/2 b5/2 a5/4 g5/2 e5/2 f#5/4 | g5/12 -/4'
    s.arp('akor',gp,P,0,[0,2,1,3,None,2,1,None],.40,.2,66); s.mel('mel',gambang,m,0,.46,.1); s.mel('hias',suling,'-/16 | -/8 b5/4 d6/4 | -/16 | -/8 a5/2 f#5/2 d5/4 | -/16 | -/8 g5/4 b5/4 | -/16 | -/8 d6/8',0,.34,-.3,luncur=True); s.mel('mel',suling,'e6/4 d6/2 c6/2 b5/4 c6/4 | d6/6 b5/2 g5/8 | c6/4 b5/2 a5/2 g5/4 a5/4 | b5/12 -/4 | e6/4 d6/2 c6/2 b5/4 e6/4 | d6/6 g5/2 b5/8 | a5/2 b5/2 c6/4 f#5/4 a5/4 | g5/4 f#5/4 d5/8',8,.46,.05,luncur=True); s.mel('mel',marimba,m,16,.52,.05); s.mel('hias',siul,m,16,.26,.3,1,luncur=True)
    s.bas(P,0,[(0,0,5),(6,'5',2),(8,0,4),(12,'5',4)],.62); s.pola('dram',ket,'..3...4...3...4.',0,24,.22,.25); s.pola('dram',lambda:dut(.5),'5.......4.......',4,20,.24); s.pola('dram',kocok,'....3.......3.2.',8,16,.15,-.3); s.campur(dict(mel=(1,.22),hias=(.8,.28),akor=(.85,.16),bas=(.72,0),dram=(.8,.1)),'siang',rms=-19.5)
def sore():
    s=Lagu(72,20,.05); D=lambda L:[{'F':'D','Dm':'Bm','Bb':'G','C':'A','Gm7':'Em7','Am':'F#m'}[q] for q in L]; P=D(A)+D(A2)+D(B[:4]); m='a4/2 d5/2 f#5/4 e5/2 d5/2 e5/4 | f#5/2 a5/2 b5/4 a5/8 | g5/2 f#5/2 e5/4 d5/2 b4/2 d5/4 | e5/8 -/4 a4/2 b4/2 | a4/2 d5/2 f#5/4 e5/2 d5/2 e5/4 | f#5/2 a5/2 d6/4 c#6/2 b5/2 a5/4 | b5/2 a5/2 g5/4 f#5/2 e5/2 c#5/4 | d5/12 -/4'
    s.kunci('akor',rhodes,P,0,[0,6],.32,-.1,60,8); s.arp('akor',gp,P,0,[None,0,None,1,None,2,None,1],.30,.3,66); s.mel('mel',suling,m,0,.44,.05,luncur=True); s.mel('mel',suling,m,8,.48,.05,luncur=True); s.mel('hias',bonang,'d5/8 a4/8 | b4/8 f#4/8 | g4/8 d5/8 | a4/8 e5/8 | d5/8 a4/8 | f#4/8 a4/8 | g4/8 b4/8 | d5/16',8,.16,.35); s.mel('mel',rhodes,'b5/4 a5/2 g5/2 f#5/4 g5/4 | a5/6 f#5/2 d5/8 | g5/4 f#5/2 e5/2 d5/4 e5/4 | f#5/12 -/4',16,.40,.05); s.kunci('akor',gesek,P,8,[(0,15)],.13,0,57,sebar=1.2)
    s.bas(P,0,[(0,0,7),(8,'5',7)],.60); s.campur(dict(mel=(1,.34),hias=(.7,.4),akor=(.9,.24),bas=(.7,.02)),'sore',rms=-20)
def malam():
    s=Lagu(62,16,.0); P=['Dm','Bb','F','C','Dm','Bb','Gm7','Am','Bb','C','Am','Dm','Bb','C','Dm','Dm']; m='a5/4 d6/4 c6/8 | bb5/4 a5/4 f5/8 | a5/4 c6/4 f6/8 | e6/4 d6/4 c6/8 | a5/4 d6/4 c6/8 | bb5/4 d6/4 f6/8 | g5/4 bb5/4 d6/8 | c6/4 a5/4 e5/8 | d6/6 c6/2 bb5/8 | e6/6 d6/2 c6/8 | c6/4 b5/4 a5/8 | a5/8 f5/8 | bb5/4 a5/4 g5/8 | c6/4 bb5/4 g5/8 | a5/16 | d5/16'
    s.mel('mel',kotakm,m,0,.46,.05,ikat=3.); s.arp('akor',lambda f,d:gp(f,2.2),P,0,[0,None,None,1,None,None,2,None],.24,-.3,60); s.kunci('akor',gesek,P,0,[(0,15)],.12,0,55,sebar=1.4,a=.6); s.mel('hias',suling,'-/16 | -/16 | -/8 c6/4 a5/4 | g5/16 | -/16 | -/16 | -/8 d6/4 bb5/4 | a5/16',8,.26,.3,luncur=True); s.bas(P,0,[(0,0,14)],.46); s.campur(dict(mel=(1,.5),hias=(.7,.5),akor=(.9,.4),bas=(.66,.05)),'malam',rms=-22)
def hujan():
    s=Lagu(70,16,.10); P=['Bbmaj7','Am7','Gm7','F','Bbmaj7','Am7','Gm7','C','Dm','Am7','Bbmaj7','F','Gm7','Am7','Bbmaj7','C']; m='d6/6 c6/2 a5/8 | c6/6 a5/2 g5/8 | bb5/4 a5/2 g5/2 f5/8 | a5/12 -/4 | d6/4 e6/2 f6/2 c6/8 | c6/4 d6/2 e6/2 a5/8 | bb5/4 a5/2 g5/2 d5/8 | g5/12 -/4'
    s.kunci('akor',rhodes,P,0,[0,7,10],.34,-.1,61,6); s.mel('mel',rhodes,m,0,.34,.15); s.mel('mel',kotakm,m,8,.36,.1); s.mel('hias',petik,m,8,.16,-.35,-1); s.bas(P,0,[(0,0,6),(7,'5',3),(10,0,5)],.62); s.pola('dram',ket,'....4.......4...',0,16,.26,.1); s.pola('dram',kocok,'2.3.2.3.2.3.2.3.',0,16,.11,-.2); s.pola('dram',lambda:bdr(.6),'6......4..5.....',0,16,.34); s.campur(dict(mel=(1,.32),hias=(.7,.3),akor=(.95,.2),bas=(.76,0),dram=(.8,.12)),'hujan',rms=-20.5)
def pesta():
    s=Lagu(126,24,.02); P=['F','F','Bb','C','F','Dm','Gm','C']*2+B; m='c5 f5 a5/2 a5 g5 f5/2 g5/2 a5 g5 f5/2 c5/2 | f5 a5 c6/2 c6 bb5 a5/2 c6/4 -/4 | d6/2 d6 c6 bb5/2 a5 bb5 d6/2 bb5/2 g5/4 | c6/2 c6 bb5 a5/2 g5/2 e5/2 g5/2 c5/4 | c5 f5 a5/2 a5 g5 f5/2 a5/2 c6 a5 f6/2 c6/2 | d6 c6 a5/2 a5 f5 d5/2 a5/4 f5/4 | bb5/2 a5/2 g5/2 bb5/2 d6/2 c6/2 bb5/2 g5/2 | e5/2 g5/2 bb5/2 a5/2 g5 a5 g5 e5 f5/4'
    s.mel('mel',suling,m,0,.56,.1,luncur=True); s.mel('hias',angklung,m,8,.26,-.3); s.mel('mel',tiup,m,8,.50,.05); s.mel('mel',tiup,br,16,.52,.0); s.mel('hias',suling,br,16,.36,.3,luncur=True); s.kunci('akor',uk,P,0,[2,6,10,14],.42,-.3,65,1.4); s.kunci('akor',orgen,P,0,[2,6,10,14],.16,.3,62,1.2)
    s.bas(P,0,[(0,0,2),(4,'5',2),(7,0,1),(8,'8',2),(12,'5',2),(14,0,2)],.86,'petik'); s.pola('kdg',dut,'9..6..8.9..6.8..',0,24,.70); s.pola('kdg',lambda:tung(),'..5..5....5..5..',0,24,.46,.2); s.pola('kdg',tak,'.4..5.6..4..5..6',0,24,.42,.3); s.pola('dram',topi,'4.6.4.6.4.6.4.6.',0,24,.14,.3); s.pola('dram',tepuk,'....6.......6...',8,16,.30); s.campur(dict(mel=(1,.18),hias=(.7,.2),akor=(.7,.1),bas=(.82,0),kdg=(.95,.08),dram=(.8,.08)),'pesta',rms=-17.5)
def lampion():
    s=Lagu(66,16,.0); P=A2+B; s.mel('mel',kotakm,tm+' | '+tm2,0,.44,.05,1,ikat=2.4); s.mel('hias',paduan,tm+' | '+tm2,0,.30,-.1); s.mel('mel',suling,br,8,.50,.05,luncur=True); s.mel('hias',paduan,br,8,.38,.1,-1); s.kunci('akor',gesek,P,0,[(0,15)],.20,0,58,sebar=1.3,a=.4); s.arp('akor',lambda f,d:bonang(f,1.6),P,0,[0,None,1,None,2,None,3,None],.16,.3,72); s.arp('akor',gp,P,8,[0,1,2,3,2,1,2,1],.28,-.3,62); s.bas(P,0,[(0,0,14)],.52)
    for b in(0,8): s.p.t('dram',gong(58,.8,5.),b*16*s.d,.30)
    s.campur(dict(mel=(1,.45),hias=(.8,.5),akor=(.95,.36),bas=(.7,.04),dram=(.8,.4)),'lampion',rms=-18.5)
if __name__=='__main__':
    for n in sys.argv[1:]: R.seed(len(n)*13); globals()[n](); L=[0]
