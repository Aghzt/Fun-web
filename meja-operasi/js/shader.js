'use strict';
// Shader Meja Operasi: jaringan basah, baja, kain, darah, di bawah lampu operasi
const G3 = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp sampler2DShadow;
`;
const G_NOIS = `
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float f2(vec2 p){ return n2(p)*.55+n2(p*2.1+5.3)*.29+n2(p*4.3+1.7)*.16; }
`;
// lampu operasi: dua kepala bundar berisi banyak LED, dipakai untuk pantulan
const G_LAMPU = `
uniform vec3 uL1,uL2,uM; uniform vec4 uLapar; // arah lampu 1 dan 2, mata, laparoskop: x aktif
float led(vec3 r,vec3 l,float k,float jr){ float c=dot(r,l); if(c<=0.)return 0.; vec3 a=normalize(cross(l,vec3(.13,.2,.97))),b=cross(l,a); vec2 q=vec2(dot(r,a),dot(r,b))/c; float d=length(q)/jr; float s=.02+k*k*3.2; float cak=1.-smoothstep(1.-s*1.5,1.+s*2.2,d); if(k>.36)return cak*mix(.62,.40,smoothstep(.36,.8,k)); vec2 g=q/jr*4.6; vec2 e=vec2(g.x+(mod(floor(g.y),2.)-.5)*.5,g.y); vec2 f=fract(e)-.5; float t=1.-smoothstep(.20+k*.8,.40+k*1.1,length(f)); return cak*mix(t,.55,smoothstep(.10,.34,k)); }
vec3 lingkung(vec3 r,float k){ float t=r.y*.5+.5; vec3 c=mix(vec3(.020,.018,.016),vec3(.10,.115,.115),smoothstep(.25,1.,t)); c+=vec3(.030,.045,.040)*smoothstep(.35,.0,abs(r.y-.05)); if(uLapar.x>.5)return vec3(.012,.006,.005)+vec3(1.,.97,.93)*7.5*led(r,uL1,max(k,.12),.16); return c+vec3(1.,.97,.92)*(9.5*led(r,uL1,k,.20)+7.*led(r,uL2,k,.17)); }
`;
const VS_JAR = G3 + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in vec4 aM; layout(location=4) in vec4 aW;
uniform mat4 uVP,uMd,uBy; out vec3 vP,vN; out vec2 vU; out vec4 vM,vW,vL; 
void main(){ vec4 p=uMd*vec4(aP,1.); vP=p.xyz; vN=mat3(uMd)*aN; vU=aU; vM=aM; vW=aW; vL=uBy*vec4(p.xyz+normalize(vN)*.03,1.); gl_Position=uVP*p; }`;
// aM: nomor bahan, darah, hangus, basah/khusus   aW: warna kali, AO
const FS_JAR = G3 + G_NOIS + G_LAMPU + `
in vec3 vP,vN; in vec2 vU; in vec4 vM,vW,vL; out vec4 o;
uniform sampler2DArray uTW,uTN; uniform sampler2DShadow uSB; uniform sampler2D uPeta; uniform vec4 uPt; // peta kulit: pusat u,v, lebar
uniform vec3 uSorot; uniform float uT,uAlfa; uniform vec2 uSorotK;
float byg(vec3 N){ vec3 q=vL.xyz*.5+.5; if(any(greaterThan(abs(q-.5),vec3(.498))))return 1.; float a=h21(gl_FragCoord.xy)*6.283,s=0.; vec2 c=vec2(cos(a),sin(a)); for(int i=0;i<8;i++){ float f=float(i); vec2 d=vec2(cos(f*2.4),sin(f*2.4))*sqrt(f+.5)*4.2; d=mat2(c.x,c.y,-c.y,c.x)*d; s+=texture(uSB,vec3(q.xy+d/1024.,q.z-.0022)); } return s*.125; }
vec3 pbr(vec3 c,vec3 N,vec3 V,float k,float logam,float ks,float sb,float ao,float tm,vec3 tl){
  float nl=dot(N,uL1),nl2=dot(N,uL2); float w=clamp((nl+tm)/(1.+tm),0.,1.),w2=clamp((nl2+tm)/(1.+tm),0.,1.); float sh=mix(sb,1.,.16+tm*.22);
  vec3 dif=vec3(1.,.965,.91)*(w*1.02*sh+w2*.40*mix(sb,1.,.35)); dif=mix(dif,dif*tl*1.35,tm*1.4*(1.-smoothstep(.0,.75,nl))); dif+=mix(vec3(.040,.034,.030),vec3(.085,.092,.092),N.y*.5+.5)*(1.+tm);
  vec3 col=c*(1.-logam)*dif*ao; float nv=max(dot(N,V),.02); float f=pow(1.-nv,5.); vec3 F0=mix(vec3(.035),c,logam); vec3 F=F0+(max(vec3(1.-k),F0)-F0)*f; vec3 R=reflect(-V,N); float so=mix(sb,1.,.35)*mix(1.,ao,.7); col+=lingkung(R,k)*F*ks*so; if(logam>.3)col+=F*logam*mix(.10,.62,smoothstep(-.5,.95,R.y))*vec3(.92,.97,.97)*so; return col; }
void main(){
  int m=int(vM.x+.5); vec3 N=normalize(vN),V=normalize(uM-vP); { vec3 g=cross(dFdx(vP),dFdy(vP)); if(dot(g,V)<0.)g=-g; if(dot(N,g)<0.)N=-N; } vec4 T=vec4(1); vec3 c=vW.rgb; float k=.3,ks=1.,tm=.25,logam=0.,ao=vW.a; vec3 tl=vec3(1.,.42,.28); float alfa=uAlfa;
  float bd=clamp(vM.y,0.,1.),hg=clamp(vM.z,0.,1.);
  if(m<16){ vec2 uq=vU; vec3 uv=vec3(uq,float(m)); vec3 nn; if(fract(vM.x)>.1&&fract(vM.x)<.4){ vec3 r=vec3(vU,vM.w); vec3 gx=dFdx(r),gy=dFdy(r); vec3 w=abs(normalize(cross(gx,gy)+1e-9)); w=pow(w,vec3(4.)); w/=w.x+w.y+w.z; vec4 A=textureGrad(uTW,vec3(r.yz,float(m)),gx.yz,gy.yz),B=textureGrad(uTW,vec3(r.xz,float(m)),gx.xz,gy.xz),C2=textureGrad(uTW,vec3(r.xy,float(m)),gx.xy,gy.xy); T=A*w.x+B*w.y+C2*w.z; uq=w.x>w.y&&w.x>w.z?r.yz:w.y>w.z?r.xz:r.xy; vec2 qx=w.x>w.y&&w.x>w.z?gx.yz:w.y>w.z?gx.xz:gx.xy,qy=w.x>w.y&&w.x>w.z?gy.yz:w.y>w.z?gy.xz:gy.xy; nn=textureGrad(uTN,vec3(uq,float(m)),qx,qy).xyz; } else { T=texture(uTW,uv); nn=texture(uTN,uv).xyz; } if(m==11||m==14){ if(T.a<.42)discard; }
    c*=pow(m==0?mix(T.rgb,vec3(.752,.576,.436),.42):T.rgb,vec3(2.2)); k=nn.z; vec2 nt=(nn.xy*2.-1.); 
    vec3 dp1=dFdx(vP),dp2=dFdy(vP); vec2 d1=dFdx(uq),d2=dFdy(uq); if(max(abs(d1.x)+abs(d1.y),abs(d2.x)+abs(d2.y))>.12){ d1=vec2(1e-3,0.); d2=vec2(0.,1e-3); } vec3 p2=cross(dp2,N),p1=cross(N,dp1); vec3 Tg=p2*d1.x+p1*d2.x,Bg=p2*d1.y+p1*d2.y; float iv=inversesqrt(max(max(dot(Tg,Tg),dot(Bg,Bg)),1e-12)); float kn=m==0?.16:m==10?.7:1.; vec2 ntk=nt*kn;
    if(m==0){ vec2 q=(vP.xz-uPt.xy)/uPt.z+.5; vec4 s=texture(uPeta,q); float ns=f2(vU*9.); float y=smoothstep(.12,.62,s.r+(ns-.5)*.34); c=mix(c,c*vec3(.86,.50,.22),y*.92); k=mix(k,.36,y); bd=max(bd,s.g); tm=.30; ks=.8; tl=vec3(1.,.50,.36); }
    else if(m==1||m==7){ tm=.42; tl=vec3(1.,.62,.28); ks=1.5; k*=.9; } else if(m==2){ tm=.28; tl=vec3(1.,.72,.62); ks=1.35; k*=.85; } else if(m==3||m==8){ tm=.20; tl=vec3(1.,.30,.22); ks=1.2; if(m==8){ ks=.85; k=max(k,.26); ntk*=.45; } } else if(m==10||m==11){ tm=.18; tl=vec3(1.); ks=.35; } else if(m==14){ ks=.6; tm=.1; } else { tm=.36; ks=1.35; }
    // darah: selaput dengan tepi tak rata, lebih gelap kalau tebal
    if(bd>.004&&m!=10){ float nb=f2(vP.xz*2.1+vP.y*1.7)*.62+n2(vP.xz*7.+vP.yy*5.)*.38; float t=smoothstep(nb-.16,nb+.20,bd*1.32); float te=t*(.35+bd*1.3); if(m==11){ c=mix(c,vec3(.42,.012,.010),t*.93); k=mix(k,.6,t); } else { c*=exp(-vec3(.55,4.6,5.2)*te); c=mix(c,vec3(.30,.006,.006),clamp(te*.62,0.,.86)); k=mix(k,.07,t); ntk*=1.-.72*t; ks=mix(ks,1.6,t); tm*=1.-.4*t; } }
    if(m==10){ float nb=f2(vP.xz*1.7); float t=smoothstep(nb-.12,nb+.22,bd*1.25); c=mix(c,vec3(.10,.008,.010),t*.9); k=mix(k,.35,t); }
    if(hg>.01){ float nh=n2(vP.xz*11.+vP.y*9.); float t=smoothstep(nh-.3,nh+.25,hg*1.15); c=mix(c,mix(vec3(.60,.50,.36),vec3(.035,.022,.016),smoothstep(.35,.95,hg+nh*.25)),t*.92); k=mix(k,.62,t); ks=mix(ks,.5,t); }
    N=normalize(N+(Tg*ntk.x+Bg*ntk.y)*iv*1.15); }
  else if(m==16){ logam=1.; k=vM.w>0.?vM.w:.20; c=c*vec3(.80,.81,.82); float g=n2(vec2(vU.x*3.,vU.y*160.)); k+=.07*(g-.5); ao=mix(1.,ao,.6); if(bd>.02){ float nb=f2(vU*3.+vP.xz*2.); float t=smoothstep(nb-.1,nb+.15,bd); c=mix(c,vec3(.36,.01,.01),t*.92); logam*=1.-t*.8; k=mix(k,.09,t); } } // baja
  else if(m==17){ k=vM.w>0.?vM.w:.42; tm=.45; tl=vec3(1.,.9,.75); ks=.9; }                       // karet, sarung tangan, plastik
  else if(m==18){ k=.38; tm=.2; tl=vec3(1.); ks=.8; float g=sin(vU.x*46.+vU.y*6.2832); c*=.82+.18*g; }  // benang pilin
  else if(m==19){ float n=f2(vP.xz*1.3+uT*.05); k=.045; tm=.15; tl=vec3(1.,.2,.15); ks=2.; c=vec3(.15,.003,.004)*(.85+.3*n); N=normalize(N+vec3(n2(vP.xz*2.2+uT*.12)-.5,0.,n2(vP.xz*2.2-uT*.1+9.)-.5)*.10); alfa=vM.w>0.?vM.w:.97; } // genangan darah
  else if(m==20){ k=vM.w; tm=.6; tl=vec3(1.); ks=1.; alfa=uAlfa*vW.a; ao=1.; }                 // tinta, tanda
  else if(m==21){ k=.12; tm=.3; ks=1.6; tl=vec3(1.,.5,.3); }                                    // cairan bening, lendir
  float sb=byg(N); vec3 col=pbr(c,N,V,clamp(k,.045,1.),logam,ks,sb,ao,tm,tl);
  if(uLapar.x>.5){ float d=length(uM-vP); col*=uLapar.y/(1.+d*d*uLapar.z); }
  col+=uSorot*uSorotK.x*(.35+.65*pow(1.-max(dot(N,V),0.),1.5)); o=vec4(col,alfa); }`;
