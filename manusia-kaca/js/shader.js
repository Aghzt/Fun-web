'use strict';
// Semua program shader Manusia Kaca
const GL_ATAS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp samplerCube; precision highp sampler2DShadow;
`;
const GL_NOIS = `
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec3 h33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float nois(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return nois(p)*.55+nois(p*2.03+7.1)*.28+nois(p*4.1+3.3)*.17; }
vec2 vor(vec3 p){ vec3 i=floor(p),f=fract(p); float a=8.,b=8.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z),r=g+h33(i+g)-f; float d=dot(r,r); if(d<a){b=a;a=d;}else if(d<b)b=d; } return sqrt(vec2(a,b)); }
`;
// titik tubuh: posisi 16 bit, normal, AO, arah serat, dan nomor bagian. Keadaan tiap bagian dibaca dari tekstur.
const GL_TITIK = `
layout(location=0) in vec3 aP; layout(location=1) in uint aB; layout(location=2) in vec4 aN; layout(location=3) in vec4 aS;
uniform vec3 uLo,uUk; uniform sampler2D uKeadaan; uniform float uT; uniform vec4 uDenyut; // detak atrium, detak bilik, napas, -
vec4 kd(int r){ return texelFetch(uKeadaan,ivec2(int(aB),r),0); }
vec3 letak(out vec4 k0,out vec4 k1){ k0=kd(0); k1=kd(1); vec3 p=uLo+aP*uUk; vec3 pv=k1.xyz; float g=kd(3).w; // jenis gerak
  float s=k0.w; if(g>.5){ if(g<1.5)s*=1.+uDenyut.x; else if(g<2.5)s*=1.+uDenyut.y; else if(g<3.5){ vec3 d=p-pv; p=pv+d*vec3(1.+uDenyut.z*.8,1.+uDenyut.z*.35,1.+uDenyut.z*1.3); } else if(g<4.5){ float r=clamp(1.-length((p.xz-pv.xz)/vec2(1.3,.9)),0.,1.); p.y-=uDenyut.z*3.2*r; } else if(g<5.5){ p.z+=uDenyut.z*.9*smoothstep(9.5,11.6,p.y)*smoothstep(-.6,1.4,p.z); } }
  return pv+(p-pv)*s+k0.xyz; }
