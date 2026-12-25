# kart.py : 16 bentuk kart, roda, dan setir. Depan kart +z, satuan meter, lantai di y=0.
from pahat import *
def kokpit(d,c=(0,.92,-.16),r=(.40,.50,.46)): return lambda p:potong(d(p),elip(p,c,r),.05)
DEKAT=set() # lapisan yang hanya ada di model dekat
def cat(n,f,batas,lo,hi,w,m=CAT,res=120,tri=900,tb=.014,jauh=1): # lapisan cat setebal tb di atas badan
    B(n,lambda p:np.maximum(np.maximum(f(p)-tb,-.030-f(p)),batas(p)),lo,hi,w,m,res,tri)
    if not jauh: DEKAT.add((n,len(BD[n])-1))
def lampu(n,x,y,z,r=.085): B(n,lambda p:torus(lipat(p),(x,y,z-r*.10),r*1.03,r*.22,2),(-x-.13,y-.13,z-.08),(x+.13,y+.13,z+.08),'#d5dae4',BESI,84,360); B(n,lambda p:elip(lipat(p),(x,y,z),(r,r,r*.6)),(-x-.12,y-.12,z-.1),(x+.12,y+.12,z+.1),'#fff2c4',NYALA,64,260)
def knalpot(n,x,y,z,r=.075): B(n,lambda p:(lambda q:potong(kapsul(q,(x,y,z),(x,y+.10,z-.30),r*.8,r),kapsul(q,(x,y+.07,z-.22),(x,y+.20,z-.60),r*.62),.01))(lipat(p)),(-x-.13,y-.12,z-.45),(x+.13,y+.24,z+.1),'#c9ced8',BESI,80,700)
def jok(n,w,y=.70,z=-.50): B(n,lambda p:gab([kotak(p,(0,y,z),(.30,.30,.07),.07),kotak(p,(0,y-.27,z+.25),(.30,.07,.26),.06)],.08),(-.36,y-.40,z-.14),(.36,y+.36,z+.56),w,KAIN,60,500)
def bemper(n,w='#c9ced8',z=1.16,l=.44,y=.26,m=BESI): B(n,lambda p:ruas(p,*halus([(-l-.10,y,z-.34),(-l,y,z-.06),(0,y,z+.05),(l,y,z-.06),(l+.10,y,z-.34)],[.035,.045,.05,.045,.035],5)),(-l-.2,y-.1,z-.45),(l+.2,y+.1,z+.14),w,m,96,500)
def sasis(n,w='#3a3550'): B(n,lambda p:gab([kotak(p,(0,.20,0),(.36,.06,.92),.05),kapsul(p,(-.62,.29,.72),(.62,.29,.72),.045),kapsul(p,(-.62,.29,-.72),(.62,.29,-.72),.05)],.04),(-.72,.10,-1.0),(.72,.40,1.0),w,KAIN,84,700)
# ---------------------------------------------------------------- klasik (Dimas)
def klasik(p): q=lipat(p); return gab([kotak(p,(0,.38,-.08),(.40,.17,.78),.13),elip(p,(0,.38,.92),(.34,.19,.36)),kotak(q,(.52,.36,-.06),(.17,.14,.38),.12),elip(p,(0,.58,-.82),(.42,.27,.30))],.12)
B('klasik',kokpit(klasik),(-.78,.10,-1.2),(.78,1.0,1.34),'#ffffff',WARNA,100,2400)
cat('klasik',klasik,lambda p:np.maximum(np.abs(X(p))-.080,np.minimum(.34-Z(p),Z(p)+.60)),(-.12,.10,-1.2),(.12,.96,1.34),'#ffd24a')
B('klasik',lambda p:gab([kapsul(lipat(p),(.34,.80,-.96),(.34,1.12,-1.06),.03),kotak(p,(0,1.14,-1.08),(.56,.025,.13),.02)],.03),(-.62,.72,-1.26),(.62,1.22,-.86),'#fff6e6',CAT,80,600); sasis('klasik'); jok('klasik','#2b2740'); lampu('klasik',.20,.42,1.17,.075); knalpot('klasik',.24,.44,-1.0); bemper('klasik','#fff6e6',1.22,.36,.22,CAT)
# ---------------------------------------------------------------- gerobak warung (Sekar)
B('gerobak',lambda p:potong(kotak(p,(0,.46,.02),(.52,.24,.96),.05),kotak(p,(0,.86,-.16),(.40,.36,.46),.08),.03),(-.60,.18,-1.04),(.60,.76,1.06),'#c0713a',KAIN,92,1700,lambda V,c:c*(1-.40*(np.abs(((V[:,1:2]*7.2)%1)-.5)>.44))*(.92+.14*np.sin(V[:,2:3]*23+V[:,0:1]*5)))
B('gerobak',lambda p:kotak(p,(0,.715,.02),(.555,.030,1.0),.02)if 0 else potong(kotak(p,(0,.715,.02),(.56,.030,1.0),.02),kotak(p,(0,.75,-.16),(.41,.2,.47),.08),.02),(-.62,.66,-1.04),(.62,.77,1.08),'#ffe3b0',CAT,96,800)
B('gerobak',lambda p:np.minimum.reduce([kapsul(lipat(p),(.46,.70,z),(.46,1.72,z),.028) for z in(-.90,)]),(-.52,.66,-.96),(.52,1.78,-.84),'#8a4a24',KAIN,72,260)
def tenda(p): z=Z(p)+.86; y=1.80-.62*z*z-.10*z; return np.maximum(np.maximum(np.abs(Y(p)-y)-.022,np.abs(X(p))-.60),np.maximum(-z-.24,z-.34+.03*np.abs(np.sin(X(p)*15.7))))*.75
B('gerobak',tenda,(-.64,1.52,-1.16),(.64,1.90,-.46),'#fff6e6',KAIN,96,900,lambda V,c:mixw(c,'#e8452f',(np.sin(V[:,0:1]*15.7+PI/2)>0)*1.)); sasis('gerobak'); jok('gerobak','#2f7f6d',.74); lampu('gerobak',.34,.52,.99)
B('gerobak',lambda p:np.minimum.reduce([np.maximum(R2(geser(p,(x,.86,.62)))-r,np.abs(Y(p)-.84)-.10) for x,r in((-.26,.09),(0,.10),(.26,.09))]),(-.40,.70,.48),(.40,.98,.76),'#ffb52e',KACA,70,500,lambda V,c:mixw(c,'#8fd46a',(V[:,0:1]<-.13)*1.)); bemper('gerobak','#8a4a24',1.08,.44,.30,KAIN)
# ---------------------------------------------------------------- wajan (Bima)
def wjn(p): q=p*np.array((1.0,1,.80),f4); r=R2(q); d=np.abs(np.sqrt(r*r+(Y(p)-1.12)**2)-.98)-.035; return smaks(d*.85,Y(p)-.66,.03)
B('wajan',wjn,(-.96,.08,-1.16),(.96,.72,1.16),'#33343f',BESI,110,2200); B('wajan',lambda p:(np.sqrt((np.sqrt(X(p)**2+(Z(p)*.80)**2)-.855)**2+(Y(p)-.655)**2)-.045)*.9,(-.96,.58,-1.18),(.96,.74,1.18),'#ffffff',WARNA,120,1000)
B('wajan',lambda p:gab([kapsul(p,(0,.66,-1.05),(0,.98,-1.62),.050,.075)],.02),(-.12,.56,-1.76),(.12,1.10,-.98),'#b9713a',KAIN,64,320); sasis('wajan'); jok('wajan','#e8452f',.72,-.42); lampu('wajan',.30,.56,1.02,.09)
B('wajan',lambda p:np.minimum.reduce([elip(p,c,r) for c,r in(((-.30,.50,.52),(.10,.07,.12)),((.24,.52,.60),(.09,.07,.10)),((.02,.50,.70),(.11,.06,.08)),((-.12,.52,.42),(.07,.06,.09)))]),(-.44,.38,.28),(.40,.62,.82),'#ff8a3c',CAT,70,600,lambda V,c:mixw(c,'#7fc04a',(V[:,0:1]>.10)*1.))
B('wajan',lambda p:gab([elip(lipat(p),(.62,.34,-.98),(.11,.11,.22))],.02),(-.76,.2,-1.24),(.76,.48,-.72),'#5a5c6a',BESI,72,400)
# ---------------------------------------------------------------- dokar batik (Laras)
def dokar(p): q=lipat(p); b=np.abs(np.sqrt((Z(p)*.80-.02)**2+(Y(p)-1.06)**2)-.72)-.045; b=np.maximum(np.maximum(b,np.abs(X(p))-.46),Y(p)-1.10+.55*np.clip(Z(p)+.35,0,2)); return smin(b*.8,kotak(p,(0,.40,.30),(.40,.10,.62),.08),.12)
B('dokar',dokar,(-.56,.20,-1.10),(.56,1.22,1.10),'#ffffff',WARNA,100,2100)
def kawung(p,s_=.155): # empat kelopak tiap petak, mengikuti lengkung badan dokar
    v=np.arctan2(Z(p)*.80-.02,1.06-Y(p))*.72/s_; a=np.abs((X(p)/s_+.5)%1-.5); b=np.abs((v+.5)%1-.5); q,r=(a+b)*.7071,(a-b)*.7071; return (np.sqrt(((q-.30)/.24)**2+(r/.105)**2)-1)*.105*s_
