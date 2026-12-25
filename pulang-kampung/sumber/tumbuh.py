# tumbuh.py : tanaman kebun. k_X1 = sudah besar, k_X2 = siap panen (badan yang sama ditambah buahnya)
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../balap-senja/sumber')); from pahat import *
DAUN,KAYU,SAYAP,BATIK,TIKAR,KARPET,LUKIS=10,11,12,13,14,15,16
def helai(p,a,b,w,t=.011,lk=0.,cup=.25,pk=.42,up=(0,1,0)):
    a,b=np.array(a,f4),np.array(b,f4); d=b-a; L=float(np.linalg.norm(d)); u=d/L; s=np.cross(u,np.array(up,f4)); s=np.cross(u,np.array((1,0,.1),f4)) if np.linalg.norm(s)<.25 else s; s=(s/np.linalg.norm(s)).astype(f4); n=np.cross(s,u).astype(f4); q=p-a; x=(q@u)/L; y=q@s; xc=np.clip(x,0,1); z=q@n-lk*4*xc*(1-xc)-cup*np.abs(y)
    k=np.log(.5)/np.log(pk); W_=w*np.sin(np.pi*xc**k)**.72; return smaks(smaks((np.abs(y)-W_)*.85,np.abs(z)-t,.008),np.maximum(-x,x-1)*L,.010)*.72
def L(f,arg): return lambda p:np.minimum.reduce([f(p,*a) for a in arg])
hl=lambda arg:L(helai,arg); kp_=lambda arg:L(kapsul,arg)
def arah(i,n,f=0.): g=i/n*2*PI+f; return np.cos(g),np.sin(g)
def tan(n,badan,buah,lo,hi):
    for a in(1,2):
        for q in badan+(buah if a==2 else []): f,w,m,res,tri=q[:5]; B('k_%s%d'%(n,a),f,q[6] if len(q)>6 else lo,q[7] if len(q)>7 else hi,w,m,res,tri,q[5] if len(q)>5 else None)
naik=lambda w,y0,y1:(lambda V,c:mixw(c,w,np.clip((V[:,1:2]-y0)/(y1-y0),0,1)))
# benih dan tunas, sama untuk semua
B('k_biji',lambda p:elip(p,(0,.03,0),(.13,.06,.13)),(-.16,-.05,-.16),(.16,.12,.16),'#6a4428',KAIN,30,90)
B('k_tunas',hl([((0,.03,0),(.17,.20,.02),.055,.010,.03),((0,.03,0),(-.16,.21,-.02),.055,.010,.03),((0,.06,0),(.02,.24,.08),.035,.009,.01)]),(-.22,-.02,-.12),(.22,.30,.14),'#86c94a',DAUN,60,260,naik('#c4ea78',.05,.24)); B('k_tunas',lambda p:kapsul(p,(0,-.02,0),(0,.10,0),.014),(-.03,-.03,-.03),(.03,.12,.03),'#a8d468',DAUN,26,40)
r=np.random.RandomState(5)
def batang(n,R,h,f=0.,jit=.03): return [((x*R*.35,0,z*R*.35),(x*R+r.uniform(-jit,jit),h+r.uniform(-.06,.06),z*R+r.uniform(-jit,jit))) for x,z in[arah(i,n,f) for i in range(n)]]
# kangkung
S=batang(7,.19,.40)+[((0,0,0),(.02,.46,.01))]; tan('kangkung',[(kp_([(a,b,.013,.009) for a,b in S]),'#a4d86a',DAUN,72,420),(hl([(b,(b[0]*2.0+.02,b[1]+.05,b[2]*2.0),.055,.010,.04,.3,.30) for a,b in S]+[(tuple(np.array(a)*.4+np.array(b)*.6),(b[0]*2.1-b[2]*.6,b[1]*.62,b[2]*2.1+b[0]*.6),.045,.010,.05,.3,.30) for a,b in S]),'#4f9c3a',DAUN,88,900,naik('#86c94a',.2,.5))],[(hl([((b[0],b[1],b[2]),(b[0]*.8,b[1]+.20,b[2]*.8+.02),.038,.010,.02,.3,.3) for a,b in S]),'#a4dc5c',DAUN,80,360)],(-.48,-.02,-.48),(.48,.70,.48))
# bayam
D1=[((x*.03,.02,z*.03),(x*.34,.16+.05*(i%2),z*.34),.095,.012,.08,.35,.60) for i,(x,z) in enumerate([arah(i,8) for i in range(8)])]; D2=[((x*.02,.05,z*.02),(x*.21,.33+.04*(i%2),z*.21),.085,.012,.03,.35,.60) for i,(x,z) in enumerate([arah(i,6,.4) for i in range(6)])]
tan('bayam',[(hl(D1),'#3f8f3e',DAUN,80,820,naik('#6ab84c',.05,.26))],[(hl(D2+[((0,.05,0),(.03,.44,.02),.08,.012,.02,.35,.6)]),'#5aa844',DAUN,72,640,naik('#a8dc62',.15,.42))],(-.42,-.02,-.42),(.42,.50,.42))
# semak buah: cabai, tomat, terong
def semak(R,h,w,n1=9,n2=7,s=1): 
    A=[((x*.05,h*.35,z*.05),(x*R,h*.42+.05*(i%3),z*R),w,.011,.07,.3,.5) for i,(x,z) in enumerate([arah(i,n1,s) for i in range(n1)])]; C=[((x*.04,h*.62,z*.04),(x*R*.72,h*.84+.06*(i%2),z*R*.72),w*.9,.011,.05,.3,.5) for i,(x,z) in enumerate([arah(i,n2,s+.4) for i in range(n2)])]; return A+C+[((0,h*.7,0),(.05,h*1.12,.03),w*.8,.011,.02,.3,.5),((0,h*.7,0),(-.06,h*1.08,-.04),w*.8,.011,.02,.3,.5)]