`;
const VS_TUBUH = GL_ATAS + GL_TITIK + `
uniform mat4 uVP,uBayang; uniform float uHantu; out vec3 vP,vA,vN,vS; out float vAO,vC; flat out int vB; out vec4 vL; flat out vec4 vW,vE; flat out float vLihat;
void main(){ vec4 a,b; vec3 p=letak(a,b); vP=p; vA=uLo+aP*uUk; vN=normalize(aN.xyz); vS=aS.xyz; vAO=aN.w*.5+.5; vC=aS.w*.5+.5; vB=int(aB); vW=kd(2); vE=kd(4); vLihat=uHantu>.5?kd(5).y:b.w; vL=uBayang*vec4(p+vN*.02,1); gl_Position=vLihat<(uHantu>.5?.01:.5)?vec4(2,2,2,1):uVP*vec4(p,1); }`;
const FS_TUBUH = GL_ATAS + GL_NOIS + `
in vec3 vP,vA,vN,vS; in float vAO,vC; flat in int vB; in vec4 vL; flat in vec4 vW,vE; flat in float vLihat; out vec4 o;
uniform sampler2D uKeadaan; uniform sampler2DShadow uSB; uniform samplerCube uLab; uniform vec3 uMata,uCahaya,uWCahaya,uWIsi; uniform float uT,uHantu,uRedup; uniform vec4 uIris; uniform vec4 uTatap; uniform vec3 uKulitMata;
float byg(){ vec3 q=vL.xyz*.5+.5; if(any(greaterThan(abs(q-.5),vec3(.499))))return 1.; float s=0.,r=1./1536.; float a=h31(vec3(gl_FragCoord.xy,1.))*6.283; vec2 c=vec2(cos(a),sin(a)); for(int i=0;i<5;i++){ float f=float(i); vec2 d=vec2(cos(f*2.4),sin(f*2.4))*sqrt(f+.5)*1.15; d=mat2(c.x,c.y,-c.y,c.x)*d; s+=texture(uSB,vec3(q.xy+d*r,q.z-.0016)); } return s/5.; }
vec3 bahan(int t,vec3 w,vec3 p,inout vec3 n,inout float kasar,inout float ks,inout float tembus){
  float a=fbm(p*9.); vec3 c=w;
  if(t==0){ float b=fbm(p*vec3(26,9,26)); c=mix(w*vec3(.80,.70,.52),w,smoothstep(.25,.65,a*.6+b*.4)); c*=.93+.09*nois(p*90.); kasar=.42; ks=.35; tembus=.10; }
  else if(t==1){ vec3 s=normalize(vS+1e-4),x=normalize(cross(n,s)+1e-4); float u=dot(p,x)*34.,v=dot(p,s)*2.2; float g=nois(vec3(u,v,3.))*.6+nois(vec3(u*2.7,v*2.,9.))*.4; float gar=smoothstep(.20,.85,g); c=mix(w*vec3(.62,.50,.50),w*vec3(1.12,1.05,1.),gar); c=mix(c,vec3(.93,.87,.76)*(.86+.2*g),smoothstep(.25,.85,vC)); n=normalize(n+x*(g-.5)*.32); kasar=mix(.36,.30,vC); ks=.5; tembus=.12; }
  else if(t==2){ c=w*(.94+.10*a); kasar=.22; ks=.6; tembus=.12; }                                    // rawan, tendon, gigi
  else if(t==3){ float f=nois(p*vec3(30,30,30)); c=w*(.86+.24*a); kasar=.24; ks=.65; tembus=.10; c*=.95+.08*f; } // pembuluh, saraf
  else if(t==4){ vec2 k=vor(p*7.5); float e=smoothstep(.02,.16,k.y-k.x); c=mix(w*vec3(.72,.62,.68),w,e); float bint=smoothstep(.62,.78,nois(p*42.)); c=mix(c,vec3(.32,.26,.30),bint*.16); kasar=.34; ks=.55; tembus=.22; }  // paru
  else if(t==5){ c=w*(.84+.30*a); c*=.96+.08*nois(p*70.); kasar=.20; ks=.8; tembus=.10; }              // hati, limpa, ginjal
  else if(t==6){ float v=abs(nois(p*vec3(7.,7.,7.))-.5); float ur=smoothstep(.035,.0,v)*smoothstep(.35,.6,nois(p*3.1)); c=mix(w*(.92+.14*a),vec3(.72,.24,.24),ur*.38); kasar=.24; ks=.7; tembus=.24; }  // usus, lambung
  else if(t==7){ float v=abs(nois(p*vec3(9.))-.5); float ur=smoothstep(.028,.0,v)*smoothstep(.45,.65,nois(p*4.)); c=mix(w*(.90+.16*a),vec3(.66,.20,.22),ur*.35); c*=mix(.62,1.,smoothstep(.35,.95,vAO)); kasar=.30; ks=.6; tembus=.22; } // korteks
  else if(t==8){ vec3 pus=vec3(p.x>uKulitMata.x?uTatap.w:-uTatap.w,uKulitMata.y,uKulitMata.z); pus.x+=uKulitMata.x; vec3 d=normalize(p-pus); vec3 ar=normalize(uTatap.xyz); float k=acos(clamp(dot(d,ar),-1.,1.)); vec3 pu=vec3(.95,.93,.90); float ur=smoothstep(.05,.0,abs(nois(p*24.)-.5))*smoothstep(.5,1.3,k); c=mix(pu,vec3(.78,.28,.25),ur*.4); float q=smoothstep(.55,.50,k); vec3 t1=normalize(cross(ar,vec3(0,1,0))),t2=cross(ar,t1); float an=atan(dot(d,t2),dot(d,t1)); vec3 ir=mix(vec3(.20,.11,.05),vec3(.55,.33,.14),.5+.5*nois(vec3(an*9.,k*9.,2.))); ir*=smoothstep(.55,.44,k)*.75+.25; ir=mix(ir,vec3(.012),smoothstep(.24,.21,k)); c=mix(c,ir,q); kasar=.06; ks=1.; tembus=.05; }
  else if(t==9){ vec3 s=normalize(vec3(.3,1.,.2)); float g=nois(vec3(p.x*40.,p.y*9.,p.z*40.)); c=mix(w*vec3(.70,.55,.55),w*1.06,smoothstep(.2,.8,g*.55+a*.45)); float lem=smoothstep(.60,.74,fbm(p*5.+2.)); c=mix(c,vec3(.92,.76,.42),lem*.34); kasar=.22; ks=.75; tembus=.14; } // otot jantung
  else { c=w*(.88+.22*a); c*=.95+.09*nois(p*55.); kasar=.26; ks=.6; tembus=.16; }                       // kelenjar
  return c; }