cat('dokar',lambda p:np.maximum(np.abs(np.sqrt((Z(p)*.80-.02)**2+(Y(p)-1.06)**2)-.72)-.045,np.abs(X(p))-.44)*.8,lambda p:np.maximum(np.maximum(kawung(p),np.abs(X(p))-.42),Y(p)-1.06+.55*np.clip(Z(p)+.35,0,2)),(-.56,.22,-1.10),(.56,1.16,.90),'#ffd98a',CAT,190,4200,.010,0); B('dokar',lambda p:ruas(lipat(p),*halus([(.47,1.14,-.92),(.48,.72,-.80),(.48,.42,-.40),(.48,.36,.20),(.46,.46,.78),(.40,.72,1.06),(.34,.70,.92)],[.03,.04,.04,.04,.04,.045,.03],5)),(-.56,.28,-1.02),(.56,1.24,1.18),'#f2bd4a',EMAS,110,1100); sasis('dokar'); jok('dokar','#8c1f4a',.74,-.52); lampu('dokar',.39,.74,1.12,.072); knalpot('dokar',.22,.40,-.92)
# ---------------------------------------------------------------- perahu (Om Bram, Bang Jo)
def perahu(p): z=np.clip((Z(p)+1.05)/2.35,0,1); w=.60*np.sqrt(np.clip(1-np.clip(z*1.32-.36,0,1)**2.2,0,1))+.01; y0=.20+.30*np.clip(z-.62,0,1)**1.4*2; at=.70+.26*np.clip(z-.55,0,1)**1.5*2.4; h=np.maximum(np.maximum(np.abs(X(p))-w*np.clip(.62+.55*(Y(p)-y0)/.5,.2,1.05),y0-Y(p)),Y(p)-at); return np.maximum(h,np.maximum(-Z(p)-1.05,Z(p)-1.30))*.72
B('perahu',lambda p:potong(perahu(p),kotak(p,(0,.90,-.18),(.40,.42,.62),.16),.03),(-.72,.14,-1.14),(.72,1.14,1.40),'#ffffff',WARNA,104,2300)
cat('perahu',perahu,lambda p:np.abs(Y(p)-.58-.22*np.clip(Z(p)-.2,0,2)**1.4)-.040,(-.72,.40,-1.14),(.72,1.10,1.40),'#fff6e6',CAT,130,1300)
cat('perahu',perahu,lambda p:Y(p)-.33-.10*np.clip(Z(p)-.2,0,2)**1.4,(-.72,.14,-1.14),(.72,.60,1.40),'#6b3a22',KAIN,120,1200,.014,0)
B('perahu',lambda p:torus(p,(0,.66,-1.10),.24,.075,2),(-.36,.30,-1.22),(.36,1.02,-.98),'#fff6e6',CAT,72,700,lambda V,c:mixw(c,'#ff5a34',(np.sin(np.arctan2(V[:,1:2]-.66,V[:,0:1])*4)>0)*1.)); B('perahu',lambda p:np.minimum(kapsul(p,(0,.62,.98),(0,1.42,.90),.026),np.maximum(np.maximum(np.abs(X(p)-.0)-.014,.0-(Z(p)-.38)),np.maximum(Z(p)-.92+.0*Y(p),np.abs(Y(p)-1.22)-.16*np.clip((Z(p)-.38)/.5,0,1)))),(-.06,.58,.34),(.06,1.48,1.06),'#ff5a34',KAIN,90,500); sasis('perahu'); jok('perahu','#1f4f6a',.74); lampu('perahu',.24,.66,1.05,.07)
# ---------------------------------------------------------------- kurir (Nala)
B('kurir',kokpit(lambda p:gab([kotak(p,(0,.36,-.10),(.36,.15,.74),.12),gab([kapsul(p,(0,.42,.76),(0,.86,.52),.20,.15),elip(p,(0,.40,.86),(.30,.18,.26))],.10),kotak(lipat(p),(.46,.32,.02),(.13,.09,.36),.07)],.12),(0,.98,-.14),(.36,.52,.42)),(-.66,.12,-1.0),(.66,1.12,1.20),'#ffffff',WARNA,96,2000)
B('kurir',lambda p:kotak(p,(0,.94,-.90),(.40,.36,.32),.05),(-.46,.54,-1.26),(.46,1.34,-.54),'#ff7a2f',CAT,64,500,lambda V,c:mixw(mixw(c,'#fff6e6',(np.abs(V[:,1:2]-.94)<.07)*1.),'#2b2740',(V[:,1:2]>1.22)*1.)); B('kurir',lambda p:(lambda q:np.maximum(np.maximum(np.abs(X(q)*.85+.34*np.clip(np.abs(Y(q))*9-1.0,-1,1)*.18*np.sign(Y(q)))-.055,np.abs(Y(q))-.20),np.abs(Z(q))-.02))(geser(p,(0,.95,-1.235))),(-.2,.72,-1.27),(.2,1.18,-1.20),'#ffe14a',NYALA,60,220); sasis('kurir'); jok('kurir','#2b2740',.70,-.44); lampu('kurir',.0,.62,.94,.12); knalpot('kurir',.40,.36,-.72,.065)
# ---------------------------------------------------------------- pensil (Caca)
def pensil(p): a=np.abs(X(p)); y=np.abs(Y(p)-.46); z=Z(p); r=.34*np.clip((1.62-z)/.86,0.03,1); return smaks(np.maximum(y,a*.866+y*.5)-r,np.maximum(-z-.96,z-1.58),.03)*.8
B('pensil',kokpit(pensil,(0,.96,-.16),(.30,.52,.44)),(-.48,.08,-1.02),(.48,.90,1.62),'#ffc22e',CAT,108,2300,lambda V,c:mixw(mixw(mixw(c,'#e79a16',(np.abs(((np.arctan2(V[:,1:2]-.46,V[:,0:1])/(PI/3))%1)-.5)>.42)*.8),'#f6d5a0',(V[:,2:3]>.78+.05*np.sin(np.arctan2(V[:,1:2]-.46,V[:,0:1])*6))*1.),'#2b2740',(V[:,2:3]>1.38)*1.))
B('pensil',lambda p:smaks(np.sqrt(X(p)**2+(Y(p)-.46)**2)-.36,np.abs(Z(p)+1.03)-.09,.02),(-.42,.06,-1.16),(.42,.86,-.90),'#d9dde6',BESI,64,400); B('pensil',lambda p:smaks(np.sqrt(X(p)**2+(Y(p)-.46)**2)-.335,np.abs(Z(p)+1.23)-.14,.09),(-.40,.08,-1.42),(.40,.84,-1.06),'#ff7f9a',KAIN,64,500); sasis('pensil'); jok('pensil','#3f7fe8',.72,-.46); lampu('pensil',.27,.62,.62,.075)
# ---------------------------------------------------------------- ambulans (Rani, Bulan)
amb=lambda p:gab([kotak(p,(0,.44,-.06),(.50,.24,.92),.12),elip(p,(0,.44,.86),(.46,.22,.30))],.10)
B('ambulans',kokpit(amb,(0,1.0,-.14),(.40,.56,.46)),(-.62,.14,-1.08),(.62,.82,1.26),'#fffdf8',CAT,100,2200)
cat('ambulans',amb,lambda p:np.abs(Y(p)-.40)-.048,(-.62,.30,-1.08),(.62,.50,1.26),'#e8352f',CAT,130,1100,.014,0)
cat('ambulans',amb,lambda p:np.maximum(np.minimum(np.maximum(np.abs(X(p))-.050,np.abs(Z(p)-.72)-.150),np.maximum(np.abs(X(p))-.150,np.abs(Z(p)-.72)-.050)),.5-Y(p)),(-.2,.5,.52),(.2,.82,.92),'#e8352f',CAT,90,360,.014,0)
B('ambulans',lambda p:kotak(p,(0,.88,-.84),(.44,.28,.22),.08),(-.50,.54,-1.12),(.50,1.22,-.56),'#ffffff',WARNA,64,500); B('ambulans',lambda p:np.minimum.reduce([kotak(p,(0,.90,-1.055),(.055,.15,.02),.01),kotak(p,(0,.90,-1.055),(.15,.055,.02),.01)]),(-.2,.72,-1.10),(.2,1.10,-1.0),'#e8352f',CAT,130,500)
B('ambulans',lambda p:kotak(lipat(p),(.24,1.20,-.84),(.13,.07,.09),.05),(-.42,1.10,-.98),(.42,1.30,-.70),'#ff4a3a',NYALA,64,400,lambda V,c:mixw(c,'#3f9aff',(V[:,0:1]>0)*1.)); sasis('ambulans'); jok('ambulans','#2f8f86',.74); lampu('ambulans',.32,.46,1.08,.085); bemper('ambulans','#c9ced8',1.16,.40,.26)
# ---------------------------------------------------------------- brankar (Dokter Biru)
B('brankar',lambda p:potong(kotak(p,(0,.44,.0),(.46,.11,1.02),.09),elip(p,(0,.92,-.14),(.38,.46,.46)),.05),(-.54,.26,-1.12),(.54,.62,1.12),'#ffffff',WARNA,92,1500); B('brankar',lambda p:gab([kotak(p,(0,.58,.70),(.40,.06,.30),.05),kotak(p,(0,.84,-.86),(.40,.32,.10),.09)],.05),(-.48,.46,-1.02),(.48,1.22,1.06),'#fffdf8',KAIN,90,1000)
B('brankar',lambda p:(lambda q:np.minimum.reduce([ruas(q,*halus([(.50,.42,.62),(.52,.78,.56),(.52,.80,-.30),(.50,.42,-.40)],[.026]*4,4)),ruas(q,*halus([(.36,1.10,-1.00),(.36,1.26,-1.04),(0,1.30,-1.06)],[.028]*3,4)),kapsul(q,(.36,.5,-1.0),(.36,1.12,-1.0),.028)]))(lipat(p)),(-.58,.38,-1.12),(.58,1.36,.70),'#c9ced8',BESI,110,1200); B('brankar',lambda p:np.minimum(kapsul(p,(.42,.5,-.92),(.42,1.95,-.92),.022),kapsul(p,(.28,1.94,-.92),(.56,1.94,-.92),.020)),(.22,.46,-.98),(.62,2.0,-.86),'#c9ced8',BESI,90,260); B('brankar',lambda p:kotak(p,(.30,1.72,-.92),(.09,.15,.045),.04),(.16,1.52,-1.0),(.42,1.90,-.84),'#a8e4ff',KACA,50,260); sasis('brankar','#39466a'); lampu('brankar',.30,.44,1.07,.075); knalpot('brankar',.26,.34,-1.0,.07)
# ---------------------------------------------------------------- meja tulis (Dok Senja)
B('mejatulis',lambda p:potong(kotak(p,(0,.46,-.0),(.54,.24,.90),.05),kotak(p,(0,.90,-.26),(.38,.46,.46),.10),.03),(-.62,.18,-.98),(.62,.76,.98),'#a9683a',KAIN,92,1500,lambda V,c:mixw(c*(.90+.16*np.sin(V[:,2:3]*19+np.sin(V[:,0:1]*7)*2)),'#5e3519',((np.abs(V[:,1:2]-.47)<.014)&(V[:,2:3]>.86))*1.)); B('mejatulis',lambda p:kotak(p,(0,.735,.52),(.60,.035,.46),.02),(-.66,.68,.02),(.66,.80,1.02),'#ffffff',WARNA,72,400)
def tumpuk(c,h,n,w='#fffdf6'):
    B('mejatulis',lambda p:kotak(p,(c[0],c[1]+h/2,c[2]),(.17,h/2,.22),.012)+.006*np.sin(Y(p)*150),(c[0]-.2,c[1]-.02,c[2]-.26),(c[0]+.2,c[1]+h+.03,c[2]+.26),w,KAIN,72,500,lambda V,cc:cc*(1-.22*(np.sin(V[:,1:2]*150)>.6))) 