def tangkai(h,R=.12): return [((0,-.02,0),(0,h*.75,0),.020,.014)]+[((0,h*.35,0),(x*R,h*.62,z*R),.012,.009) for x,z in[arah(i,4,.3) for i in range(4)]]
CB=[(x*R_,y,z*R_) for (x,z),R_,y in zip([arah(i,9,.2) for i in range(9)],[.25,.20,.27,.17,.24,.21,.26,.16,.22],[.40,.30,.35,.48,.27,.45,.31,.42,.38])]
tan('cabai',[(kp_(tangkai(.52)),'#7fae4a',DAUN,50,200),(hl(semak(.30,.52,.062)),'#3b8a3c',DAUN,86,1050,naik('#6cbb4a',.2,.6))],[(L(lambda p,c:ruas(p,[c,(c[0]*1.1,c[1]-.055,c[2]*1.1),(c[0]*1.06,c[1]-.125,c[2]*1.06)],[.026,.025,.007]),[(c,) for c in CB]),'#e2231a',CAT,84,620,naik('#ff5a2a',.35,.5)),(L(lambda p,c:bola(p,(c[0],c[1]+.018,c[2]),.018),[(c,) for c in CB]),'#5aa02c',DAUN,70,160)],(-.42,-.03,-.42),(.42,.68,.42))
TM=[(x*R_,y,z*R_) for (x,z),R_,y in zip([arah(i,7,.5) for i in range(7)],[.22,.19,.23,.17,.21,.18,.20],[.36,.56,.28,.68,.46,.30,.52])]
tan('tomat',[(lambda p:kapsul(p,(0,-.02,.05),(.0,1.0,.02),.018,.016),'#c99a5a',KAYU,60,90),(kp_(tangkai(.80,.16)),'#6fa84a',DAUN,60,200),(hl(semak(.32,.74,.070,9,8,.2)),'#418a38',DAUN,90,1050,naik('#74bd4c',.3,.85))],[(L(lambda p,c:elip(p,c,(.070,.060,.070)),[(c,) for c in TM]),'#e8341f',CAT,84,760,naik('#ff6a3a',.5,.8)),(L(lambda p,c:np.minimum.reduce([kapsul(p,(c[0],c[1]+.054,c[2]),(c[0]+x*.045,c[1]+.052,c[2]+z*.045),.009,.004) for x,z in[arah(j,5) for j in range(5)]]),[(c,) for c in TM]),'#3f8a2c',DAUN,96,360)],(-.42,-.03,-.42),(.42,1.04,.42))
TR=[(x*R_,y,z*R_) for (x,z),R_,y in zip([arah(i,5,.9) for i in range(5)],[.22,.24,.20,.25,.21],[.42,.36,.46,.38,.33])]
tan('terong',[(kp_(tangkai(.58)),'#6a7a4a',DAUN,50,200),(hl(semak(.36,.58,.095,8,6,.1)),'#4c8f52',DAUN,86,980,naik('#86bd6a',.25,.7))],[(L(lambda p,c:gab([elip(p,(c[0]*1.08,c[1]-.19,c[2]*1.08),(.066,.085,.066)),kapsul(p,(c[0],c[1]-.05,c[2]),(c[0]*1.06,c[1]-.16,c[2]*1.06),.036,.055)],.03),[(c,) for c in TR]),'#5b2a86',CAT,84,720,naik('#7c46ad',.25,.45)),(L(lambda p,c:elip(p,(c[0],c[1]-.030,c[2]),(.046,.028,.046)),[(c,) for c in TR]),'#4f8a3a',DAUN,72,200)],(-.44,-.03,-.44),(.44,.74,.44))
# jagung
JD=[((0,.18+.13*i,0),(x*(.40-.02*i),.34+.13*i,z*(.40-.02*i)),.042,.010,.15,.35,.35) for i,(x,z) in enumerate([arah(i,1.62/ .62*1.0,.3) for i in range(8)])]
tan('jagung',[(lambda p:kapsul(p,(0,-.02,0),(.02,1.24,0),.030,.017),'#8fbe54',DAUN,72,140),(hl(JD),'#4f9a3a',DAUN,104,900,naik('#8cc850',.3,1.2)),(hl([((.02,1.20,0),(.02+x*.09,1.44,z*.09),.014,.009,-.02,0,.5) for x,z in[arah(i,5) for i in range(5)]]),'#e8cf7a',DAUN,70,240)],[(L(lambda p,c,d:gab([elip((p-np.array(c,f4))@np.array(Rz(d),f4),(0,0,0),(.052,.135,.052))],.02),[((.085,.62,.02),-.42),((-.085,.50,-.02),.42)]),'#ffcf33',CAT,84,460),(L(helai,[((.04,.50,.02),(.17,.74,.05),.050,.014,-.02,.6,.4),((.05,.50,.0),(.14,.74,-.05),.050,.014,-.02,.6,.4),((-.04,.38,-.02),(-.17,.62,-.05),.050,.014,-.02,.6,.4),((-.05,.38,0),(-.14,.62,.05),.050,.014,-.02,.6,.4)]),'#a4d060',DAUN,84,420),(hl([((.135,.74,.02),(.19,.86,.04),.018,.009),((-.135,.62,-.02),(-.19,.74,-.04),.018,.009)]),'#c2562a',DAUN,60,100)],(-.46,-.03,-.46),(.46,1.50,.46))
# singkong: daun menjari
def jari_(c,R,up=.02): return [(c,(c[0]+x*R*(1.1 if j==0 else 1),c[1]+up-.05,c[2]+z*R),.026,.009,.03,.2,.55) for j,(x,z) in enumerate([arah(j,7,c[0]*9) for j in range(7)])]
SK=[(x*R_,y,z*R_) for (x,z),R_,y in zip([arah(i,7,.1) for i in range(7)],[.24,.27,.21,.25,.18,.22,.05],[.62,.50,.78,.66,.92,.84,1.02])]
tan('singkong',[(kp_([((0,-.02,0),(0,.95,0),.028,.016)]),'#a8764a',KAYU,60,120),(kp_([((0,c[1]-.10,0),c,.009,.006) for c in SK]),'#c8503a',DAUN,84,240),(hl(sum([jari_(c,.17) for c in SK],[])),'#3f8a3c',DAUN,104,1250,naik('#7cc04e',.5,1.05))],[(lambda p:np.minimum.reduce([ruas(p,[(x*.03,.03,z*.03),(x*.16,.06,z*.16),(x*.30,.0,z*.30)],[.040,.058,.022]) for x,z in[arah(i,4,.6) for i in range(4)]]),'#8a5a3a',KAIN,76,520,None,(-.40,-.08,-.40),(.40,.16,.40))],(-.46,-.03,-.46),(.46,1.12,.46))
# ubi, semangka, labu: merambat di tanah
def rambat(n,R,w,h=.16,s=0.,lk=.05): return [((x*R*.45,.05,z*R*.45),(x*R,h+.05*(i%2),z*R),w,.012,lk,.25,.36) for i,(x,z) in enumerate([arah(i,n,s) for i in range(n)])]+[((x*.03,.06,z*.03),(x*R*.62,h+.10+.03*(i%2),z*R*.62),w*.85,.012,lk,.25,.36) for i,(x,z) in enumerate([arah(i,n-3,s+.5) for i in range(n-3)])]
tan('ubi',[(hl(rambat(9,.42,.10)),'#4a8f4a',DAUN,86,1000,naik('#8a5a9c',.16,.34))],[(lambda p:np.minimum.reduce([ruas(p,[(x*.10,.02,z*.10),(x*.22,.075,z*.22),(x*.36,.03,z*.36)],[.030,.075,.020]) for x,z in[arah(i,3,.3) for i in range(3)]]),'#7a2f6a',KAIN,80,520,naik('#a8508f',.05,.15))],(-.50,-.06,-.50),(.50,.42,.50))
def garis(V,c): a=np.arctan2(V[:,0:1]-.05,V[:,2:3]-.04); return mixw(c,'#2c6a2a',np.clip((np.sin(a*9+np.sin(V[:,1:2]*30)*.5)-.05)*3,0,1))
tan('semangka',[(hl(rambat(8,.44,.085,.13,.3)),'#4f9850',DAUN,86,900,naik('#86c060',.1,.28))],[(lambda p:elip(p,(.05,.19,.04),(.235,.20,.215)),'#7cc04a',CAT,64,620,garis),(lambda p:ruas(p,*halus([(.05,.39,.04),(.07,.45,.05),(.13,.45,.03)],[.016,.013,.010],4)),'#8a9a4a',DAUN,54,100)],(-.52,-.05,-.52),(.52,.50,.52))
def lab(p): q=p-np.array((.03,.17,.03),f4); a=np.arctan2(X(q),Z(q)); r=R2(q); return elip(np.stack([X(q)/(1+.09*np.abs(np.cos(a*5))),Y(q),Z(q)/(1+.09*np.abs(np.cos(a*5)))],-1),(0,0,0),(.225,.165,.225))*.85
tan('labu',[(hl(rambat(8,.45,.115,.15,.1)),'#5a9a44',DAUN,86,900,naik('#9ccc5a',.1,.3))],[(lab,'#f0821e',CAT,76,820,lambda V,c:mixw(c,'#c2541a',np.clip(.6-np.abs(np.cos(np.arctan2(V[:,0:1]-.03,V[:,2:3]-.03)*5))*2,0,1))),(lambda p:ruas(p,*halus([(.03,.30,.03),(.04,.39,.03),(.10,.43,.05)],[.030,.020,.022],4)),'#6a8a3a',DAUN,54,120)],(-.52,-.05,-.52),(.52,.48,.52))
# kacang panjang di ajir bambu
AJ=[((-.26,-.03,.06),(.05,1.16,0)),((.26,-.03,.06),(-.05,1.16,0)),((0,-.03,-.24),(0,1.16,0))]
KL=[tuple(np.array(a)*(1-t)+np.array(b)*t+np.array((dx,0,dz))) for (a,b),t,dx,dz in[(AJ[0],.35,.0,.05),(AJ[0],.62,-.04,0),(AJ[1],.45,.03,.03),(AJ[1],.75,.05,0),(AJ[2],.40,.04,-.03),(AJ[2],.70,-.05,0),(AJ[0],.85,0,.04),(AJ[1],.22,.04,.02),(AJ[2],.20,0,-.05)]]
tan('kacang',[(kp_([(a,b,.015,.013) for a,b in AJ]),'#d8b45c',KAYU,76,220),(hl([(c,(c[0]*1.7+x*.12,c[1]+.02,c[2]*1.7+z*.12),.062,.011,.04,.3,.4) for i,c in enumerate(KL) for x,z in[arah(j,3,i*1.1) for j in range(3)]]),'#4c9a40',DAUN,100,1150,naik('#86c856',.3,1.05))],[(L(lambda p,c,s:ruas(p,[c,(c[0]*1.25+s,c[1]-.16,c[2]*1.25),(c[0]*1.2-s*.5,c[1]-.36,c[2]*1.2)],[.013,.017,.009]),[(c,.03*(-1)**i) for i,c in enumerate(KL) if c[1]>.34]),'#8fcf5a',CAT,104,620,naik('#b4e27a',.3,.8))],(-.44,-.03,-.44),(.44,1.22,.44))
# nanas
ND=[((x*.04,.03,z*.04),(x*R_,h,z*R_),.036,.011,lk,.5,.22) for n,R_,h,lk,s in((9,.42,.20,.10,0),(8,.32,.38,.07,.35),(6,.20,.50,.03,.1)) for x,z in[arah(i,n,s) for i in range(n)]]
def nns(p): q=p-np.array((0,.52,0),f4); a=np.arctan2(X(q),Z(q)); b=.008*np.sin(a*8+Y(q)*42)*np.sin(a*8-Y(q)*42); return (elip(q,(0,0,0),(.105,.150,.105))-b)*.8
tan('nanas',[(hl(ND),'#4a8f5a',DAUN,96,1150,naik('#94c47a',.15,.5))],[(nns,'#e8a22a',CAT,80,760,lambda V,c:mixw(c,'#a8641a',np.clip(-(np.sin(np.arctan2(V[:,0:1],V[:,2:3])*8+(V[:,1:2]-.52)*42)*np.sin(np.arctan2(V[:,0:1],V[:,2:3])*8-(V[:,1:2]-.52)*42))*2.2,0,1)),(-.16,.34,-.16),(.16,.70,.16)),(hl([((x*.02,.65,z*.02),(x*R_,h,z*R_),.022,.009,.02,.4,.3) for n,R_,h,s in((7,.13,.76,0),(5,.07,.86,.4)) for x,z in[arah(i,n,s) for i in range(n)]]),'#5aa04a',DAUN,72,480,None,(-.17,.6,-.17),(.17,.92,.17))],(-.46,-.03,-.46),(.46,.92,.46))
# bawang merah
BW=[(.0,0),(.13,.05),(-.12,.07),(.05,-.13),(-.07,-.11)]
tan('bawang',[(kp_([((a+x*.02,.06,b+z*.02),(a+x*.10,.42-.03*j,b+z*.10),.017,.005) for i,(a,b) in enumerate(BW) for j,(x,z) in enumerate([arah(j,4,i) for j in range(4)])]),'#5aa84a',DAUN,92,760,naik('#a0d468',.1,.42))],[(L(lambda p,a,b:gab([elip(p,(a,.045,b),(.068,.058,.068)),kapsul(p,(a,.08,b),(a,.13,b),.026,.014)],.04),BW),'#a8325a',CAT,72,620,naik('#d8688a',.05,.13))],(-.30,-.04,-.30),(.30,.48,.30))
# bunga matahari
MD=[((0,.25+.16*i,0),(x*.30,.36+.15*i,z*.30),.085,.012,.08,.3,.5) for i,(x,z) in enumerate([arah(i,2.6,.5) for i in range(6)])]
R_m=Rx(1.12).astype(f4); mt=lambda p:(p-np.array((0,1.20,.08),f4))@R_m
tan('matahari',[(lambda p:kapsul(p,(0,-.02,0),(0,1.20,.04),.024,.018),'#6fa84a',DAUN,60,120),(hl(MD),'#4c9440',DAUN,92,760,naik('#7cc050',.3,1.1))],[(lambda p:np.minimum.reduce([helai(mt(p),(x*.09,0,z*.09),(x*.27,.02,z*.27),.050,.011,.01,0,.5) for x,z in[arah(i,14) for i in range(14)]]),'#ffc21f',DAUN,92,900,None,(-.32,.92,-.20),(.32,1.50,.30)),(lambda p:elip(mt(p),(0,.015,0),(.125,.045,.125)),'#6a3a1c',KAIN,60,240,None,(-.2,1.04,-.1),(.2,1.36,.24))],(-.40,-.03,-.40),(.40,1.50,.40))
# padi: hijau lalu menguning merunduk
def rumpun(n,h,R,s=0.): return [((x*.05,0,z*.05),(x*R*(.6+.5*((i*7)%5)/5),h*(.82+.22*((i*3)%4)/4),z*R*(.6+.5*((i*7)%5)/5)),.018,.008,.06,.3,.3) for i,(x,z) in enumerate([arah(i*1.0,n,s) for i in range(n)])]
B('k_padi1',hl(rumpun(13,.66,.26)+rumpun(8,.72,.12,.3)),(-.36,-.02,-.36),(.36,.86,.36),'#4f9c36',DAUN,96,980,naik('#a4d850',.1,.7))
B('k_padi2',hl(rumpun(13,.64,.26)+rumpun(8,.70,.12,.3)),(-.36,-.02,-.36),(.36,.86,.36),'#9cae3a',DAUN,96,900,naik('#e8cc58',.1,.6)); B('k_padi2',lambda p:np.minimum.reduce([ruas(p,[(x*.13,.64,z*.13),(x*.26,.74,z*.26),(x*.36,.62,z*.36),(x*.39,.48,z*.39)],[.010,.022,.034,.018]) for x,z in[arah(i,8,.2) for i in range(8)]]),(-.46,.4,-.46),(.46,.82,.46),'#f2c23a',KAIN,96,720,lambda V,c:mixw(c,'#c8892a',(np.sin(V[:,1:2]*150+V[:,0:1]*90)>.2)*.5))