const VS_BYG = G3 + `layout(location=0) in vec3 aP; layout(location=3) in vec4 aM; layout(location=2) in vec2 aU; uniform mat4 uVP,uMd; void main(){ gl_Position=uVP*uMd*vec4(aP,1.); if(aM.x>18.5&&aM.x<20.5)gl_Position=vec4(2,2,2,1); }`;
const FS_BYG = G3 + `out vec4 o; void main(){ o=vec4(1); }`;
const VS_PENUH = G3 + `out vec2 vU; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vU=p*.5+.5; gl_Position=vec4(p,0,1); }`;
const FS_AO = G3 + `in vec2 vU; out vec4 o; uniform sampler2D uD; uniform vec4 uK; uniform vec2 uS; // jauh dekat, tan
float z(vec2 u){ float d=texture(uD,u).r*2.-1.; return 2.*uK.x*uK.y/(uK.y+uK.x-d*(uK.y-uK.x)); }
vec3 P(vec2 u){ float d=z(u); return vec3((u*2.-1.)*uK.zw*d,d); }
void main(){ vec3 p=P(vU); vec2 px=1./uS; vec3 a=P(vU+vec2(px.x,0))-p,b=p-P(vU-vec2(px.x,0)),c=P(vU+vec2(0,px.y))-p,d=p-P(vU-vec2(0,px.y)); vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d; vec3 n=normalize(cross(dy,dx)); if(n.z>0.)n=-n;
  float h=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,s=0.; for(int i=0;i<10;i++){ float f=(float(i)+.5)/10.,an=h+float(i)*2.4,r=sqrt(f)*1.05; vec2 u=vU+vec2(cos(an),sin(an))*r/(p.z*uK.zw)*.5; vec3 v=P(u)-p; float l=length(v); s+=max(0.,dot(v,n)/max(l,.02)-.12)*smoothstep(1.7,.2,l); } o=vec4(1.-min(1.,s/10.*1.75)); }`;