tumpuk((-.36,.77,.62),.34,1); tumpuk((.38,.77,.70),.18,1); tumpuk((-.30,.70,-.74),.62,1); tumpuk((.28,.70,-.76),.44,1); B('mejatulis',lambda p:np.minimum(kotak(p,(.38,.965,.70),(.18,.018,.23),.01),kotak(p,(-.30,1.335,-.74),(.18,.018,.23),.01)),(-.52,.92,-1.0),(.60,1.38,.96),'#ff5a34',CAT,120,300); sasis('mejatulis'); jok('mejatulis','#30415f',.70,-.44); lampu('mejatulis',.36,.50,.93,.075)
B('mejatulis',lambda p:np.minimum(kapsul(p,(.04,.76,.80),(.04,1.02,.86),.018),potong(elip(p,(.04,1.06,.90),(.11,.10,.13)),elip(p,(.04,1.0,.98),(.09,.09,.12)),.01)),(-.1,.74,.70),(.18,1.20,1.06),'#2f9d6a',CAT,60,360)
# ---------------------------------------------------------------- awan (Asmara)
AW=[((0,.40,.10),(.46,.28,.72)),((.40,.40,.34),(.30,.24,.34)),((.46,.42,-.30),(.30,.28,.40)),((.22,.44,.86),(.30,.24,.28)),((.26,.52,-.84),(.34,.32,.30)),((0,.42,1.06),(.24,.20,.20)),((0,.62,-1.0),(.28,.28,.22))]
B('awan',kokpit(lambda p:gab([elip(lipat(p),c,r) for c,r in AW],.10),(0,1.0,-.14),(.38,.56,.44)),(-.84,.08,-1.30),(.84,1.02,1.34),'#ffffff',WARNA,100,2600,lambda V,c:mixw(c,'#ffffff',np.clip((V[:,1:2]-.30)*2.2,0,.85))); B('awan',lambda p:(lambda q:np.maximum(np.sqrt((X(q)*1.0)**2+(Y(q)-.40*np.abs(X(q))**.75)**2)*1.-.13,np.abs(Z(q))-.05))(geser(p,(0,.62,1.20)))*.7,(-.2,.44,1.10),(.2,.90,1.30),'#ff4f86',CAT,60,360); jok('awan','#ff8fb4',.72,-.46); knalpot('awan',.30,.42,-1.06,.07)
# ---------------------------------------------------------------- kapsul (Boni)
kps=kokpit(lambda p:kapsul(p,(0,.48,-.66),(0,.48,.70),.44),(0,1.02,-.14),(.36,.54,.44)); B('kapsul',lambda p:smaks(kps(p),.05-Z(p),.01),(-.50,.0,-.02),(.50,.96,1.18),'#ffffff',WARNA,84,1300); B('kapsul',lambda p:smaks(kps(p),Z(p)-.07,.01),(-.50,.0,-1.14),(.50,.96,.12),'#fffaf0',CAT,84,1300); B('kapsul',lambda p:np.maximum(np.abs(np.sqrt(X(p)**2+(Y(p)-.48)**2)-.445)-.022,np.abs(Z(p)-.06)-.035),(-.50,-.02,-.02),(.50,.62,.14),'#ffd24a',CAT,80,500); sasis('kapsul'); jok('kapsul','#c46a4a',.72,-.46); lampu('kapsul',.20,.56,1.06,.08); knalpot('kapsul',.22,.44,-1.0)
# ---------------------------------------------------------------- hotrod (Silang)
hot=lambda p:gab([kotak(p,(0,.36,-.18),(.42,.17,.74),.08),kapsul(p,(0,.42,.55),(0,.36,1.24),.27,.17)],.09)
B('hotrod',kokpit(hot,(0,.94,-.22),(.36,.50,.42)),(-.54,.10,-1.02),(.54,.84,1.46),'#1c1b24',CAT,100,2200)
cat('hotrod',hot,lambda p:np.maximum(np.abs(Y(p)-.30-.10*(1-np.cos(X(p)*9)))-.040,1.10-Z(p)),(-.30,.14,1.0),(.30,.60,1.46),'#fffdf8',CAT,96,600); B('hotrod',lambda p:(lambda q:np.minimum.reduce([ruas(q,*halus([(.20,.60,z),(.34,.62,z-.02),(.46,.80,z-.12)],[.035,.040,.045],4)) for z in(.42,.58,.74)]))(lipat(p)),(-.56,.52,.22),(.56,.90,.82),'#d5dae4',BESI,100,1200); B('hotrod',lambda p:np.minimum(kotak(p,(0,.74,.58),(.16,.10,.24),.03),elip(p,(0,.90,.58),(.15,.07,.18))),(-.2,.60,.30),(.2,1.0,.86),'#ffffff',WARNA,64,500); sasis('hotrod','#2b2a36'); jok('hotrod','#e9e6f0',.70,-.54); lampu('hotrod',.24,.50,1.14,.085); knalpot('hotrod',.34,.34,-.92,.08)
# ---------------------------------------------------------------- sofa (Nenek Ratih)
B('sofa',lambda p:gab([kotak(p,(0,.42,-.02),(.52,.16,.74),.12),kotak(p,(0,.92,-.72),(.54,.46,.15),.15),kotak(lipat(p),(.52,.62,-.16),(.12,.22,.52),.11)],.05),(-.70,.18,-.96),(.70,1.46,.80),'#ffffff',WARNA,96,2300); B('sofa',lambda p:np.minimum.reduce([elip(lipat(p),c,r) for c,r in(((.0,1.22,-.565),(.036,.036,.022)),((.26,1.22,-.565),(.036,.036,.022)),((.13,1.06,-.565),(.036,.036,.022)),((.39,1.06,-.565),(.036,.036,.022)),((.655,.62,.10),(.022,.036,.036)),((.655,.62,-.16),(.022,.036,.036)),((.655,.62,-.42),(.022,.036,.036)))]),(-.72,.52,-.62),(.72,1.30,.18),'#f2bd4a',EMAS,150,900); B('sofa',lambda p:elip(p,(0,.60,-.12),(.42,.10,.44)),(-.46,.46,-.60),(.46,.74,.36),'#ffd9e6',KAIN,56,400)
B('sofa',lambda p:gab([kotak(p,(0,.40,.92),(.34,.15,.24),.08),elip(p,(0,.42,1.14),(.28,.13,.16))],.05),(-.42,.20,.64),(.42,.62,1.34),'#7b4bd6',CAT,70,700); B('sofa',lambda p:(lambda q:np.minimum.reduce([kapsul(q,(x,.44,-.84),(x,.78+.1*i,-1.24),.065,.080) for i,x in enumerate((.18,.42))]))(lipat(p)),(-.54,.36,-1.36),(.54,1.0,-.74),'#d5dae4',BESI,84,900); B('sofa',lambda p:np.minimum.reduce([bola(lipat(p),(.52,.30,z),.07) for z in(.32,-.62)]),(-.62,.2,-.72),(.62,.4,.42),'#f2bd4a',EMAS,72,240); sasis('sofa'); lampu('sofa',.18,.46,1.26,.075)
# ---------------------------------------------------------------- roda dan setir
def ban(p): r=np.sqrt(Y(p)**2+Z(p)**2); return smaks(np.sqrt(np.maximum(np.abs(X(p))-.05,0)**2+(r-.205)**2)-.095,.13-r,.02)-.004*(np.abs(((np.arctan2(Y(p),Z(p))*14/PI)%1)-.5)<.30)*(r>.26)
B('roda',ban,(-.17,-.32,-.32),(.17,.32,.32),'#25222e',KARET,60,460); B('roda',lambda p:(lambda r,a:np.minimum(smaks(np.abs(r-.125)-.022,np.abs(X(p))-.105,.01),np.maximum(np.maximum(r-.13,np.abs(X(p))-.075),-(np.abs(((a*5/(2*PI))%1)-.5)*2*r-.045))))(np.sqrt(Y(p)**2+Z(p)**2),np.arctan2(Y(p),Z(p))),(-.13,-.17,-.17),(.13,.17,.17),'#ffffff',WARNA,50,320); B('roda',lambda p:elip(p,(0,0,0),(.12,.042,.042)),(-.14,-.06,-.06),(.14,.06,.06),'#f2bd4a',EMAS,30,50)
B('setir',lambda p:np.minimum(torus(p,(0,0,0),.165,.024,2),np.minimum(kapsul(p,(-.15,0,0),(.15,0,0),.016),kapsul(p,(0,0,0),(0,-.15,0),.016))),(-.21,-.21,-.05),(.21,.21,.05),'#2b2740',KARET,60,500); B('setir',lambda p:elip(p,(0,0,-.01),(.055,.055,.03)),(-.08,-.08,-.06),(.08,.08,.04),'#ffd24a',CAT,34,120)
# tiang setir: dari pusat lingkar ke lantai, tidak ikut berputar
B('tiang',lambda p:gab([ruas(p,*halus([(0,-.015,.020),(0,-.105,.148),(0,-.235,.215),(0,-.60,.245)],[.026,.030,.036,.040],5)),elip(p,(0,-.120,.170),(.075,.055,.050))],.03),(-.10,-.64,-.04),(.10,.06,.32),'#2b2740',KARET,84,420)
# pipa emas dari bibir bak: tiang biasa menembus ekor Lila
B('pipa',lambda p:gab([ruas(p,*halus([(0,-.010,.015),(0,-.050,.085),(-.15,-.072,.140),(-.34,-.050,.125),(-.505,-.110,.060)],[.024,.027,.027,.027,.030],6)),elip(p,(0,-.030,.050),(.050,.044,.044)),elip(p,(-.505,-.115,.060),(.055,.034,.055))],.02),(-.60,-.18,-.04),(.08,.06,.22),'#f2bd4a',EMAS,110,700)
# ---------------------------------------------------------------- bak mandi berkaki singa (Lila)
def bakluar(p,t=0.): # t: menipis ke dalam
    y=np.clip((Y(p)-.16)/.60,0,1); q=p*np.array((1,1,.62),f4); r=.40+.17*y**.7; d=np.sqrt(X(q)**2+(np.sign(Z(q))*np.maximum(np.abs(Z(q))-.10,0))**2)-r+t; return smaks(d*.86,(.17+t)-Y(p),.10)
