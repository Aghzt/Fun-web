// Shader Kasir Senja: ruang toko dengan lampu plafon, sinar senja lewat jendela, pantulan di meja dan lantai, dan jalan di luar.
// Kulit dan wajah tokoh dipinjam dari Tarung Senja (../tarung/js/shader.js).
'use strict';
const XD = -5, NLP = 4, NKK = 14; // XD: letak dinding kaca depan toko
const INTI = UMUM + `
uniform vec3 uKl,uAt,uBw,uL0,uL1,uL2,uWs,uSr,uAtL,uBwL; uniform float uLampu,uJd,uTutup,uNeonT,uKp; uniform vec4 uLp[${NLP}]; uniform vec3 uLw[${NLP}]; uniform vec4 uKk[${NKK}];
const float XD=${XD.toFixed(1)}, YA=3.30;
// di luar toko: jalan, muka toko, dan semua gedung tetangga
bool diLuar(vec3 P){ if(uKp>.5) return !(abs(P.x)<2.44&&P.z>-.62&&P.z<2.7&&P.y<3.2); return P.x<XD-.03||P.x>5.12||P.z<-7.32||P.z>2.52||P.y>3.42; }
float kt(float x,float a,float b,float s){ return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x)); }
vec3 langitL(vec3 d){ float y=max(d.y,0.); float s=max(dot(normalize(vec3(d.x,.0001,d.z)),normalize(vec3(uSurya.x,0.,uSurya.z))),0.); vec3 c=mix(uL0*(.72+.40*s),uL1,smoothstep(.0,.26,y)); c=mix(c,uL2,smoothstep(.14,.72,y)); float q=max(dot(d,uSurya),0.); return c+uWs*(pow(q,300.)*5.+pow(q,40.)*.50+pow(q,6.)*.12); }
// lampu panel di plafon: petak 3,2 x 2,0
float panel(vec2 p,float s){ vec2 q=abs(fract(vec2(p.x/3.2+.5,p.y/2.+.5))-.5)*vec2(3.2,2.); return (1.-smoothstep(.80-s,.80+s,q.x))*(1.-smoothstep(.13-s,.13+s,q.y)); }
float jendela(vec2 q,float s){ float a=kt(q.y,.42,2.56,s)*(kt(q.x,-6.9,-2.95,s)+kt(q.x,-.75,2.2,s))+kt(q.y,.04,2.36,s)*kt(q.x,-2.74,-1.0,s); float m=abs(fract(q.x+.42)-.5)*2.; a*=1.-(1.-smoothstep(.035,.035+s*2.+.01,1.-m))*step(abs(q.x+1.87),9.)*(1.-kt(q.x,-2.74,-1.,.01)); return a; }
// apa yang terlihat kalau dari titik P menatap ke arah R di dalam toko
vec3 envr(vec3 P,vec3 R,float kas){ if(uKp>.5){ vec3 c=mix(mix(uBwL*.9,uAtL*.5,.3),langitL(vec3(R.x,max(R.y,0.),R.z)),smoothstep(-.12-kas*.3,.06+kas*.2,R.y)); if(!diLuar(P)){ float ap=R.z<-.05?kt((P+R*((-.62-P.z)/R.z)).y,.86,2.4,.08+kas*.6):0.; c=mix(uAt*.40+uKl*.10*smoothstep(-.2,.8,R.y),c,ap); } return c; } if(P.x<XD-.02||diLuar(P)){ vec3 c=langitL(vec3(R.x,max(R.y,0.),R.z)); if(R.y<0.) c=mix(mix(uL0*.10,uL0*.25,exp(R.y*4.)),c,smoothstep(-.32,0.,R.y)); if(R.x>.05&&P.x<XD){ float t=(XD-P.x)/R.x; vec3 q=P+R*t; float s=.10+kas*1.1,zt=kt(q.z,-7.3,2.6,s); c=mix(c,uAtL*.26+uSr*.018,kt(q.y,-1.,6.4,s+.1)*(1.-zt)); c=mix(c,vec3(.035,.012,.04)+uAtL*.06,kt(q.y,-1.,4.5,s)*zt); c+=mix(vec3(1.5,.34,.42),vec3(1.5,.85,.32),smoothstep(-3.4,-2.6,q.z))*kt(q.y,3.2,4.05,.10+s)*kt(q.z,-6.6,1.7,s)*uNeonT*.75; c+=(vec3(.60,.10,.07)+vec3(.35,.10,.02))*(uAtL*.7+uSr*.05)*kt(q.y,2.30,2.98,.05+s*.6)*zt; float w=kt(q.y,.42,2.28,s*.8)*kt(q.z,-7.,2.3,s); c=mix(c,(uKl*.50+vec3(.03))*(.45+.55*uTutup),w*.92); } return c; }
  vec3 c; if(R.y>.0){ float t=(YA-P.y)/R.y; vec2 q=(P+R*t).xz; float s=.03+kas*t*.42; float d=exp(-t*.10); c=mix(vec3(.30,.27,.27),uAt*.85,d)+uKl*panel(q,min(s,.9))*2.7*d*(1.-kas*.35)*smoothstep(.0,.10,R.y); } else c=mix(uBw*1.05,vec3(.34,.27,.25),smoothstep(-.7,0.,R.y));
  if(R.x<-.02){ float t=(XD-P.x)/R.x; vec3 q=P+R*t; float w=jendela(q.zy,.04+kas*t*.3); c=mix(c,langitL(normalize(vec3(R.x,max(R.y,.02)+.05,R.z)))*1.0+uJd*vec3(.05),w*.92); } return c; }
vec3 langit(vec3 d){ return envr(vec3(0.,1.4,-.9),d,.3); }
vec3 kaki(vec3 d){ return mix(uBw,uAt,.35); }
vec3 jauh(vec3 c,vec3 P){ return c; }
vec4 keluar(vec3 c){ c=max(c,vec3(0.)); return vec4(c/(1.+max(c.r,max(c.g,c.b))),1.); }
vec3 lampu(vec3 P,vec3 N,float s){ vec3 o=vec3(0.); for(int i=0;i<${NLP};i++){ vec3 d=uLp[i].xyz-P; float r=dot(d,d),R=uLp[i].w; if(R<=0.||r>R*R) continue; float k=1.-r/(R*R); o+=uLw[i]*k*k*clamp((dot(N,d)/sqrt(r+.001)+s)/(1.+s),0.,1.)/(.12+r); } return o; }
`;
const NAUNG = `
uniform sampler2DShadow uBs,uBd; uniform mat4 uMs,uMd;
const vec2 PS[8]=vec2[8](vec2(-.33,.30),vec2(.42,.62),vec2(-.76,-.18),vec2(.16,-.38),vec2(.80,-.10),vec2(-.24,.86),vec2(-.42,-.78),vec2(.52,-.80));
float peta(sampler2DShadow s,mat4 M,vec3 P,float e,float b,float a){ vec3 p=(M*vec4(P,1.)).xyz*.5+.5; if(any(lessThan(p.xy,vec2(.004)))||any(greaterThan(p.xy,vec2(.996)))||p.z>1.) return 1.; p.z-=b; mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a)); float o=0.; for(int i=0;i<8;i++) o+=texture(s,p+vec3(R*PS[i]*e,0.)); return o*.125; }
float putar_(){ return ac(gl_FragCoord.xy*.37)*6.283; }
float teduh(vec3 P,vec3 N){ return peta(uBs,uMs,P+N*.012,.0085,.0016,putar_()); }
float surya(vec3 P,vec3 N){ vec3 d=uSurya; float nl=dot(N,d); if(nl<=0.) return 0.; if(uKp>.5) return nl*peta(uBd,uMd,P+N*.02,.0026,.0011,putar_()); if(d.x>-.03) return 0.; float m=1.; if(P.x>XD+.02&&!diLuar(P)){ float t=(XD-P.x)/d.x; vec3 h=P+d*t; m=jendela(h.zy,.010+t*.012); if(m<.003) return 0.; } return m*nl*peta(uBd,uMd,P+N*.02,.0030,.0012,putar_()); }
float ggx(vec3 N,vec3 H,float a){ float n=max(dot(N,H),0.); float d=n*n*(a*a-1.)+1.; return a*a/(3.1416*d*d); }
`;
const INST = `layout(location=6) in vec4 aI0; layout(location=7) in vec4 aI1; layout(location=8) in vec4 aI2; layout(location=9) in vec4 aT;`;
const V_TOKO = INTI + INST + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in uint aM; layout(location=3) in vec4 aC; layout(location=4) in uvec4 aL; layout(location=5) in vec2 aU;
uniform mat4 uVP; out vec3 P,N,C,O; out vec2 U; out float A,K; flat out int m,l; flat out float X; flat out vec3 W;
void main(){ vec4 q=vec4(aP,1.); m=int(aM); l=int(aL.x); K=float(aL.y)/255.; P=vec3(dot(aI0,q),dot(aI1,q),dot(aI2,q)); N=normalize(vec3(dot(aI0.xyz,aN),dot(aI1.xyz,aN),dot(aI2.xyz,aN))); C=aC.rgb; A=aC.a; U=aU; X=aT.a; W=aT.rgb; O=aP; if(m==14){ float g=sin(uW*1.3+P.x*2.+P.z*1.7)*.5+sin(uW*2.9+P.y*5.)*.3; P.xz+=vec2(g*.010,g*.006)*max(aP.y,0.)*2.; } gl_Position=uVP*vec4(P,1.); }`;
const F_TOKO = INTI + NAUNG + `
in vec3 P,N,C,O; in vec2 U; in float A,K; flat in int m,l; flat in float X; flat in vec3 W; out vec4 o;
uniform sampler2DArray uLabel,uUang; uniform sampler2D uPapan,uLayar,uPt; uniform vec3 uPtA; uniform float uNeon[11]; uniform vec2 uUk;
vec3 tonjol(vec3 n,float h,float k){ vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx); float d=dot(dx,r1); vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(d)*n-k*g+n*1e-9); }
vec3 bk(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.03); }
// bayangan lembut di bawah kaki dan benda yang berdiri di lantai
float injak(vec3 P){ float a=1.; for(int i=0;i<${NKK};i++){ if(uKk[i].z<=0.) continue; vec2 d=(P.xz-uKk[i].xy)/uKk[i].z; a*=1.-uKk[i].w*(1.-smoothstep(.10,1.,length(d))); } return a; }
vec3 pantulan(float s){ vec2 q=gl_FragCoord.xy/uUk; vec3 a=vec3(0.); float g=putar_(); mat2 R=mat2(cos(g),sin(g),-sin(g),cos(g)); for(int i=0;i<5;i++) a+=textureLod(uPt,q+R*PS[i]*s*vec2(uUk.y/uUk.x,1.),0.).rgb; return bk(a*.2); }
void main(){ if(m==3||dot(vec4(P,1.),uKlip)<0.) discard; float ij=1.; vec3 n=normalize(N),E=normalize(uMata-P); float J=length(uMata-P),dk=smoothstep(9.,3.,J); bool luar=diLuar(P); vec3 c=lin(C)*W,em=vec3(0.); float ao=A,kas=.5,f0=.04,lg=0.,sp=1.,tb=0.;
  if(dot(n,E)<0.&&(m==1||m==8||m==14||m==21||m==22)) n=-n;
  if(m==0){ kas=.42; }
  else if(m==1){ kas=.85; sp=.35; c*=.96+.06*bn(O.xy*60.+O.z*50.); }
  else if(m==2){ lg=1.; kas=.24+.10*bn(vec2(O.y*140.,atan(O.x,O.z)*3.)); }
  else if(m==4){ em=c*(1.+K*14.)*mix(1.,uLampu,step(.02,K)); c*=.2; }
  else if(m==5){ vec2 id=floor(U); float r=ac(vec2(id.x,2.)); float g=bn(vec2(U.x*6.,U.y*1.1+r*11.)),h=bn(vec2(U.x*26.,U.y*2.6+r*5.)); c*=(.74+.36*g+.16*h*dk)*mix(.88,1.10,r); float q=fract(U.x); c*=1.-.45*smoothstep(.05,.0,min(q,1.-q)); kas=.45; }
  else if(m==6){ vec2 g=P.xz/.62; vec2 id=floor(g),q=abs(fract(g)-.5); float s=smoothstep(.485,.497,max(q.x,q.y)); float r=ac(id); c*=(.955+.05*r)*(.97+.05*fb(P.xz*2.4+r*9.)); float ak=step(.93,ac(id+7.)); c=mix(c,lin(vec3(.94,.66,.50)),ak*.55); c*=1.-.28*s*smoothstep(16.,5.,J); ij=injak(P); kas=.12; f0=.05; sp=1.; }
  else if(m==7){ kas=.7; sp=.4; c*=.97+.05*bn(vec2(P.x+P.z,P.y)*3.); }
  else if(m==8||m==9){ vec4 t=texture(uLabel,vec3(U,float(l))); c=lin(t.rgb)*W; kas=mix(.38,.16,K); f0=.05; if(m==9){ if(K>.5){ float r=sin(U.x*190.); n=tonjol(n,r*.0012*dk,1.); } float g=bn(O.xy*vec2(30.,22.)+O.z*9.)+.5*bn(O.xy*vec2(70.,54.)); n=tonjol(n,g*.0042*dk,1.); kas=.20; f0=.13; } }
  else if(m==10){ float nv=max(dot(n,E),0.); vec3 t=c; c=mix(c*1.05,c*.35,.30*pow(1.-nv,1.5)); tb=1.; kas=.08; f0=.05; em=t*(uAt*.30+uKl*.10)*(.6+.6*pow(nv,2.)); }
  else if(m==11){ vec3 t=texture(uLayar,U).rgb; em=lin(t)*2.1*uLampu; c=vec3(.01); kas=.16; }
  else if(m==12){ vec4 t=texture(uPapan,U); if(t.a<.35) discard; c=lin(t.rgb/max(t.a,.01))*W; em=c*K*5.*uLampu; kas=.5; }
  else if(m==13){ kas=.95; sp=.2; float g=sin(O.x*260.)*sin(O.y*260.)*.5+bn(O.xy*40.+O.z*30.)*.5; c*=.93+.12*g*dk; }
  else if(m==14){ kas=.45; tb=1.; float v=abs(fract(U.x)-.5)*2.; c*=mix(1.18,.86,v)*(.9+.2*bn(O.xz*30.)); }
  else if(m==15){ kas=.14; f0=.05; c*=.975+.04*fb(P.xz*vec2(7.,2.)); }
  else if(m==16){ kas=.30; f0=.05; if(K>.5){ float g=bn(O.xy*170.+O.z*120.); n=tonjol(n,g*.0022*dk,1.); kas=.36; } else c*=.93+.12*bn(O.xy*70.+O.z*60.); tb=.35; }
  else if(m==17){ float g=fb(P.xz*1.3),h=ac(floor(P.xz*44.)); c=mix(c,vec3(dot(c,vec3(.33))),.5)*(.62+.30*g+.14*h*dk); float b=smoothstep(.26,.60,fb(P.xz*vec2(.55,.34)+3.)); kas=mix(.62,.06,b); c*=mix(1.,.62,b); f0=.04; ij=injak(P); float gr=step(abs(P.x+12.4),.07)*step(.45,fract(P.z*.32)); c=mix(c,lin(vec3(.86,.84,.78)),gr*.85); sp=mix(.55,1.25,b); n=normalize(n+vec3(bn(P.xz*2.3)-.5,0.,bn(P.xz*2.3+9.)-.5)*.05*(1.-b)); }
  else if(m==18){ ij=injak(P); vec2 g=vec2(P.x*1.7+.5*mod(floor(P.z*3.4),2.),P.z*3.4),q=abs(fract(g)-.5); c*=(.82+.22*ac(floor(g)))*(1.-.35*smoothstep(.44,.49,max(q.x,q.y))); kas=.6; sp=.5; }
  else if(m==19){ float v=uNeon[clamp(l,0,10)]; em=c*v*7.5; c=mix(mix(vec3(.10,.085,.11),c*.22,.35),mix(vec3(.35),c,.3),v); kas=mix(.42,.2,v); }
  else if(m==20){ vec2 g=abs(fract(P.xz/vec2(.8,1.)+vec2(.5,.5))-.5); float s=smoothstep(.488,.497,max(g.x,g.y)); float p=panel(P.xz,.006); c*=(1.-.25*s); em=p*uKl*(1.9+.2*sin(P.z*3.))*uLampu+(1.-p)*uKl*.035*panel(P.xz,.5); kas=.9; sp=.1; }
  else if(m==21){ vec4 t=texture(uUang,vec3(U,float(l))); if(t.a<.4) discard; c=lin(t.rgb); kas=.8; sp=.3; }
  else if(m==22){ tb=1.; kas=.35; c*=.95+.1*bn(O.xy*18.+O.z*14.); }
  else if(m==24){ // tanah kampung: jalan tanah, rumput, lalu pasir ke arah laut
    float g=fb(P.xz*.9),h=fb(P.xz*5.),jl=kt(P.z+(g-.5)*1.1,-4.35,-1.55,.42),ps=smoothstep(-8.2,-10.4,P.z+(g-.5)*2.4); jl=max(jl,(1.-smoothstep(.35,.85,abs(P.x-16.+(g-.5)*.8)))*smoothstep(-3.,-5.,P.z)); vec3 rp=mix(vec3(.120,.200,.045),vec3(.26,.32,.085),g)*(.75+.5*h),tn=mix(vec3(.30,.185,.105),vec3(.42,.29,.18),h)*(.82+.3*g),pr=mix(vec3(.60,.47,.31),vec3(.70,.58,.42),h); float alur=smoothstep(.10,.0,abs(abs(P.z+2.95)-.52)-.03)*jl; c=mix(rp,tn*(1.-.22*alur),jl); c=mix(c,pr,ps); float bs=smoothstep(-13.0,-14.2,P.z+sin(P.x*.7+uW*.35)*.35+(g-.5)*.8); c*=mix(1.,.52,bs); kas=mix(.92,.22,bs); f0=.03; sp=mix(.25,1.,bs); ij=injak(P); n=tonjol(n,(h*.03+g*.05)*dk*(1.-bs),1.); }
  else if(m==25){ // laut: ombak, busa di tepi, dan kilau matahari
    float jj=exp(-J*.022); vec2 q=P.xz; vec2 gw=vec2(0.); float a=1.; for(int i=0;i<5;i++){ float f=float(i); vec2 w=vec2(sin(f*2.1+.4),cos(f*1.7)); float t=dot(q,w)*(.8+f*.75)+uW*(.8+f*.28); gw+=w*cos(t)*a*.055; a*=.78; } gw+=(vec2(bn(q*2.6+uW*.5),bn(q*2.6+9.-uW*.4))-.5)*.20*jj; n=normalize(vec3(-gw.x*jj,1.,-gw.y*jj)); float tp=P.z+14.; float dl=1.-exp(-max(-tp,0.)*.10); c=mix(vec3(.16,.42,.38),vec3(.010,.075,.115),dl)*(uAtL*.95+uSr*.10); float nv_=max(dot(n,E),0.),fr_=.02+.98*pow(1.-nv_,5.); vec3 r_=reflect(-E,n); r_.y=abs(r_.y); vec3 lg_=langitL(r_); float gd=pow(max(dot(normalize(reflect(-E,normalize(n+vec3(0.,.35,0.)*0.))),uSurya),0.),220.)*step(.02,uSurya.y); vec3 s_=c+lg_*fr_*.95+uSr*gd*.9; float o1=tp+1.2+sin(P.x*.7+uW*.35)*.35+sin(uW*.55)*.9+(fb(q*1.3)-.5)*1.1; float bs=smoothstep(.30,.0,abs(o1))*.9+smoothstep(.22,.0,abs(o1+2.3+sin(P.x*.4)*.4))*.5; bs*=smoothstep(.30,.62,fb(q*3.2+uW*.12)); s_=mix(s_,uAtL*1.1+uSr*.22,clamp(bs,0.,1.)); float kb=1.-exp(-max(J-14.,0.)*.0085); s_=mix(s_,langitL(normalize(vec3(-E.x,.03,-E.z))),kb); o=keluar(s_); return; }
  else if(m==26){ vec4 t=texture(uLayar,U); if(t.a<.3) discard; c=lin(t.rgb); kas=.42; f0=.045; }
  else if(m==27){ vec2 g=vec2(U.x+.5*mod(floor(U.y),2.),U.y),q=fract(g); float r=ac(floor(g)); float b=pow(abs(sin(U.x*3.1416)),.6)*.5+(1.-q.y)*.5; n=tonjol(n,b*.05*dk,1.); c*=(.72+.45*r)*(1.-.45*smoothstep(.86,1.,q.y))*(.85+.3*bn(P.xz*3.)); kas=.8; sp=.4; }
  else if(m==28){ vec2 g=U*vec2(11.,11.),i=floor(g),q=fract(g); float s=mod(i.x+i.y,2.); float w=s>.5?q.x:q.y,v=s>.5?q.y:q.x; float b=sin(w*3.1416); n=tonjol(n,b*.012*dk,1.); c*=(.70+.42*b)*(1.-.35*smoothstep(.36,.5,abs(v-.5)))*(.86+.28*ac(i)); kas=.75; sp=.4; }
  else if(m==23){ vec2 pw=vec2(abs(n.x)>.5?P.z:P.x,P.y),g=pw*vec2(1.25,.95),id=floor(g),q=fract(g); float sm=smoothstep(26.,9.,J),e=.012+.0012*J,ds=step(abs(n.y),.5),at=ds*step(1.4,P.y); float w=kt(q.x,.25,.75,e)*kt(q.y,.31,.80,e)*at,bk=kt(q.x,.195,.805,e)*kt(q.y,.255,.855,e)*at-w,am=kt(q.x,.155,.845,e)*kt(q.y,.200,.262,e)*at; vec2 b=vec2(pw.x*4.6+.5*mod(floor(pw.y*8.),2.),pw.y*8.),bq=abs(fract(b)-.5); float nt=smoothstep(.40,.49,max(bq.x*.96,bq.y))*ds; c*=(.90+.20*ac(floor(b))*sm)*(1.-.30*nt*sm)*(.86+.22*fb(pw*.55)); c*=mix(1.,.62,smoothstep(.55,.0,P.y)*ds); float lt=kt(q.y,.965,1.05,e)*at; c=mix(c,c*1.5+.03,lt*.7); c=mix(c,mix(c*1.35,vec3(.62,.57,.50),.72),clamp(bk,0.,1.)); c=mix(c,vec3(.55,.51,.46),am); c*=1.-.45*kt(q.y,.13,.20,e*2.)*kt(q.x,.17,.83,e)*at; float r=ac(id+floor(C.r*91.)),ny=step(r,.30+.34*uMalam); float ks=max(smoothstep(.016+e,.010,abs(q.x-.5)),smoothstep(.016+e,.010,abs(q.y-.60)))*w; float tr=(1.-kt(q.x,.33,.67,.03))*step(.35,fract(r*17.)); vec3 h=mix(vec3(1.9,1.05,.42),mix(vec3(.9,1.1,1.5),vec3(1.7,.62,.55),step(.93,fract(r*37.))),step(.84,fract(r*37.))); h*=(1.-.55*tr*(.8+.2*sin(q.x*150.)))*(.72+.5*q.y); c=mix(c,vec3(.03,.035,.06),w*.85); c=mix(c,vec3(.42,.38,.34),ks*.9); em=(h*ny*(.20+.80*uMalam)+langitL(vec3(-.4,.35,.3))*(1.-ny)*.20)*w*(1.-ks); kas=.9; sp=.15; }
  c*=ij; float nl=max(dot(n,KUNCI),0.),nv=max(dot(n,E),0.),fr=pow(1.-nv,5.); vec3 s;
  if(luar){ vec3 am=mix(uBwL,uAtL,n.y*.5+.5)*ao; vec3 d=(uKp>.5?vec3(0.,2.0,-.35):vec3(XD+.2,1.5,clamp(P.z,-6.5,2.)))-P; float r=length(d); float glw=clamp((dot(n,d)/r+.25)/1.25,0.,1.)/(1.+r*r*.22); s=c*(am+uKl*1.15*glw*uTutup+surya(P,n)*uSr); }
  else { float by=nl>0.?teduh(P,n):0.; vec3 am=mix(uBw,uAt,n.y*.5+.5)*ao; float lt=tb>0.?mix(nl,clamp((dot(n,KUNCI)+.5)/1.5,0.,1.),tb):nl; s=c*(1.-lg)*(lt*mix(by,1.,.10)*uKl+am+lampu(P,n,.2)*mix(ao,1.,.4)+surya(P,n)*uSr); }
  vec3 F0=mix(vec3(f0),c,lg),F=F0+(max(vec3(1.-kas),F0)-F0)*fr; vec3 R=reflect(-E,n); vec3 rf;
  if(uPtA.y>.5&&n.y>.9&&abs(P.y-uPtA.x)<.012&&(m==15||m==6||m==17||m==18)){ rf=pantulan(m==15?.0035:m==6?.0045:.0030)*mix(1.,ij,.4); F=vec3(m==15?.075+.62*fr:m==6?.07+.50*fr:(.05+.62*fr)*mix(1.,.30,smoothstep(.10,.60,kas))); } else rf=m==17?envr(P,normalize(R+vec3(0.,0.,(bn(P.xz*3.1)-.5)*.10)),kas+.16)*ij:envr(P,R,kas); if(uPtA.y<.5&&m==17) F=vec3((.05+.55*fr)*mix(1.,.45,smoothstep(.10,.60,kas)));
  s+=rf*F*mix(ao,1.,.35)*sp*(1.-kas*.45); s+=c*lg*mix(uBw,uAt,n.y*.5+.5)*.35;
  s+=c*pow(1.-nv,3.)*uAt*.22*ao; s+=em; if(X>0.) s=mix(s,s*1.25+vec3(.16,.13,.06),X*(.4+.6*pow(1.-nv,1.5))); if(X<0.) s=mix(s,vec3(dot(s,vec3(.3,.5,.2)))*.6,-X);
  if(uKp>.5&&luar){ float kb=1.-exp(-max(J-12.,0.)*.0088); s=mix(s,langitL(normalize(vec3(-E.x,.05,-E.z)))*.95,kb); }
  o=keluar(s); }`;
// kaca: tembus, memantulkan ruang
const F_KACA = INTI + `
in vec3 P,N,C,O; in vec2 U; in float A,K; flat in int m,l; flat in float X; flat in vec3 W; out vec4 o;
void main(){ if(m!=3) discard; vec3 n=normalize(N),E=normalize(uMata-P); if(dot(n,E)<0.) n=-n; float nv=max(dot(n,E),0.),fr=.045+.85*pow(1.-nv,5.); vec3 r=envr(P+n*.05,reflect(-E,n),.02); float a=.05+K*.4; vec3 c=lin(C)*mix(uAt,uAtL,step(P.x,XD+.02))*a; float g=smoothstep(.02,.0,abs(fract((O.x+O.y*.6+O.z)*.42)-.5)-.05)*.03; vec3 s=c+r*fr+uAt*g; o=vec4(s/(1.+max(s.r,max(s.g,s.b))),clamp(a+fr,0.,1.)); }`;
// tokoh: kulit Tarung Senja, cahayanya ikut ruang toko
const AWAL_T = UMUM + LANGIT + TERANG, TAMBAH_T = INTI.slice(UMUM.length);
const TERANG_T = TERANG.replace('uniform sampler2D uSky;', '').replace(/vec2 uvL[^\n]*\n/, '').replace(/vec3 langit\(vec3 d,float l\)[^\n]*\n/, 'vec3 langit(vec3 d,float l){ return langit(d); }\n').replace(/vec3 balik\(vec3 c\)[^\n]*\n/, '').replace(/vec4 keluar\(vec3 c,float jauh\)[^\n]*\n/, '').replace(/kabut\(R\)/g, 'kaki(R)');
const F_ORANG = UMUM + TAMBAH_T + TERANG_T + `uniform vec3 uKlT; uniform float uLuar,uGsr; vec3 geserW(vec3 c){ vec3 k=vec3(.57735); float a=uGsr*6.28318; return max(c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a)),0.); }` + F_TOKOH.slice(AWAL_T.length)
  .replace(/vec3 kl=hr\(vec3\(2\.05,1\.72,1\.42\),vec3\([^)]*\),vec3\([^)]*\)\);/, 'vec3 kl=uKlT;')
  .replace(/vec3 at=hr\(.*?\)\),bw=hr\(.*?\)\);/, 'vec3 at=mix(uAt*.80,uAtL,uLuar),bw=mix(uBw*.95,uBwL,uLuar);')
  .replace('lampuDekat(P,n,.25+.3*sss)', '(lampuDekat(P,n,.25+.3*sss)+lampu(P,n,.25+.3*sss)*.85)')
  .replace(/vec3 ws=hr\([^;]*;/, 'vec3 ws=uSr*.42+uKl*.10;')
  
  .replace('cr=c; float nv=max(dot(n,E),0.);', 'if(uGsr>0.&&m!=0&&m!=2&&m!=5) c=geserW(c); cr=c; float nv=max(dot(n,E),0.);')
  .replace(/o=keluar\(out_,J\); }/, 'o=keluar(out_); }');
const V_ORANG = V_TOKOH.replace(UMUM, INTI);
const F_LANGIT2 = INTI + `in vec2 u; out vec4 o; uniform mat4 uIV; void main(){ vec4 a=uIV*vec4(u*2.-1.,1.,1.); vec3 d=normalize(a.xyz/a.w-uMata); vec3 c=langitL(d); float y=max(d.y,.02); vec2 q=d.xz/(y+.22)*1.5; float g=fb(q*vec2(.7,2.1)+vec2(uW*.006,3.)); float k=smoothstep(.50,.80,g)*smoothstep(.0,.22,d.y)*(1.-uMalam*.75); vec3 aw=mix(uL0*1.15+uWs*.10,uL1*1.3,smoothstep(.0,.55,d.y)); c=mix(c,aw,k*.62); vec2 sq=(uKp>.5?vec2(atan(d.x,-d.z)*1.2,d.y):d.zy/max(abs(d.x),.25))*30.,si=floor(sq); float sr_=ac(si+3.); vec2 sf=fract(sq)-.5-(vec2(ac(si+11.),ac(si+23.))-.5)*.6; float st=step(.86,sr_)*smoothstep(.085*(.6+fract(sr_*91.)),.0,length(sf))*uMalam*smoothstep(.10,.34,d.y)*(1.-k*.8)*(.75+.25*sin(uW*1.7+sr_*400.)); c+=st*vec3(.95,.95,1.05)*(.5+fract(sr_*57.)); o=keluar(c); }`;
const V_PART = INTI + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 aL; layout(location=2) in vec4 aW; layout(location=3) in vec2 aX; uniform mat4 uVP; uniform vec3 uKn,uNk; out vec2 q; out vec4 c; flat out float x; void main(){ q=aQ; c=aW; x=aX.y; float s=sin(aX.x),k=cos(aX.x); vec2 r=mat2(k,s,-s,k)*aQ*aL.w; gl_Position=uVP*vec4(aL.xyz+uKn*r.x+uNk*r.y,1.); }`;
const F_PART = INTI + `in vec2 q; in vec4 c; flat in float x; out vec4 o; void main(){ float r=length(q),a=0.; vec3 s=c.rgb; if(x<.5) a=pow(max(1.-r,0.),2.); else if(x<1.5){ vec2 p=abs(q); a=max(smoothstep(.10,.0,p.x)*(1.-p.y),smoothstep(.10,.0,p.y)*(1.-p.x)); a=max(a,pow(max(1.-r*1.8,0.),2.)); } else if(x<2.5){ vec2 p=q*vec2(1.1,-1.1)+vec2(0.,.25); p.x=abs(p.x); float h=length(p-vec2(.38,.32))-.42; float k=max(dot(p,normalize(vec2(1.,-1.1)))-.60*.66,-(p.y-.30)); a=smoothstep(.05,-.05,min(h,max(k,p.y-.42))); } else if(x<3.5) a=smoothstep(1.,.86,max(abs(q.x),abs(q.y)*1.6)); else if(x<4.5) a=smoothstep(.12,.0,abs(r-.80)); else a=smoothstep(.05,.0,abs(q.x))*(1.-abs(q.y)); a*=c.a; vec3 e=s/(1.+max(s.r,max(s.g,s.b))); o=vec4(e*a,x>.5&&x<1.5||x<.5?a*.25:a); }`;
const V_BYT = UMUM + INST + `layout(location=0) in vec3 aP; layout(location=2) in uint aM; uniform mat4 uVP; flat out int m; void main(){ m=int(aM); vec4 q=vec4(aP,1.); gl_Position=uVP*vec4(dot(aI0,q),dot(aI1,q),dot(aI2,q),1.); }`;
const F_BYT = `#version 300 es
precision highp float; flat in int m; void main(){ if(m==3||m==20||m==4) discard; }`;
const F_CERAH = UMUM + `in vec2 u; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uAwal; vec3 b(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); } vec3 am(vec2 p){ vec3 c=texture(uT,p).rgb; if(uAwal>.5){ c=b(c); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(1.25,3.2,l); c=c/(1.+max(c.r,max(c.g,c.b))*.22); } return c; } void main(){ o=vec4((am(u)*4.+am(u+uPx)+am(u-uPx)+am(u+vec2(uPx.x,-uPx.y))+am(u+vec2(-uPx.x,uPx.y)))/8.,1.); }`;
const F_LEMBUT = UMUM + `in vec2 u; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; vec3 b(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.05); } void main(){ vec3 s=b(texture(uT,u).rgb)*.6; float w=.6; for(int i=0;i<14;i++){ float a=float(i)*2.39996,r=sqrt((float(i)+.7)/14.)*3.4; vec3 t=b(texture(uT,u+vec2(cos(a),sin(a))*uPx*r).rgb); float k=1.+max(t.r,max(t.g,t.b))*.6; s+=t*k; w+=k; } s/=w; o=vec4(s/(1.+max(s.r,max(s.g,s.b))),1.); }`;
const F_AKHIRK = UMUM + `in vec2 u; out vec4 o; uniform sampler2D uT,uB1,uB2,uB3,uHl; uniform highp sampler2D uDp; uniform vec2 uUk; uniform vec3 uGr; uniform vec4 uFk,uRp; vec3 b(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }
vec3 film(vec3 x){ x*=.66; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec3 c=b(texture(uT,u).rgb); if(uFk.w>.01){ vec2 e_=1./uUk; float z=max(texture(uDp,u).r,max(max(texture(uDp,u+vec2(e_.x,0.)).r,texture(uDp,u-vec2(e_.x,0.)).r),max(texture(uDp,u+vec2(0.,e_.y)).r,texture(uDp,u-vec2(0.,e_.y)).r))); float d=uFk.x*uFk.y/(uFk.y-z*(uFk.y-uFk.x)); float k=clamp((d-uFk.z)/(uFk.z*.9),0.,1.);  c=mix(c,b(texture(uHl,u).rgb),smoothstep(.06,.62,k)); } c+=texture(uB1,u).rgb*.09+texture(uB2,u).rgb*.13+texture(uB3,u).rgb*.18; c=film(c*uGr); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,1.10); c=mix(c,c*c*(3.-2.*c),.22); vec2 q=u-.5; c*=1.-.20*smoothstep(.42,1.05,length(q*vec2(min(uUk.x/uUk.y,1.3),1.))*1.3); c=mix(c,uRp.rgb,uRp.a); c+=(ac(gl_FragCoord.xy+fract(uW))-.5)*.011; o=vec4(c,1.); }`;
const V_BYO = V_TOKOH, F_KOSONGK = `#version 300 es
precision highp float; void main(){}`;