float D(float nh,float a){ float a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(3.1416*d*d); }
void main(){
  bool balik=!gl_FrontFacing; if(uIris.w<90.&&dot(vA,uIris.xyz)>uIris.w)discard;
  vec3 N=normalize(vN),V=normalize(uMata-vP); int t=int(vE.w+.5);
  if(uHantu>.5){ if(balik)discard; float f=pow(1.-abs(dot(N,V)),2.2); vec3 c=mix(vW.rgb,vec3(.55,.85,.95),.45); o=vec4((c*(f*1.15+.035)+vE.rgb*(.62+f*1.7))*(.5+.5*vAO),1.)*uHantu*.5*vLihat; return; }
  float kasar=.3,ks=.5,tm=.1; vec3 c=bahan(t,vW.rgb,vA,N,kasar,ks,tm);
  if(balik){ if(uIris.w<90.){ vec3 e=t==1||t==9?vW.rgb*vec3(1.05,.8,.75):t==0?vec3(.80,.52,.42):t==7?vec3(.90,.80,.72):mix(vW.rgb,vec3(1.),.12); e*=.72+.20*fbm(vA*22.); o=vec4(e*.62+vE.rgb,1.); return; } N=-N; }
  float ao=vAO*vAO*(1.8-.8*vAO); float sb=byg(); vec3 L=uCahaya; float nl=dot(N,L),wr=clamp((nl+tm*2.)/(1.+tm*2.),0.,1.); vec3 H=normalize(L+V); float nv=max(dot(N,V),.03),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
  vec3 isi=mix(vec3(.040,.058,.068),vec3(.17,.205,.225),N.y*.5+.5)*uWIsi; vec3 L2=normalize(vec3(-.75,.25,-.55)),L3=normalize(vec3(-.6,.15,.75)); 
  vec3 tl=vec3(1.,.55,.42); vec3 col=c*(uWCahaya*wr*mix(sb,1.,.10)*mix(vec3(1),mix(vec3(1),tl,.5),tm*2.*(1.-clamp(nl,0.,1.)))+isi*ao*1.15); col+=c*vec3(.16,.30,.40)*pow(max(dot(N,L2)*.5+.5,0.),3.)*ao*1.3; col+=c*vec3(.26,.24,.20)*max(dot(N,L3),0.)*ao;
  float a=kasar*kasar,F=.04+.96*pow(1.-vh,5.); float G=1./mix(max(nl,.0)*nv*4.,1.,.35); col+=uWCahaya*sb*max(nl,0.)*D(nh,a)*F*min(G,3.)*ks*1.5;
  vec3 R=reflect(-V,N); float fr=.035+.55*pow(1.-nv,4.); vec3 pan=textureLod(uLab,R,kasar*7.+1.).rgb; col+=pan*fr*ks*2.1*ao; vec3 H3=normalize(L3+V); col+=vec3(.9,.85,.75)*pow(max(dot(N,H3),0.),90.)*ks*.22*ao;
  col=mix(col,col*vec3(.30,.36,.42),uRedup*(1.-clamp(length(vE.rgb)*3.,0.,1.))); 
  float tp=pow(1.-nv,2.); col+=vE.rgb*(.42+1.1*tp)*(.7+.3*ao); o=vec4(col,1.); }`;
const VS_BAYANG = GL_ATAS + GL_TITIK + `uniform mat4 uVP; void main(){ vec4 a,b; vec3 p=letak(a,b); gl_Position=(b.w<.5)?vec4(2,2,2,1):uVP*vec4(p,1); }`;
const FS_KOSONG = GL_ATAS + `out vec4 o; void main(){ o=vec4(1); }`;
const VS_PILIH = GL_ATAS + GL_TITIK + `uniform mat4 uVP; flat out int vB; out vec3 vA; void main(){ vec4 a,b; vec3 p=letak(a,b); vB=int(aB); vA=uLo+aP*uUk; float s=kd(5).x; gl_Position=(max(b.w,kd(5).z)<.5||s<.5)?vec4(2,2,2,1):uVP*vec4(p,1); }`;
const FS_PILIH = GL_ATAS + `flat in int vB; in vec3 vA; uniform vec4 uIris; out vec4 o; void main(){ if(uIris.w<90.&&dot(vA,uIris.xyz)>uIris.w)discard; o=vec4(float(vB&255)/255.,float(vB>>8)/255.,0.,1.); }`;
// cangkang kaca
const VS_KACA = GL_ATAS + `layout(location=0) in vec3 aP; layout(location=2) in vec4 aN; uniform vec3 uLo,uUk; uniform mat4 uVP; uniform vec4 uDenyut; out vec3 vP,vN; void main(){ vec3 p=uLo+aP*uUk; vN=normalize(aN.xyz); p.z+=uDenyut.z*.9*smoothstep(9.5,11.6,p.y)*smoothstep(-.6,1.4,p.z)*step(abs(p.x),2.); vP=p; gl_Position=uVP*vec4(p,1); }`;
const FS_KACA = GL_ATAS + GL_NOIS + `
in vec3 vP,vN; out vec4 o; uniform samplerCube uLab; uniform sampler2D uAdegan; uniform vec2 uUkuran; uniform vec3 uMata,uCahaya,uWCahaya; uniform float uKaca,uDepan; uniform mat4 uPandang;
void main(){ vec3 N=normalize(vN),V=normalize(uMata-vP); if(!gl_FrontFacing)N=-N; float nv=max(dot(N,V),0.); float f=pow(1.-nv,3.2); vec3 R=reflect(-V,N); vec3 pan=min(textureLod(uLab,R,2.2).rgb,vec3(.8)); vec3 H=normalize(uCahaya+V),L3=normalize(vec3(-.6,.15,.75)); float sp=pow(max(dot(N,H),0.),1100.)*2.0+pow(max(dot(N,H),0.),90.)*.045; float s2=pow(max(dot(N,normalize(L3+V)),0.),900.)*.8;
  vec3 tepi=vec3(.50,.80,.86)*(.10+.32*N.y*.5+.16);
  if(uDepan<.5){ vec3 c=pan*f*.08+tepi*f*.30; o=vec4(c*uKaca,f*.10*uKaca); return; }
  vec2 uv=gl_FragCoord.xy/uUkuran; vec3 nv3=mat3(uPandang)*N; vec2 g=-nv3.xy*.030*pow(1.-nv,1.3); vec3 b; b.r=texture(uAdegan,uv+g*.92).r; b.g=texture(uAdegan,uv+g).g; b.b=texture(uAdegan,uv+g*1.09).b;
  vec3 ser=mix(vec3(1),vec3(.74,.90,.92),clamp(f*1.3+.05,0.,1.)); vec3 c=b*ser+(pan*(f*1.05+.022)+uWCahaya*(sp+s2*.4)+tepi*f*.75); vec3 asl=texture(uAdegan,uv).rgb; o=vec4(mix(asl,c,uKaca),1.); }`;
// ruang lab: kotak berwarna, dibakar sekali ke cubemap
const VS_LAB = GL_ATAS + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aW; uniform mat4 uVP; out vec3 vP,vN; out vec4 vW; void main(){ vP=aP; vN=aN; vW=aW; gl_Position=uVP*vec4(aP,1); }`;
const FS_LAB = GL_ATAS + GL_NOIS + `in vec3 vP,vN; in vec4 vW; out vec4 o; uniform vec4 uLampu[6]; uniform vec3 uWL[6]; void main(){ vec3 c=vW.rgb; if(vW.a>.0){ o=vec4(c*vW.a,1); return; } vec3 e=vec3(.020,.030,.036); for(int i=0;i<6;i++){ vec3 d=uLampu[i].xyz-vP; float r=dot(d,d); e+=uWL[i]*max(dot(vN,normalize(d)),0.)/(1.+r*uLampu[i].w); } c*=.85+.3*fbm(vP*vec3(2.,.6,2.)); o=vec4(c*e,1); }`;
const VS_LAYAR = GL_ATAS + `out vec2 vU; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vU=p; gl_Position=vec4(p*2.-1.,1.,1.); }`;
const FS_LATAR = GL_ATAS + `in vec2 vU; out vec4 o; uniform samplerCube uLab; uniform mat4 uBalik; uniform float uGelap; void main(){ vec4 a=uBalik*vec4(vU*2.-1.,1.,1.); o=vec4(texture(uLab,a.xyz/a.w).rgb*uGelap,1); }`;
// kabur bulat seperti lensa, dibakar sekali
const FS_BURAM = GL_ATAS + `in vec2 vU; out vec4 o; uniform samplerCube uLab; uniform int uSisi; void main(){ vec2 q=vU*2.-1.; vec3 d=uSisi==0?vec3(1,-q.y,-q.x):uSisi==1?vec3(-1,-q.y,q.x):uSisi==2?vec3(q.x,1,q.y):uSisi==3?vec3(q.x,-1,-q.y):uSisi==4?vec3(q.x,-q.y,1):vec3(-q.x,-q.y,-1); d=normalize(d); vec3 x=normalize(cross(d,vec3(0,1,.01))),y=cross(x,d),c=vec3(0); float w=0.; for(int i=0;i<90;i++){ float f=float(i)+.5,r=sqrt(f/90.)*.030,t=f*2.39996; vec3 s=textureLod(uLab,normalize(d+(x*cos(t)+y*sin(t))*r),1.).rgb; s*=min(1.,1.15/max(.01,max(s.r,max(s.g,s.b)))); c+=s; w+=1.; } o=vec4(c/w,1); }`;
// alas dan lantai
const VS_ALAS = GL_ATAS + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aW; uniform mat4 uVP,uBayang; out vec3 vP,vN; out vec4 vW,vL; void main(){ vP=aP; vN=aN; vW=aW; vL=uBayang*vec4(aP+aN*.03,1); gl_Position=uVP*vec4(aP,1); }`;
const FS_ALAS = GL_ATAS + GL_NOIS + `in vec3 vP,vN; in vec4 vW,vL; out vec4 o; uniform sampler2DShadow uSB; uniform samplerCube uLab; uniform vec3 uMata,uCahaya,uWCahaya,uNyala; void main(){ vec3 N=normalize(vN),V=normalize(uMata-vP),c=vW.rgb; vec3 q=vL.xyz*.5+.5; float s=0.; float a=h31(vec3(gl_FragCoord.xy,1.))*6.283; for(int i=0;i<6;i++){ float f=float(i); vec2 d=vec2(cos(f*2.4+a),sin(f*2.4+a))*sqrt(f+.5)*2.4/1536.; s+=texture(uSB,vec3(q.xy+d,q.z-.0016)); } s/=6.; if(any(greaterThan(abs(q-.5),vec3(.499))))s=1.; float r=length(vP.xz); float bh=vW.a; float kasar=.35,met=0.; if(bh<.5){ float an=atan(vP.z,vP.x); float gr=fbm(vec3(vP.x*1.6,vP.y*6.,vP.z*9.)); c*=.65+.6*gr; kasar=.28; } else if(bh<1.5){ met=1.; kasar=.22; c*=.9+.2*nois(vP*60.); } else { c=mix(c,uNyala,.35)*(.5+.5*smoothstep(0.,1.,1.-r/2.6)); }
  vec3 H=normalize(uCahaya+V); float nl=max(dot(N,uCahaya),0.),nv=max(dot(N,V),.02); vec3 R=reflect(-V,N); vec3 pan=textureLod(uLab,R,kasar*7.).rgb; float f=.04+.6*pow(1.-nv,4.); float ko=smoothstep(.2,1.9,r*.9+.2); vec3 col=c*(uWCahaya*nl*s+vec3(.05,.065,.075))*(1.-met)*mix(.45,1.,ko); col+=pan*mix(vec3(f),c*1.4,met); col+=uWCahaya*s*nl*pow(max(dot(N,H),0.),mix(300.,40.,kasar))*mix(vec3(.5),c*2.,met); if(bh>1.5)col=uNyala*(.10+1.2*exp(-r*r*.35)); else col+=uNyala*c*exp(-abs(vP.y+.05)*2.2)*step(.5,N.y)*.0; o=vec4(col,1); }`;
const FS_SSAO = GL_ATAS + GL_NOIS + `in vec2 vU; out vec4 o; uniform sampler2D uDalam; uniform vec2 uPx; uniform vec4 uPr; // 1/P00,1/P11,near,far
float zl(vec2 u){ float d=texture(uDalam,u).r*2.-1.; return 2.*uPr.z*uPr.w/(uPr.w+uPr.z-d*(uPr.w-uPr.z)); } vec3 ps(vec2 u){ float z=zl(u); return vec3((u*2.-1.)*uPr.xy*z,-z); }
void main(){ float d=texture(uDalam,vU).r; if(d>.9999){ o=vec4(1); return; } vec3 p=ps(vU); vec3 n=normalize(cross(dFdx(p),dFdy(p))); float a=h31(vec3(gl_FragCoord.xy,2.))*6.283,s=0.,R=.34; float rp=clamp(R/uPr.y/-p.z*.5,.004,.09); for(int i=0;i<10;i++){ float f=float(i)+.5,r=sqrt(f/10.)*rp,t=f*2.39996+a; vec2 u=vU+vec2(cos(t)*uPx.x/uPx.y,sin(t))*r; vec3 v=ps(u)-p; float l=dot(v,v); s+=max(dot(v,n)-.012,0.)/(l+.02)*step(l,R*R*3.); } o=vec4(clamp(1.-s*.17,0.,1.)); }`;
const FS_KABUR = GL_ATAS + `in vec2 vU; out vec4 o; uniform sampler2D uA,uDalam; uniform vec2 uArah; uniform float uZ; void main(){ float d=texture(uDalam,vU).r; float s=0.,w=0.; for(int i=-3;i<=3;i++){ vec2 u=vU+uArah*float(i); float e=texture(uDalam,u).r; float k=exp(-float(i*i)*.12)*step(abs(e-d),.0009*uZ); s+=texture(uA,u).r*k; w+=k; } o=vec4(s/max(w,1e-3)); }`;
const FS_TURUN = GL_ATAS + `in vec2 vU; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; uniform float uBatas; void main(){ vec3 c=vec3(0); for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=texture(uA,vU+(vec2(x,y)-.5)*uPx*1.6).rgb; c*=.25; if(uBatas>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uBatas,uBatas*2.4,l); c=min(c,vec3(6.)); } o=vec4(c,1); }`;
const FS_NAIK = GL_ATAS + `in vec2 vU; out vec4 o; uniform sampler2D uA,uC; uniform vec2 uPx; uniform float uK; void main(){ vec3 c=texture(uA,vU).rgb*4.; c+=2.*(texture(uA,vU+vec2(uPx.x,0)).rgb+texture(uA,vU-vec2(uPx.x,0)).rgb+texture(uA,vU+vec2(0,uPx.y)).rgb+texture(uA,vU-vec2(0,uPx.y)).rgb); c+=texture(uA,vU+uPx).rgb+texture(uA,vU-uPx).rgb+texture(uA,vU+uPx*vec2(1,-1)).rgb+texture(uA,vU+uPx*vec2(-1,1)).rgb; o=vec4(c/16.+texture(uC,vU).rgb*uK,1); }`;
const FS_AKHIR = GL_ATAS + GL_NOIS + `in vec2 vU; out vec4 o; uniform sampler2D uA,uB,uAO; uniform float uT,uGelap; uniform vec2 uUk; vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } void main(){ vec3 c=texture(uA,vU).rgb; float a=texture(uAO,vU).r; c*=mix(vec3(.30,.22,.24),vec3(1),a); c+=texture(uB,vU).rgb*.11; c=aces(c*1.06); c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.22); vec2 q=(vU-.5)*vec2(uUk.x/uUk.y,1.); q/=max(1.,uUk.x/uUk.y); c*=1.-.42*smoothstep(.30,.86,length(q)); c+=(h31(vec3(gl_FragCoord.xy,fract(uT)))-.5)*.022; o=vec4(c*uGelap,1); }`;
const FS_SALIN = GL_ATAS + `in vec2 vU; out vec4 o; uniform sampler2D uA; void main(){ vec4 c=texture(uA,vU); c.rgb=pow(clamp((c.rgb*(2.51*c.rgb+.03))/(c.rgb*(2.43*c.rgb+.59)+.14),0.,1.),vec3(1./2.2)); o=vec4(c.rgb*c.a,c.a); }`;