B('bak',lambda p:smaks(potong(bakluar(p),bakluar(p,.055),.02),Y(p)-.745,.02),(-.64,.10,-1.14),(.64,.80,1.14),'#fdf8f2',CAT,120,1700,lambda V,c:mixw(c,'#e9dcf4',np.clip((.40-V[:,1:2])/.2,0,1)*.8))
B('bak',lambda p:np.maximum(np.abs(bakluar(p)-.004)-.013,np.abs(Y(p)-.44-.030*np.sin(np.arctan2(X(p),Z(p)*.62)*12))-.060)*.9,(-.66,.30,-1.16),(.66,.58,1.16),'#ffffff',WARNA,130,1500)
B('bak',lambda p:np.sqrt((bakluar(p)-.012)**2+(Y(p)-.745)**2)-.040,(-.72,.66,-1.20),(.72,.82,1.20),'#f2bd4a',EMAS,130,1300)
B('bak',lambda p:np.maximum(bakluar(p,.05),np.abs(Y(p)-.60-.010*np.sin(X(p)*17)*np.sin(Z(p)*13))-.02),(-.58,.54,-1.06),(.58,.66,1.06),'#58cfe0',KACA,80,900)
_bs=np.random.RandomState(12); _BS=[((_bs.uniform(-1,1)*.42*np.sqrt(max(.1,1-(z/1.0)**2)),.665+_bs.uniform(-.01,.05),z),_bs.uniform(.055,.120)) for z in np.r_[np.linspace(.34,.88,12),np.linspace(-.86,-.62,5)]]+[((s*(.44+.03*(k%2)),.70+.02*(k%3),z),.075) for s in(-1,1) for k,z in enumerate(np.linspace(-.45,.30,6)) if not(s>0 and z>.05)]
B('bak',lambda p:gab([bola(p,c,r) for c,r in _BS],.03),(-.62,.52,-1.06),(.62,.94,1.06),'#ffffff',CAT,120,1900)
def cangkang(p): # sandaran kerang
    q=(p-np.array((0,.66,-.70),f4))@Rx(-.22); a=np.arctan2(X(q),Y(q)+.10); rr=np.sqrt(X(q)**2+(Y(q)+.10)**2); al=np.cos(a*11); d=np.maximum(rr-.62-.030*al,np.abs(a)-1.32); z=Z(q)+.55*np.maximum(rr-.10,0)**2; return smaks(d*.8,np.abs(z-.018*al*np.clip(rr*2,0,1))-.030,.03)*.75
