// Shader Balap Senja: dunia lintasan, benda berulang, partikel, dan layar akhir. Matematika, langit, dan kulit tokoh dipinjam dari Tarung Senja.
'use strict';
const TERANG2 = `
uniform sampler2DShadow uBs,uBd; uniform mat4 uMs,uMd; uniform sampler2D uSky; uniform vec4 uKb; uniform vec3 uKl,uAt,uBw;
vec2 uvL(vec3 d){ float el=asin(clamp(d.y,-.05,1.)); return vec2(atan(d.x,-d.z)/6.28318+.5,sqrt(clamp((el+.06)/1.6307,0.,1.))); }
vec3 balik(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.012); }
vec3 langit(vec3 d,float l){ return balik(textureLod(uSky,uvL(d),l).rgb); }
float peta(sampler2DShadow s,mat4 M,vec3 P,float e,float b){ vec3 p=(M*vec4(P,1.)).xyz*.5+.5; if(any(lessThan(p.xy,vec2(.004)))||any(greaterThan(p.xy,vec2(.996)))) return 1.; p.z-=b; return (texture(s,p+vec3(e,e*.4,0.))+texture(s,p+vec3(-e*.4,e,0.))+texture(s,p+vec3(-e,-e*.4,0.))+texture(s,p+vec3(e*.4,-e,0.)))*.25; }
float teduh(vec3 P,vec3 N){ vec3 Q=P+N*.10; return min(peta(uBs,uMs,Q,uKb.z,.0012),peta(uBd,uMd,P+N*.03,.0011,.0012)); }
vec3 jauh(vec3 c,vec3 P){ vec3 d=P-uMata; float J=length(d); vec3 r=d/J; float k=1.-exp(-max(J-uKb.y,0.)*uKb.x); return mix(c,kabut(r),clamp(k,0.,.94)); }
vec4 keluar(vec3 c){ c=max(c,vec3(0.)); return vec4(c/(1.+max(c.r,max(c.g,c.b))),1.); }
float ggx(vec3 N,vec3 H,float a){ float n=max(dot(N,H),0.); float d=n*n*(a*a-1.)+1.; return a*a/(3.1416*d*d); }
`;
const V_DUNIA = UMUM + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in uint aM; layout(location=3) in vec4 aC; layout(location=4) in vec4 aL; layout(location=5) in vec2 aU;
uniform mat4 uVP; out vec3 P,N,C,L; out vec2 U; out float A,K; flat out int m;
void main(){ P=aP; N=aN; m=int(aM); C=aC.rgb; A=aC.a; L=aL.rgb; K=aL.a*12.; U=aU; if(m==8){ float g=sin(uW*2.1+P.x*1.1+P.z*.9)*.5+sin(uW*3.7+P.y*2.+P.x)*.25; P.y+=g*.05*K; P.x+=g*.05*K; P.z+=g*.04*K; } if(m==5){ float g=sin(uW*1.3+P.x*.5+P.z*.4); P.x+=g*.05*K; P.z+=g*.03*K; } gl_Position=uVP*vec4(P,1.); }`;
const F_DUNIA = UMUM + LANGIT + TERANG2 + `
in vec3 P,N,C,L; in vec2 U; in float A,K; flat in int m; out vec4 o; uniform sampler2D uPapan; uniform float uJalan;
vec3 tonjol(vec3 n,float h,float k){ vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx); float d=dot(dx,r1); vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(d)*n-k*g+n*1e-9); }
void main(){ vec3 n=normalize(N),E=normalize(uMata-P); float J=length(uMata-P); if(dot(n,E)<0.&&(m==8||m==5||m==13)) n=-n; vec3 c=lin(C),em=vec3(0.),lm=L*L*4.; float ao=A,kas=.8,kl=0.; vec2 id=floor(U),q=fract(U); float dk=smoothstep(70.,12.,J);
  if(m==7){ // jalan: U.x menyamping (meter), U.y sepanjang (meter), K setengah lebar
    float x=U.x,ax=abs(x),aa=fwidth(x)+.004,ay=fwidth(U.y)+.01; float g=bn(P.xz*.55),g2=dk>.01?bn(P.xz*9.):.5; c*=.86+.22*g+.14*(g2-.5)*dk; float jl=smoothstep(1.5,.0,abs(ax-K*.42)-.35); c*=1.-.12*jl;
    float gs=smoothstep(aa,-aa,abs(ax-(K-.42))-.075); float pt=smoothstep(aa,-aa,ax-.085)*smoothstep(ay,-ay,abs(fract(U.y/6.)-.5)*6.-1.5); float ct=(gs+pt)*(.72+.28*smoothstep(.25,.5,g2+.2)); c=mix(c,uJalan>1.5?vec3(.85,.80,.55):vec3(.92,.86,.72),clamp(ct,0.,1.)*.9);
    if(uJalan>1.5){ float gn=smoothstep(.42,.60,bn(P.xz*.21+3.)*.7+bn(P.xz*.9)*.3); kas=mix(.42,.10,gn); c*=mix(1.,.62,gn); kl=mix(.35,1.,gn); n=normalize(n+vec3(g2-.5,0.,bn(P.zx*9.)-.5)*.05*dk*(1.-gn)); } else { kas=.62; kl=.25; } }
  else if(m==9){ float s=step(.5,fract(U.y*.5)); c=mix(c,vec3(.93,.90,.84),s); kas=.5; }
  else if(m==6){ float g=bn(P.xz*.11)*.55+bn(P.xz*.47)*.3+bn(P.xz*2.3)*.15; float r=dk>.01?bn(P.xz*vec2(14.,11.)):.5; c*=.74+.52*g+.20*(r-.5)*dk; if(K>.5){ vec2 k=abs(fract(P.xz*.62+vec2(floor(P.z*.62)*.5,0.))-.5); c*=1.-.24*smoothstep(.44,.49,max(k.x,k.y))*dk; } }
  else if(m==1||m==22){ float aa=fwidth(U.x)+fwidth(U.y),ds=smoothstep(1.3,.4,aa),r=ac(id+floor(C.rg*37.)); vec2 b=m==1?vec2(.25,.22):vec2(.12,.16); vec2 e=smoothstep(b-.03,b+.03,q)*smoothstep(b-.03,b+.03,1.-q); float w=e.x*e.y; vec2 bi=smoothstep(b-.09,b-.06,q)*smoothstep(b-.09,b-.06,1.-q); float bk=bi.x*bi.y-w; float on=step(hr(.60,m==1?.38:.45,1.1),r); vec3 wj=mix(vec3(2.2,1.15,.42),vec3(1.9,1.45,.80),ac(id+9.)); if(ac(id+21.)>.90) wj=vec3(.55,1.1,1.7);
    float ks=m==1?1.-.8*max(smoothstep(.022,.010,abs(q.x-.5)),smoothstep(.022,.010,abs(q.y-.58))):1.; vec3 rf=langit(reflect(-E,n),3.); vec3 jd=mix(rf*hr(.55,.35,.60)+vec3(.02,.025,.05),wj*(.55+.6*ac(id+33.))*(.75+.5*(1.-q.y)),on)*ks; float rt=(1.-2.*b.x)*(1.-2.*b.y); vec3 rj=mix(c*.35,wj*.5,(1.-hr(.60,.42,1.1))*.8); c=mix(c,min(c*1.35+.05,vec3(1.)),bk*ds*.8); em=mix(rj*rt,jd*w,ds)*hr(.46,.52,.62); c*=1.-mix(rt,w,ds); }
  else if(m==11){ float w=step(.05,q.x)*step(q.x,.95)*step(U.y,.70); float s=step(.5,ac(id+3.)); float rl=step(.80,ac(id+11.)); vec3 rk=mix(vec3(2.1,1.15,.45),vec3(1.0,.42,.25),step(.45,bn(vec2(U.x*11.,floor(U.y*6.)*5.)))*step(U.y,.45)*.8); float ti=smoothstep(.02,.0,abs(q.x-.36))+smoothstep(.02,.0,abs(q.x-.66)); vec3 pn=mix(c*.6,vec3(.55,.60,.66),.6)*(.75+.25*step(.5,fract(U.y*22.))); em=w*(1.-rl)*rk*(1.-ti*.8)*(.45+.6*U.y)*hr(.52,.70,.30); c=mix(c,pn,w*rl); c*=1.-w*(1.-rl)*.9; }
  else if(m==2){ float aa=smoothstep(.9,.25,fwidth(U.x)+fwidth(U.y)); vec2 g=vec2(U.x+.5*mod(id.y,2.),U.y); float gl=pow(abs(sin(U.x*6.28318)),.6)*.6+(1.-fract(g.y))*.6; if(J<45.) n=tonjol(n,gl*.05*aa,1.); c*=1.+aa*(-.38*smoothstep(.78,1.,fract(U.y))+.24*(ac(floor(vec2(U.x*2.,U.y)))-.5)); kas=.6; kl=.2; }
  else if(m==3){ em=c*hr(1.8,2.5,.9); c*=.2; }
  else if(m==12){ float r=smoothstep(.12,.0,q.x)+smoothstep(.88,1.,q.x); em=mix(vec3(2.3,.62,.12),vec3(.9,.14,.04),r)*hr(.72,.95,.32)*(1.+.08*sin(uW*4.+P.x*3.)); }
  else if(m==5){ float g=dk>.01?bn(P.xy*5.+P.z*4.)*.6+bn(P.zy*13.)*.4:.5; c*=.70+.62*g; em=c*pow(max(dot(-E,KUNCI),0.),3.)*uKl*.35; if(J<40.) n=tonjol(n,g*.10,1.); }
  else if(m==8){ float s=step(.5,fract(U.x)); c=mix(c,vec3(.95,.92,.86),s*step(.5,U.y)); em=c*max(dot(-n,KUNCI),0.)*uKl*.25; }
  else if(m==13||m==14){ vec4 t=texture(uPapan,U); c=lin(t.rgb); em=c*(m==14?hr(.9,1.35,.35):hr(.16,.45,.02)); if(m==14&&t.a<.4) discard; kas=.4; }
  else if(m==15){ float ii=floor(U.x),r=ac(vec2(ii,floor(U.y/3.+ac(vec2(ii,2.))))); float g=bn(vec2(U.x*8.,U.y*.6+r*9.)); c*=(.72+.36*g)*mix(.84,1.12,r); float cl=smoothstep(.05,.0,min(q.x,1.-q.x)); c*=1.-.6*cl*dk; kas=.6; kl=.15; }
  else if(m==16){ float g=fb(P.xz*.6+P.y*.5); c*=.78+.44*g; if(J<50.) n=tonjol(n,g*.18,1.); }
  else if(m==18){ float k=fract(U.y-abs(U.x)*.55-uW*2.2); float w=smoothstep(.0,.08,k)*smoothstep(.55,.47,k); float t=smoothstep(1.,.93,abs(U.x)); em=mix(vec3(.55,.10,.02),vec3(3.6,1.9,.30),w)*t*hr(.85,1.1,.75); c*=.1; }
  else if(m==20){ float k=fract(U.y*.45-abs(fract(U.x*.28)-.5)*1.1); c=mix(c,lin(vec3(.86,.22,.12)),step(.5,k)); kas=.5; }
  else if(m==19){ vec2 g=U*.9; vec2 f=fract(g),d=floor(g); float jl=max(smoothstep(.06,.03,abs(f.x-.5)),smoothstep(.06,.03,abs(f.y-.5))); float s1=ac(d+floor(f*8.)*1.7); em=vec3(1.,.55,.22)*jl*.30+mix(vec3(1.,.62,.28),vec3(.3,.7,1.),step(.7,ac(d)))*step(.90,s1)*.9; float mb=step(.93,bn(vec2(U.x*1.6+uW*1.4,floor(U.y*.9)*7.)))*smoothstep(.05,.02,abs(f.y-.52)); em+=vec3(2.6,2.2,1.5)*mb; c*=.6; }
  float nl=dot(n,KUNCI),by=nl>0.?teduh(P,n):0.; vec3 am=mix(uBw,uAt,n.y*.5+.5)*ao; vec3 s=c*(max(nl,0.)*by*uKl+am+lm*mix(ao,1.,.4)); float nv=max(dot(n,E),0.),fr=pow(1.-nv,5.);
  if(kl>0.){ vec3 H=normalize(KUNCI+E); s+=uKl*ggx(n,H,kas*kas)*max(nl,0.)*by*.04*kl; vec3 R=reflect(-E,n); R.y=abs(R.y)+.01; vec3 rf=min(langit(R,1.+kas*7.),vec3(.95)); s+=(rf*(.04+.80*fr*(1.-kas))+lm*.34*(uJalan>1.5&&m==7?1.:0.)*(.4+.6*fr))*kl; }
  s+=em; o=keluar(jauh(s,P)); }`;
const V_BNDA = UMUM + `
layout(location=0) in vec3 aP; layout(location=1) in uvec2 aM; layout(location=2) in vec4 aN; layout(location=3) in vec4 aC; layout(location=6) in vec4 aI0; layout(location=7) in vec4 aI1; layout(location=8) in vec4 aI2; layout(location=9) in vec4 aT;
uniform mat4 uVP; uniform float uBesar; out vec3 P,N,C; out float A,D; flat out int m; flat out float X; out vec3 O;
void main(){ O=aP*uBesar; vec4 q=vec4(O,1.); P=vec3(dot(aI0,q),dot(aI1,q),dot(aI2,q)); N=vec3(dot(aI0.xyz,aN.xyz),dot(aI1.xyz,aN.xyz),dot(aI2.xyz,aN.xyz)); m=int(aM.x); A=float(aM.y)/255.; X=aT.a; C=m==5?lin(aC.rgb*aT.rgb):lin(aC.rgb); D=q.y; gl_Position=uVP*vec4(P,1.); }`;
const F_BNDA = UMUM + LANGIT + TERANG2 + `
in vec3 P,N,C,O; in float A,D; flat in int m; flat in float X; out vec4 o;
void main(){ vec3 n=normalize(N),E=normalize(uMata-P); if(dot(n,E)<0.) n=-n; vec3 c=C; float kas=.30,f0=.045,lg=0.,cc=1.; vec3 em=vec3(0.); float ao=A*mix(A,1.,.4);
  if(m==1){ kas=.85; cc=0.; f0=.03; } else if(m==2){ kas=.24; lg=1.; } else if(m==3){ kas=.26; lg=1.; } else if(m==4){ em=c*hr(1.9,3.0,.9); } else if(m==6){ kas=.55; cc=.15; } else if(m==7){ kas=.08; f0=.10; }
  else if(m==8){ vec2 u=vec2(O.x+O.z,O.y+O.x*.5-O.z*.5)*4.4; vec2 w=vec2(u.x+u.y,u.x-u.y)*.75,f=fract(w)-.5; float s=mod(floor(w.x)+floor(w.y),2.); float r=s>.5?f.x:f.y; float tp=1.-smoothstep(.34,.5,abs(r)); c=mix(lin(vec3(.98,.86,.26)),lin(vec3(.50,.78,.20)),s)*(.55+.55*tp); em=c*.32; kas=.45; cc=.4; }
  float nl=dot(n,KUNCI),by=nl>0.?teduh(P,n):0.; vec3 am=mix(uBw,uAt,n.y*.5+.5)*ao*1.10; vec3 F0=mix(vec3(f0),c,lg); vec3 s=c*(1.-lg)*(max(nl,0.)*by*uKl+am); vec3 H=normalize(KUNCI+E); float nv=max(dot(n,E),0.),fr=pow(1.-nv,5.); vec3 F=F0+(max(vec3(1.-kas),F0)-F0)*fr; s+=F*ggx(n,H,kas*kas+.01)*max(nl,0.)*by*uKl*.7;
  vec3 R=reflect(-E,n); vec3 rf=R.y>-.05?langit(R,1.+kas*7.):mix(kabut(R),uBw*.35,.75); s+=rf*F*mix(ao,1.,.3)*(lg>.5?1.1:1.)*(.25+.75*max(cc,lg)); s+=c*lg*am*.5;
  float rm=pow(1.-nv,3.); s+=(c*.7+.06)*rm*uAt*.9*ao; s+=em; if(X>0.){ s=mix(s,vec3(2.6,2.4,2.),clamp(X,0.,1.)*(.35+.65*rm)); } if(X<0.){ if(ac(floor(gl_FragCoord.xy*.5))<-X) discard; } o=keluar(jauh(s,P)); }`;
// tokoh: pakai kulit Tarung Senja, hanya kabutnya disamakan
const F_ORANG = F_TOKOH.replace('uniform sampler2DArray uPola,uMuka;', 'uniform sampler2DArray uPola,uMuka; uniform vec4 uKb;').replace('o=keluar(out_,J); }', 'o=vec4(keluar(mix(out_,kabut(-E),clamp((1.-exp(-max(J-uKb.y,0.)*uKb.x)),0.,.9)),J).rgb,1.); }');
const V_BDUNIA = UMUM + `layout(location=0) in vec3 aP; uniform mat4 uVP; void main(){ gl_Position=uVP*vec4(aP,1.); }`;
const F_LATAR = UMUM + `in vec2 u; out vec4 o; uniform mat4 uIV; uniform sampler2D uSky; void main(){ vec4 a=uIV*vec4(u*2.-1.,1.,1.); vec3 d=normalize(a.xyz/a.w-uMata); d.y=max(d.y,-.02); float el=asin(clamp(d.y,-.05,1.)); vec2 t=vec2(atan(d.x,-d.z)/6.28318+.5,sqrt(clamp((el+.06)/1.6307,0.,1.))); o=vec4(textureLod(uSky,t,0.).rgb,1.); }`;
const V_LAUT = UMUM + `layout(location=0) in vec2 aP; uniform mat4 uVP; uniform vec4 uLaut; out vec3 P; void main(){ P=vec3(aP.x*620.+uLaut.x,uLaut.y,aP.y*620.+uLaut.z); gl_Position=uVP*vec4(P,1.); }`;
const F_LAUT = UMUM + LANGIT + TERANG2 + `in vec3 P; out vec4 o; void main(){ vec3 E=normalize(uMata-P); float J=length(uMata-P),dk=smoothstep(160.,6.,J); vec2 p=P.xz; float w=uW; float a=bn(p*.32+vec2(w*.35,w*.2)),b=bn(p*.9-vec2(w*.5,-w*.3)),c_=bn(p*2.7+vec2(-w*.6,w*.7)); vec3 n=normalize(vec3((a-.5)*.30+(b-.5)*.24+(c_-.5)*.20*dk,1.,(bn(p*.32+31.-w*.3)-.5)*.30+(bn(p*.9+17.+w*.4)-.5)*.24+(bn(p*2.7+9.)-.5)*.20*dk)); float nv=max(dot(n,E),0.),fr=.03+.97*pow(1.-nv,5.); vec3 R=reflect(-E,n); R.y=abs(R.y); vec3 rf=langit(R,2.); vec3 dl=mix(vec3(.010,.16,.23),vec3(.035,.42,.44),smoothstep(.25,.8,a*.6+b*.4))*hr(.55,.10,1.); vec3 H=normalize(KUNCI+E); vec3 s=mix(dl*(uAt+uKl*.35),rf,fr*.75)+uKl*pow(max(dot(n,H),0.),260.)*3.; float bh=smoothstep(.70,.78,b*.55+c_*.45)*dk*.5; s+=bh*(uAt+uKl*.5); o=keluar(jauh(s,P)); }`;
// partikel menghadap kamera: 0 asap, 1 percik, 2 bintang, 3 cincin, 4 konfeti, 5 api
const V_PART = UMUM + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 aL; layout(location=2) in vec4 aC; layout(location=3) in vec2 aX; uniform mat4 uVP; uniform vec3 uKn,uNk; out vec2 q; out vec4 c; flat out float x; void main(){ q=aQ; c=aC; x=aX.y; float s=sin(aX.x),k=cos(aX.x); vec2 r=vec2(aQ.x*k-aQ.y*s,aQ.x*s+aQ.y*k)*aL.w; if(x==4.) r.x*=cos(aX.x*3.); gl_Position=uVP*vec4(aL.xyz+uKn*r.x+uNk*r.y,1.); }`;
const F_PART = UMUM + `in vec2 q; in vec4 c; flat in float x; out vec4 o; vec4 pr(vec3 s,float a){ vec3 e=s/(1.+max(s.r,max(s.g,s.b))); return vec4(e*a,a); }
void main(){ float r=length(q); if(x<.5){ float a=smoothstep(1.,.15,r)*c.a; float t=.75+.35*q.y; if(a<.004) discard; o=pr(c.rgb*t,a); } else if(x<1.5){ float a=pow(max(1.-r,0.),2.2)*c.a; o=vec4(c.rgb/(1.+max(c.r,max(c.g,c.b)))*a,a*.15); } else if(x<2.5){ float k=atan(q.x,q.y),b=.52+.40*cos(k*5.); float a=smoothstep(b+.05,b-.05,r)*c.a; o=pr(c.rgb,a); } else if(x<3.5){ float a=smoothstep(.16,.0,abs(r-.82))*c.a; o=pr(c.rgb,a); } else if(x<4.5){ float a=step(max(abs(q.x)*1.4,abs(q.y)),.7)*c.a; o=pr(c.rgb,a); } else { vec2 p=q; p.y+=.2; float a=smoothstep(.9,.0,length(p*vec2(1.6,.9)))*c.a; vec3 w=mix(c.rgb,vec3(3.,2.8,2.4),smoothstep(.45,.95,a/max(c.a,.01))); o=vec4(w/(1.+max(w.r,max(w.g,w.b)))*a,a*.25); } }`;
const V_BEKAS = UMUM + `layout(location=0) in vec3 aP; layout(location=1) in vec4 aC; uniform mat4 uVP; out vec4 c; void main(){ c=aC; gl_Position=uVP*vec4(aP,1.); gl_Position.z-=.0012*gl_Position.w; }`;
const F_BEKAS = UMUM + `in vec4 c; out vec4 o; void main(){ o=vec4(c.rgb*c.a,c.a); }`;
const F_KOSONG2 = `#version 300 es
precision highp float; void main(){}`;
const F_CERAH = UMUM + `in vec2 u; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uAwal; vec3 b(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); } vec3 am(vec2 p){ vec3 c=texture(uT,p).rgb; if(uAwal>.5){ c=b(c); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(1.05,2.6,l); c=c/(1.+max(c.r,max(c.g,c.b))*.25); } return c; } void main(){ o=vec4((am(u)*4.+am(u+uPx)+am(u-uPx)+am(u+vec2(uPx.x,-uPx.y))+am(u+vec2(-uPx.x,uPx.y)))/8.,1.); }`;
const F_LAYAR2 = UMUM + `in vec2 u; out vec4 o; uniform sampler2D uT,uB1,uB2,uB3; uniform vec2 uUk; uniform float uLaju,uGaris,uAsap,uKena; uniform vec3 uGr; vec3 b(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }
vec3 film(vec3 x){ x*=.72; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 d=u-vec2(.5,.46); float r=length(d*vec2(min(uUk.x/uUk.y,1.4),1.)); vec3 c; if(uLaju>.01){ c=vec3(0.); float k=uLaju*smoothstep(.18,.75,r)*.09,z=ac(gl_FragCoord.xy); for(int i=0;i<6;i++) c+=b(texture(uT,u-d*k*(float(i)+z)/6.).rgb); c/=6.; } else c=b(texture(uT,u).rgb);
  c+=texture(uB1,u).rgb*.13+texture(uB2,u).rgb*.15+texture(uB3,u).rgb*.17; c=film(c*uGr); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,1.10); c=mix(c,c*c*(3.-2.*c),.22);
  if(uGaris>.01){ float a=atan(d.y,d.x)*26.; float t=floor(uW*18.); float g=bn(vec2(a,t*3.7)); g=smoothstep(.74,.86,g)*smoothstep(.34,.74,r); c=mix(c,vec3(1.),g*uGaris*.55); }
  c*=1.-.26*smoothstep(.35,1.05,r); if(uKena>.01) c=mix(c,vec3(1.,.30,.16),uKena*smoothstep(.2,.9,r)*.6); if(uAsap>.01){ vec2 p=u*vec2(uUk.x/uUk.y,1.)*2.; float s=bn(p*1.6+vec2(uW*.12,-uW*.25))*.6+bn(p*3.7-uW*.2)*.4; c=mix(c,vec3(.80,.72,.66)*(.7+.4*s),uAsap*smoothstep(.26,.70,s+.16)*.74); } c+=(ac(gl_FragCoord.xy+uW)-.5)*.012; o=vec4(c,1.); }`;