const FS_KABUR = G3 + `in vec2 vU; out vec4 o; uniform sampler2D uA; uniform vec2 uA2; void main(){ vec4 s=texture(uA,vU)*.227; s+=(texture(uA,vU+uA2*1.385)+texture(uA,vU-uA2*1.385))*.316; s+=(texture(uA,vU+uA2*3.23)+texture(uA,vU-uA2*3.23))*.0703; o=s; }`;
const FS_TERANG = G3 + `in vec2 vU; out vec4 o; uniform sampler2D uA; void main(){ vec3 c=min(texture(uA,vU).rgb,vec3(9.)); float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(1.1,2.6,l),1.); }`;
const FS_AKHIR = G3 + G_NOIS + `in vec2 vU; out vec4 o; uniform sampler2D uA,uB,uC; uniform float uT; uniform vec4 uLp; uniform vec2 uS; // uLp: laparoskop aktif, jari, asap
vec3 tm(vec3 x){ x*=.92; vec3 a=x*(2.51*x+.03),b=x*(2.43*x+.59)+.14; return clamp(a/b,0.,1.); }
void main(){ vec2 u=vU; vec3 c=texture(uA,u).rgb; float ao=texture(uB,u).r; c*=mix(vec3(1.),vec3(ao)*mix(vec3(1.),vec3(1.08,.86,.82),1.-ao),.95); c+=texture(uC,u).rgb*.20; c=tm(c); c=pow(c,vec3(1./2.2)); vec2 q=u-.5; 
 if(uLp.x>.5){ vec2 z=q*uS/min(uS.x,uS.y)*2.; float r=length(z); c*=mix(1.,.72,smoothstep(.2,1.,r)); c*=1.-smoothstep(uLp.y-.012,uLp.y+.012,r); if(uLp.z>.01){ float n=f2(u*vec2(3.,4.)+vec2(uT*.06,-uT*.10)); c=mix(c,vec3(.62,.60,.58),uLp.z*smoothstep(.25,.8,n)*(1.-smoothstep(uLp.y-.012,uLp.y,r))*.75); } } else c*=1.-dot(q,q)*.42;
 c+=(h21(gl_FragCoord.xy+fract(uT)*61.)-.5)*.012; o=vec4(c,1.); }`;