B('bak',cangkang,(-.74,.56,-1.10),(.74,1.26,-.42),'#ff9fc6',CAT,130,1900,lambda V,c:mixw(mixw(c,'#ffd9e8',np.clip((np.cos(np.arctan2(V[:,0:1],V[:,1:2]-.56)*11)-.1)*1.4,0,1)*.75),'#d46aa8',np.clip((.86-V[:,1:2])/.22,0,1)*.6))
for x,z in((.34,.78),(-.34,.78),(.34,-.78),(-.34,-.78)): B('bak',lambda p,x=x,z=z:gab([elip(p,(x,.17,z),(.085,.10,.10)),elip(p,(x*1.12,.09,z*1.05),(.07,.05,.09))],.04),(x-.16,.02,z-.18),(x+.16,.30,z+.18),'#f2bd4a',EMAS,48,220)
B('bak',lambda p:gab([kapsul(p,(0,.72,1.06),(0,.98,1.06),.036),ruas(p,*halus([(0,.98,1.06),(0,1.06,1.00),(0,1.04,.88),(0,.97,.84)],[.036,.036,.034,.038],5)),kapsul(p,(-.15,.86,1.06),(.15,.86,1.06),.026),bola(p,(-.17,.86,1.06),.044),bola(p,(.17,.86,1.06),.044)],.02),(-.26,.68,.76),(.26,1.14,1.14),'#f2bd4a',EMAS,96,1100)
# bebek karet di buritan depan
B('bak',lambda p:gab([elip(p,(-.30,.80,.70),(.105,.085,.130)),bola(p,(-.30,.925,.755),.078),elip(p,(-.30,.835,.575),(.05,.045,.06))],.035),(-.46,.68,.48),(-.14,1.04,.88),'#ffd23a',CAT,64,700); B('bak',lambda p:elip(p,(-.30,.912,.835),(.036,.018,.036)),(-.36,.87,.78),(-.24,.95,.89),'#ff7a2e',CAT,32,90); B('bak',lambda p:np.minimum(bola(p,(-.335,.945,.812),.013),bola(p,(-.265,.945,.812),.013)),(-.36,.92,.78),(-.24,.97,.84),'#1c1420',CAT,40,90)
lampu('bak',.30,.40,1.02,.080); sasis('bak')
# ---------------------------------------------------------------- kardus paket (Belang)
KTK=lambda p,t=0.:kotak(p,(0,.50,-.02),(.52-t,.32-t*0,.86-t),.03)
def wkd(V,c): g=.93+.07*np.sin(V[:,1:2]*150)*(np.abs(V[:,0:1])<9); k=np.clip((.30-V[:,1:2])/.2,0,1); return mixw(c*g,'#9c6a3c',k*.45)
B('kardus',lambda p:smaks(potong(KTK(p),kotak(p,(0,.80,-.02),(.488,.42,.828),.02),.01),Y(p)-.80,.01),(-.58,.14,-.94),(.58,.86,.90),'#d3a067',KAIN,120,1900,wkd)
def tutup(p): # empat daun kardus terbuka
    q=lipat(p); a=kotak(q,(.655,.835,-.02),(.150,.014,.80),.010,Rz(-.30)); b=kotak(p,(0,.80,-1.02),(.47,.014,.155),.010,Rx(-.18)); c=kotak(p,(0,.86,.985),(.47,.014,.155),.010,Rx(.35)); return np.minimum(np.minimum(a,b),c)
B('kardus',tutup,(-.86,.66,-1.24),(.86,1.00,1.20),'#dcae76',KAIN,130,1500,lambda V,c:c*(.94+.06*np.sin(V[:,2:3]*120)))
B('kardus',lambda p:np.minimum(np.maximum(np.abs(KTK(p)-.004)-.007,np.minimum(np.abs(X(p))-.085,9)+0*Z(p)),np.maximum(np.abs(KTK(p)-.004)-.007,np.abs(Z(p)-.40)-.055))*.9 if 0 else np.maximum(np.maximum(np.abs(KTK(p)-.004)-.007,np.abs(Z(p)+.42)-.075),Y(p)-.80),(-.58,.14,-.56),(.58,.84,-.28),'#ffffff',WARNA,100,900)
B('kardus',lambda p:np.maximum(np.maximum(np.abs(KTK(p)-.004)-.007,np.abs(X(p))-.080),Y(p)-.80),(-.12,.14,-.94),(.12,.84,.90),'#ffffff',WARNA,120,700)
# cap di belakang dan samping: jejak kaki kucing, panah ke atas, tulisan PAKET
HRF={'P':'1110,1001,1110,1000,1000','A':'0110,1001,1111,1001,1001','K':'1001,1010,1100,1010,1001','E':'1111,1000,1110,1000,1111','T':'1111,0110,0110,0110,0110'}
def tulis_(q,teks,u): # q: (x datar, y, tebal)
    o=None
    for i,h in enumerate(teks):
        for r,b in enumerate(HRF[h].split(',')):
            k=0
            while k<4:
                if b[k]=='1':
                    e=k
                    while e<4 and b[e]=='1': e+=1
                    c=((i*5+(k+e)/2-(len(teks)*5-1)/2)*u,(2-r)*u); d=np.maximum(np.maximum(np.abs(q[...,0]-c[0])-(e-k)*u/2,np.abs(q[...,1]-c[1])-u/2),np.abs(q[...,2])-.006); o=d if o is None else np.minimum(o,d); k=e
                else: k+=1
    return o
def jejak(q,s=1.): return np.maximum(np.minimum.reduce([np.sqrt(((q[...,0]-x*s)/(a*s))**2+((q[...,1]-y*s)/(b*s))**2)*min(a,b)*s-min(a,b)*s for x,y,a,b in((0,-.03,.075,.060),(-.082,.045,.028,.038),(-.030,.080,.028,.040),(.030,.080,.028,.040),(.082,.045,.028,.038))]),np.abs(q[...,2])-.006)
bkt=lambda p:(lambda q:np.stack([-q[...,0],q[...,2],q[...,1]-.0155],-1))((p-np.array((0,.80,-1.02),f4))@Rx(-.18)) # di atas tutup belakang, terbaca dari kamera balap
B('kardus',lambda p:(lambda q:np.minimum(tulis_(q-np.array((.085,.0,0),f4),'PAKET',.0275),jejak(q-np.array((-.36,-.01,0),f4),.95)))(bkt(p)),(-.50,.70,-1.22),(.50,.92,-.82),'#6b3d22',KAIN,190,1500)
smp=lambda p:np.stack([(Z(p)-.16)*np.where(X(p)>0,-1.,1.),Y(p)-.50,np.abs(X(p))-.525],-1).astype(f4)
B('kardus',lambda p:tulis_(smp(p),'PAKET',.036),(-.55,.38,-.32),(.55,.62,.64),'#6b3d22',KAIN,190,1500)
def panah(p): q=np.stack([np.abs(np.abs(Z(p)+.68)-.055),Y(p)-.52,np.abs(X(p))-.525],-1); return np.maximum(np.minimum(np.maximum(q[...,0]-.014,np.abs(q[...,1]+.05)-.09),np.maximum(q[...,0]*.8+(q[...,1]-.10)*.6,.035-q[...,1])),np.abs(q[...,2])-.006)
B('kardus',panah,(-.55,.36,-.80),(.55,.66,-.56),'#6b3d22',KAIN,150,500)
# bantal, kaleng tuna jadi lampu, gulungan benang, dan mainan bulu di belakang
B('kardus',lambda p:gab([kotak(p,(0,.40,-.24),(.36,.09,.34),.08),kotak(p,(0,.62,-.70),(.32,.18,.05),.05)],.05),(-.44,.26,-.80),(.44,.86,.16),'#e8584a',KAIN,60,600); sasis('kardus')
B('kardus',lambda p:(lambda q:np.maximum(np.sqrt((X(q)-.30)**2+(Y(q)-.44)**2)-.115+.008*np.cos(Z(q)*90),np.abs(Z(q)-.90)-.055))(lipat(p)),(-.44,.30,.82),(.44,.58,.98),'#d5dae2',BESI,90,700); lampu('kardus',.30,.44,.955,.085)
def benang(p): q=p-np.array((-.27,.965,.90),f4); r=ln(q); return r-.128-.010*np.sin(X(q)*70+Y(q)*46)*np.where(Y(q)>X(q),1,.2)-.010*np.sin(Z(q)*64-Y(q)*50)*np.where(Y(q)>X(q),.2,1)
B('kardus',benang,(-.43,.80,.74),(-.11,1.13,1.06),'#ff7fa8',KAIN,96,1500); B('kardus',lambda p:ruas(p,*halus([(-.20,.88,.98),(-.08,.86,1.14),(-.02,.70,1.12),(-.08,.56,1.02),(.00,.40,1.10)],[.012]*5,6)),(-.26,.34,.90),(.08,.96,1.20),'#ff7fa8',KAIN,96,260)
B('kardus',lambda p:ruas(p,*halus([(-.44,.70,-.84),(-.50,1.20,-.98),(-.52,1.62,-1.16),(-.44,1.86,-1.34)],[.016,.013,.011,.009],6)),(-.60,.62,-1.42),(-.36,1.94,-.78),'#8a5a34',KAIN,110,260)
B('kardus',lambda p:gab([kapsul(p,(-.44,1.86,-1.34),(-.41,1.66,-1.42),.007,.050),kapsul(p,(-.44,1.86,-1.34),(-.50,1.66,-1.36),.007,.044),kapsul(p,(-.44,1.86,-1.34),(-.40,1.68,-1.30),.007,.042)],.015),(-.60,1.56,-1.52),(-.30,1.92,-1.20),'#3fb8c8',KAIN,72,360,lambda V,c:mixw(c,'#ffd24a',np.clip((1.72-V[:,1:2])/.06,0,1)))
bemper('kardus','#c9ced8',1.12,.40,.22)
