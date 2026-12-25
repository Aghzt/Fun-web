// Warung Senja: matematika dan shader. WebGL2 polos, tanpa pustaka luar.
'use strict';
const V = { t: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], k: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], s: (a, k) => [a[0] * k, a[1] * k, a[2] * k], d: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], n: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, l: (a, b, k) => a.map((v, i) => v + (b[i] - v) * k) };
const M4 = {
  kali(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(f, as, n, j) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (j + n) / (n - j), -1, 0, 0, 2 * j * n / (n - j), 0]); },
  orto(l, r, b, t, n, f) { return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]); },
  lihat(e, c, u = [0, 1, 0]) { const z = V.n(V.k(e, c)), x = V.n(V.x(u, z)), y = V.x(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.d(x, e), -V.d(y, e), -V.d(z, e), 1]); },
  putar(x, y, z) { const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z); // Rx * Ry * Rz
    return [c * e, a * f + b * d * e, b * f - a * d * e, 0, -c * f, a * e - b * d * f, b * e + a * d * f, 0, d, -b * c, a * c, 0, 0, 0, 0, 1]; },
  susun(p, rx = 0, ry = 0, rz = 0, s = 1) { const m = M4.putar(rx, ry, rz), k = Array.isArray(s) ? s : [s, s, s]; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) m[c * 4 + r] *= k[c]; m[12] = p[0]; m[13] = p[1]; m[14] = p[2]; return m; },
  titik: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]],
  balik(a) { const g = (r0, r1, r2, c0, c1, c2) => a[c0 * 4 + r0] * (a[c1 * 4 + r1] * a[c2 * 4 + r2] - a[c2 * 4 + r1] * a[c1 * 4 + r2]) - a[c1 * 4 + r0] * (a[c0 * 4 + r1] * a[c2 * 4 + r2] - a[c2 * 4 + r1] * a[c0 * 4 + r2]) + a[c2 * 4 + r0] * (a[c0 * 4 + r1] * a[c1 * 4 + r2] - a[c1 * 4 + r1] * a[c0 * 4 + r2]); const L = [[1, 2, 3], [0, 2, 3], [0, 1, 3], [0, 1, 2]], K = (r, c) => ((r + c) % 2 ? -1 : 1) * g(...L[r], ...L[c]); let d = 0; for (let c = 0; c < 4; c++) d += a[c * 4] * K(0, c); const o = new Float32Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = K(r, c) / d; return o; },
  cermin(h) { return new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * h, 0, 1]); },
};
const lrp = (a, b, k) => a + (b - a) * k, jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), PI = Math.PI;
// ============================================================ shader
const UMUM = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler2DArray;
uniform vec3 uMata; uniform float uW, uMalam; uniform vec4 uKlip; uniform vec2 uFok;
const vec3 KUNCI=normalize(vec3(.42,.66,.62)), SURYA=normalize(vec3(-.34,.17,-.92)), SINAR=normalize(vec3(-.40,.46,-.80));
float ac(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float bn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(ac(i),ac(i+vec2(1,0)),f.x),mix(ac(i+vec2(0,1)),ac(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*bn(p); p=p*2.03+17.1; a*=.5; } return s; }
vec3 lin(vec3 c){ return c*c*(.32+.68*c); }
`;
const LANGIT = `
vec3 gradLangit(float y,float hz){ // hz: dekat matahari
  y=max(y,0.); vec3 s=mix(mix(vec3(.98,.46,.20),vec3(.80,.30,.25),smoothstep(0.,.13,y)),mix(vec3(.58,.24,.44),vec3(.17,.13,.38),smoothstep(.2,.75,y)),smoothstep(.07,.34,y));
  s=mix(s*vec3(.80,.74,1.02),s*vec3(1.18,1.10,.95),hz);
  vec3 m=mix(mix(vec3(.30,.13,.30),vec3(.13,.075,.27),smoothstep(0.,.16,y)),vec3(.022,.022,.085),smoothstep(.1,.6,y)); return mix(s,m,uMalam); }
vec3 kabut(vec3 d){ float h=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(SURYA.x,0.,SURYA.z))),0.),6.); return gradLangit(max(d.y,0.)*.6+.035,h); }`;
const F_LANGIT = UMUM + LANGIT + `
in vec2 u; out vec4 o; uniform float uSisi;
void main(){ float az=(u.x-.5)*6.28318,el=mix(-.06,1.5707,u.y*u.y); vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el)); float ds=max(dot(d,SURYA),0.); float hz=pow(max(dot(normalize(vec3(d.x,0,d.z)),normalize(vec3(SURYA.x,0,SURYA.z))),0.),5.);
  vec3 c=gradLangit(d.y,hz); vec3 w=mix(vec3(2.6,1.35,.50),vec3(.0),uMalam); c+=w*(pow(ds,900.)*1.6+pow(ds,70.)*.16+pow(ds,9.)*.05);
  // matahari besar pipih
  c+=w*smoothstep(.0016,.0011,1.-ds)*2.;
  vec3 bl=normalize(vec3(.30,.36,-.88)); float db=dot(d,bl); float cak=smoothstep(.99885,.99905,db); float pot=bn(d.xy*70.)*.5+bn(d.xy*150.)*.3; vec3 bul=vec3(1.5,1.35,1.05)*(1.-.35*pot)*cak*smoothstep(-.02,.012,dot(d-bl,vec3(.75,.35,0.))+.012); c=mix(c,c+bul+vec3(.25,.2,.32)*pow(max(db,0.),220.),uMalam);
  vec2 g=vec2(az*90.,el*90.); vec2 id=floor(g); float s=ac(id); vec2 q=fract(g)-.5-(vec2(ac(id+3.),ac(id+7.))-.5)*.6; c+=uMalam*step(.955,s)*smoothstep(.16,.0,length(q))*vec3(1.2,1.15,1.4)*smoothstep(.08,.35,d.y)*(s-.95)*20.*.7;
  // awan: gumpalan pipih yang diterangi dari bawah oleh matahari
  float y=d.y; vec2 p=vec2(az*3.2,y*13./(y+.42)); float bnt=0.; vec3 aw=vec3(0.);
  for(int i=0;i<3;i++){ float k=float(i); vec2 r=p*vec2(1.+.25*k,2.1+.4*k)+vec2(k*13.7,k*5.1); float n=fb(r+vec2(0.,fb(r*2.1)*.55)); float lp=smoothstep(.50+.02*k,.66,n)*smoothstep(.015,.10,y)*(1.-smoothstep(.45,.95,y)); float atas=fb(r+vec2(-.10*sign(az-SURYA.x),-.22)); float tr=clamp((n-atas)*3.2+.52,0.,1.);
    vec3 ge=mix(vec3(.40,.17,.36),vec3(.07,.055,.17),uMalam),te=mix(vec3(1.55,.74,.44),vec3(.34,.24,.44),uMalam); te=mix(te,te*vec3(1.35,1.2,.85),hz*(1.-uMalam)); vec3 col=mix(ge,te,tr*tr*(3.-2.*tr)); c=mix(c,col,lp*(.86-.14*k)); }
  o=vec4(c/(1.+max(c.r,max(c.g,c.b))),1.); }`;
const TERANG = `
uniform sampler2DShadow uByA,uByB; uniform mat4 uMA,uMB; uniform sampler2D uSky,uSkyM;
vec2 uvL(vec3 d){ float el=asin(clamp(d.y,-.05,1.)); return vec2(atan(d.x,-d.z)/6.28318+.5,sqrt(clamp((el+.06)/1.6307,0.,1.))); }
vec3 balik(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.012); }
vec3 langit(vec3 d,float l){ vec2 q=uvL(d); return mix(balik(textureLod(uSky,q,l).rgb),balik(textureLod(uSkyM,q,l).rgb),uMalam); }
float byg(sampler2DShadow s,mat4 M,vec3 P,vec3 N,float g,float e){ vec4 q=M*vec4(P+N*g,1.); vec3 p=q.xyz*.5+.5; if(any(lessThan(p.xy,vec2(.002)))||any(greaterThan(p.xy,vec2(.998)))) return 1.; float a=0.; for(int i=0;i<9;i++){ vec2 o=vec2(float(i%3)-1.,float(i/3)-1.); a+=texture(s,vec3(p.xy+o*e,p.z-.0006)); } return a/9.; }
// pantulan studio: kotak cahaya lembut di depan kanan, strip di kiri, sisanya langit
vec3 pantul(vec3 R,float kas){ vec3 c=R.y>-.02?langit(R,2.+kas*6.):mix(kabut(R),vec3(.16,.09,.16),.7); c=mix(c,mix(vec3(.30,.16,.24),vec3(.13,.09,.20),uMalam),smoothstep(.05,-.25,R.y)); float b=mix(.05,.55,kas); vec3 K=normalize(vec3(.50,.62,.60)); vec3 x=normalize(cross(vec3(0,1,0),K)),y=cross(K,x); vec2 q=vec2(dot(R,x),dot(R,y)); float dp=step(0.,dot(R,K)); vec2 h=smoothstep(vec2(.30+b),vec2(.30-b*.6),abs(q)); c+=vec3(3.0,2.65,2.2)*h.x*h.y*dp*(1.-kas*.72);
  vec2 s=vec2(dot(R,normalize(vec3(-.35,0.,.94))),R.y); float st=smoothstep(.10+b,.10-b*.5,abs(atan(R.x,R.z)+1.15))*smoothstep(-.35,.0,R.y)*smoothstep(.95,.6,R.y); c+=vec3(1.1,.75,1.25)*st*(1.-kas*.7); return c; }
float ggx(vec3 N,vec3 H,float a){ float n=max(dot(N,H),0.); float d=n*n*(a*a-1.)+1.; return a*a/(3.1416*d*d); }
vec3 tonjol(vec3 P,vec3 N,float h,float k){ vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,N),r2=cross(N,dx); float d=dot(dx,r1); vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(d)*N-k*g+N*1e-9); }
vec4 keluar(vec3 c,float jauh){ return vec4(c/(1.+max(c.r,max(c.g,c.b))),smoothstep(uFok.x,uFok.y,jauh)); }
uniform vec4 uLP[4]; uniform vec3 uLW[4];
vec3 lampuDekat(vec3 P,vec3 N,float s){ vec3 o=vec3(0.); for(int i=0;i<4;i++){ vec3 d=uLP[i].xyz-P; float r=dot(d,d); o+=uLW[i]*clamp((dot(N,d)/sqrt(r)+s)/(1.+s),0.,1.)*uLP[i].w/(.6+r); } return o; }
`;
const V_LAYAR = `#version 300 es
out vec2 u; void main(){ u=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(u*2.-1.,0.,1.); }`;
const V_TOKOH = UMUM + `
layout(location=0) in vec3 aP; layout(location=1) in uvec2 aM; layout(location=2) in vec4 aN; layout(location=3) in vec4 aC; layout(location=4) in uvec4 aB; layout(location=5) in vec4 aW;
uniform mat4 uVP; uniform mat4 uTul[13]; out vec3 P,N,R0,Rn,C; out float A; flat out int m,t;
void main(){ R0=aP*1.25+vec3(0,1,0); mat4 T=uTul[aB.x]*aW.x+uTul[aB.y]*aW.y+uTul[aB.z]*aW.z+uTul[aB.w]*aW.w; P=(T*vec4(R0,1.)).xyz; N=mat3(T)*aN.xyz; Rn=aN.xyz; C=aC.rgb; A=float(aM.y)/255.; m=int(aM.x)/16; t=int(aM.x)%16; gl_Position=uVP*vec4(P,1.); }`;
const F_TOKOH = UMUM + LANGIT + TERANG + `
in vec3 P,N,R0,Rn,C; in float A; flat in int m,t; out vec4 o; uniform sampler2DArray uPola,uMuka; uniform vec4 uWj,uMk; uniform float uRingkas,uAbu; uniform sampler2D uPapan;
vec4 tri(float l,float s){ vec3 w=pow(abs(normalize(Rn)),vec3(5.)); w/=w.x+w.y+w.z; vec3 q=R0*s; return texture(uPola,vec3(q.xy*vec2(1.,-1.),l))*w.z+texture(uPola,vec3(q.zy*vec2(1.,-1.),l))*w.x+texture(uPola,vec3(q.xz,l))*w.y; }
void main(){ if(dot(vec4(P,1.),uKlip)<0.) discard; vec3 n=normalize(N),E=normalize(uMata-P); float J=length(uMata-P); vec3 c=lin(C); float kas=.5,f0=.04,logam=0.,sss=0.,kilau=0.,ao=A*A; vec3 cr=c;
  if(m==0){ kas=.46; sss=1.; }
  else if(m==1){ kas=.78; f0=.03; kilau=.16; c=min(c,vec3(.74)); }
  else if(m==2){ c=min(c,vec3(.80)); kas=.36; f0=.06; }
  else if(m==3){ kas=.26; logam=1.; }
  else if(m==4) kas=.24;
  else { kas=.07; f0=.09; }
  if(uRingkas<.5){
  if(t==1){ float h=sin(R0.x*420.)*sin(R0.y*420.)+sin(R0.z*420.)*.5; n=tonjol(P,n,h*.0004*smoothstep(7.,2.5,J),1.); }
  if(t>=2&&t<=5){ vec4 q=tri(float(t-2),t==3?2.7:t==4?2.35:t==5?4.:1.75); vec3 g=lin(q.rgb); if(t==3){ c=mix(c,c*.42+vec3(.10,.075,.01),q.a*.55); vec3 em=lin(vec3(.98,.80,.34)); c=mix(c,em,q.r*.9*step(.02,q.a)); logam=q.r*.55; kas=mix(.62,.34,q.r); } else c=g; n=tonjol(P,n,q.a*.0065,1.); if(t==2||t==4) { logam=0.; kas=.66; } }
  if(t==6){ vec4 q=tri(4.,1.9); c=lin(q.rgb); n=tonjol(P,n,q.a*.005,1.); kas=.62; }
  if(t==7){ vec3 q=R0-vec3(0.,1.735,-.03); float rr=length(q.xz),a=atan(q.x,q.z); float s=rr*70.+q.y*66.; float w=sin(s)*(.5+.5*sin(a*90.+floor(s/3.14159)*3.14159)); c*=.80+.26*w; n=tonjol(P,n,w*.004,1.); kas=.6; }
  if(t==8){ float w=bn(R0.xy*vec2(9.,26.))*.6+bn(R0.zy*vec2(14.,40.))*.4; n=tonjol(P,n,w*.012,1.); kas=.40; f0=.05; kilau=.25; }
  if(m==2){ float a=atan(R0.x,R0.z+.02); float g=bn(vec2(a*26.,R0.y*2.5)); float dk=smoothstep(8.,3.,J); c*=.82+.36*g; n=tonjol(P,n,g*.0035*dk,1.); }
  if(t==9){ vec4 q=tri(5.,2.1); c=lin(q.rgb); n=tonjol(P,n,q.a*.003,1.); kas=.72; }
  if(t==10){ float ss=smoothstep(.42,.5,abs(fract(R0.y*7.2)-.5)*2.)*smoothstep(1.06,1.0,R0.y); c=mix(lin(vec3(.95,.92,.86)),lin(vec3(.80,.20,.19)),ss); }
  if(t==11||t==12){ vec3 wf=abs(normalize(Rn)); wf/=wf.x+wf.y+wf.z; vec3 k1=R0*44.,k2=R0*118.; float z=(bn(k1.xy)*wf.z+bn(k1.zy+7.)*wf.x+bn(k1.xz+13.)*wf.y)*.5+(bn(k2.xy)*wf.z+bn(k2.zy+3.)*wf.x+bn(k2.xz+9.)*wf.y)*.5; float dk=smoothstep(7.,2.,J); c*=mix(.97,.84+.27*z,.3+.7*dk); n=tonjol(P,n,z*.0030*dk,1.); kas=.95; f0=.02; kilau=.85; }
  if(t==13){ float z=bn(vec2(R0.x*60.+R0.y*26.,R0.y*14.-R0.x*9.)); c*=.90+.18*z; n=tonjol(P,n,z*.0025*smoothstep(8.,3.,J),1.); kas=.66; kilau=.35; }
  if(t==14){ vec2 q=vec2((R0.x-.108)/.178,(.776-R0.y-.05*(R0.x-.195))/.070); vec4 b=texture(uPapan,vec2(.703125+clamp(q.x,0.,1.)*.25,.703125+clamp(q.y,0.,1.)*.0625)); float z=bn(R0.xy*160.); c=mix(c*(.84+.3*z),lin(vec3(.16,.50,.36))*(.8+.5*sin((R0.x+R0.y)*900.)*.3+.2*z),b.r); kas=.95; kilau=.6; }
  if((m==0||uMk.w>.1||t==11)&&R0.y>uMk.y-uMk.z&&R0.z>uMk.w+.02){ vec2 q=vec2((R0.x-uMk.x)/uMk.z,(uMk.y-R0.y)/uMk.z); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 a=texture(uMuka,vec3(q,uWj.x)),b=texture(uMuka,vec3(q,uWj.y)); a=mix(a,b,uWj.z); float k=a.a*smoothstep(uMk.w+.02,uMk.w+.12,R0.z); vec3 w=a.rgb/max(a.a,.004); c=mix(c,lin(w),k); sss*=1.-k; kas=mix(kas,.16,k); } }
  }
  cr=c; float nv=max(dot(n,E),0.); vec3 F0=mix(vec3(f0),mix(c,vec3(1.,.70,.30),.6),logam);
  float by=byg(uByA,uMA,P,normalize(N),.022,.00075); float nl=dot(n,KUNCI);
  vec3 kl=mix(vec3(2.05,1.72,1.42),vec3(1.30,1.16,1.38),uMalam);
  vec3 w=mix(vec3(.02),vec3(.42,.17,.10),sss); vec3 dif=clamp((nl+w)/(1.+w),0.,1.); vec3 bs=mix(vec3(by),pow(vec3(by),vec3(.55,.95,1.1)),sss); dif*=bs;
  vec3 at=mix(vec3(.36,.28,.44),vec3(.19,.16,.36),uMalam),bw=mix(vec3(.34,.17,.17),vec3(.22,.12,.20),uMalam); vec3 am=mix(bw,at,n.y*.5+.5); am+=mix(vec3(.20,.13,.17),vec3(.13,.09,.18),uMalam)*max(n.z,0.); vec3 aow=mix(vec3(ao),pow(vec3(ao),vec3(.62,.95,1.05)),max(sss,.35)); am*=aow;
  vec3 out_=c*(1.-logam)*(dif*kl*.92+am);
  out_+=c*(1.-logam)*lampuDekat(P,n,.25+.3*sss)*mix(.45,1.,uMalam)*mix(ao,1.,.3);
  // punggung dan sisi yang kena matahari sore
  float sr=max(dot(n,normalize(SURYA+vec3(0,.25,.0))),0.); vec3 ws=mix(vec3(2.3,1.0,.42),vec3(.55,.50,1.1),uMalam); out_+=c*(1.-logam)*sr*ws*.55*ao;
  float fr=pow(1.-nv,5.); vec3 F=F0+(max(vec3(1.-kas),F0)-F0)*fr; vec3 H=normalize(KUNCI+E); out_+=F*ggx(n,H,kas*kas+.004)*max(nl,0.)*by*kl*.55*min(1.,1.6-kas);
  vec3 R=reflect(-E,n); out_+=pantul(R,kas)*F*mix(ao,1.,.25)*(logam>.5?1.15:1.);
  float rm=pow(1.-nv,2.6); vec3 kr=normalize(cross(vec3(0,1,0),E)); float si=dot(n,kr); out_+=(mix(vec3(1.9,.82,.36),vec3(.85,.45,1.2),uMalam)*smoothstep(.1,.9,si*-1.)+mix(vec3(.60,.42,.95),vec3(.30,.60,1.3),uMalam)*smoothstep(.1,.9,si))*rm*ao*(.12+.80*c)*(m==5?.4:1.)*.8;
  out_+=cr*kilau*pow(1.-nv,2.)*ao*1.4;
  if(uAbu>.5){ out_=vec3(dot(out_,vec3(.34,.50,.16)))*vec3(1.02,1.,.99); out_*=mix(.05,1.,smoothstep(.10,.30,nv)); }
  o=keluar(out_,J); }`;
const V_KOTA = UMUM + `
layout(location=0) in vec3 aP; layout(location=1) in uvec2 aM; layout(location=2) in vec4 aN; layout(location=3) in vec4 aC; layout(location=4) in vec4 aL; layout(location=5) in vec2 aU;
uniform mat4 uVP; uniform vec4 uLet,uGeser; uniform float uGulung; out vec3 P,N,C,L; out vec2 U; out float A; flat out int m;
void main(){ P=aP*uLet.w+uLet.xyz+uGeser.xyz; N=aN.xyz; m=int(aM.x); U=aU*(32767./512.); if(m==8){ float g=sin(uW*1.7+P.x*1.3+P.y*.9+P.z)*.5+sin(uW*3.1+P.y*2.6+P.x)*.25; P.z+=g*.07; P.x+=g*.03; } if(m==19){ float v=(aU*(32767./512.)).y,L0=4.30,s=v*L0,hb=L0*(1.-uGulung); float rl=.13+.10*uGulung; float go=(sin(uW*1.3+P.x*1.1)*.07+sin(uW*2.3+P.x*2.7+v*3.)*.03)*v*(1.-uGulung); if(s>hb){ float a=(s-hb)/rl; float rr=rl*(1.-.35*clamp(a/40.,0.,1.)); P.y=5.20-hb-sin(a)*rr; P.z=2.66+rl-cos(a)*rr; N=vec3(0.,-sin(a),-cos(a))*-1.; } P.z+=go; N=normalize(N+vec3(-cos(uW*1.3+P.x*1.1)*.08,0.,0.)*v*(1.-uGulung)); }
  if(m==5){ P.x+=sin(uW*1.1+P.x*.8+P.z)*.025*max(P.y+1.,0.); } C=aC.rgb; L=aL.rgb; A=float(aM.y)/255.; gl_Position=uVP*vec4(P,1.); }`;
const F_KOTA = UMUM + LANGIT + TERANG + `
in vec3 P,N,C,L; in vec2 U; in float A; flat in int m; out vec4 o; uniform sampler2D uPantul; uniform vec2 uUk; uniform vec4 uGeser; uniform vec3 uWarnaAlas; uniform float uRingkas,uDalam,uGulung,uKilap; uniform sampler2D uPapan;
void main(){ if(dot(vec4(P,1.),uKlip)<0.) discard; vec3 n=normalize(N),E=normalize(uMata-P); if(dot(n,E)<0.&&(m==8||m==2||m==5||m==0||m==19||m==18)) n=-n; float J=length(uMata-P); vec3 c=lin(C),em=vec3(0.),lm=balik(min(L,vec3(.93))); lm=L/(1.03-L); float ao=A*A,kas=.7,f0=.04,logam=0.,nyala=mix(.42,1.25,uMalam); vec2 id=floor(U),q=fract(U);
  if(m==1||m==9){ float aa=fwidth(U.x)+fwidth(U.y); float ds=smoothstep(1.2,.35,aa); float r=ac(id+floor(C.rg*37.)+floor(P.xz*.12)); vec2 b=m==1?vec2(.27,.20):vec2(.20,.24); vec2 e=smoothstep(b-.035,b+.035,q)*smoothstep(b-.035,b+.035,1.-q); float w=e.x*e.y; vec2 bi=smoothstep(b-.12,b-.085,q)*smoothstep(b-.12,b-.085,1.-q); float bk=bi.x*bi.y-w;
    float on=step(m==1?mix(.42,.22,uMalam):mix(.52,.34,uMalam),r); vec3 wj=mix(vec3(1.9,1.02,.42),vec3(1.7,1.28,.72),ac(id+9.)); if(ac(id+21.)>.93) wj=vec3(.62,1.0,1.5); float dl=.72+.5*(1.-q.y)-.35*smoothstep(.42,.5,abs(q.x-.5)); float kis=m==1?1.-.75*max(smoothstep(.022,.010,abs(q.x-.5)),smoothstep(.022,.010,abs(q.y-.60))):1.; vec3 kc=mix(vec3(.10,.08,.17),langit(reflect(-E,n),4.)*.55,.6); vec3 jd=mix(kc,wj*dl*mix(.80,.78,uMalam)*(.55+.7*ac(id+33.)),on)*kis;
    float bw=smoothstep(b.y-.0,b.y+.16,q.y); jd*=.7+.3*smoothstep(1.-b.y,1.-b.y-.16,q.y); vec3 dd=c*(m==1?.95+.10*bn(P.xy*6.):1.); c=mix(dd,min(c*1.35+.06,vec3(1.)),bk*ds*(m==1?.85:.35)); if(m==1){ float amb=smoothstep(b.y-.12,b.y-.09,q.y)*smoothstep(b.y-.02,b.y-.05,q.y)*step(b.x-.10,q.x)*step(q.x,1.1-b.x); c=mix(c,vec3(.86,.78,.66),amb*ds); n=tonjol(P,n,(bk*.5-w)*.05*ds,1.); }
    float rt=(1.-2.*b.x)*(1.-2.*b.y); em+=mix(mix(vec3(.12,.09,.16),wj*.85,.55)*rt*1.,jd*w,ds)*mix(.75,.85,uMalam); c*=1.-mix(rt,w,ds); }
  else if(m==11){ float w=smoothstep(.05,.08,q.x)*smoothstep(.05,.08,1.-q.x)*step(q.y,.66)*step(.03,q.y)*step(.0,1.-U.y); float ti=smoothstep(.02,.0,abs(q.x-.36))+smoothstep(.02,.0,abs(q.x-.66)); vec3 rk=mix(vec3(1.9,1.05,.42),vec3(.9,.35,.22),step(.5,bn(vec2(U.x*13.,floor(U.y*7.)*5.)))*step(U.y,.42)*.75); em+=w*rk*(1.-ti*.8)*(.55+.6*smoothstep(.0,.62,q.y))*mix(.85,1.25,uMalam); c*=1.-w; float pn=step(.73,U.y)*step(U.y,.95); c=mix(c,c*.5,pn*.0); }
  else if(m==2){ vec2 g=vec2(U.x*1.0+.5*mod(id.y,2.),U.y); vec2 f=fract(g); float gl=pow(abs(sin(U.x*3.14159*2.)),.6)*.6+(1.-f.y)*.6; float aa=smoothstep(.9,.25,fwidth(U.x)+fwidth(U.y)); n=tonjol(P,n,gl*.05*aa,1.); c*=1.+aa*(-.35*smoothstep(.78,1.,fract(U.y))+.18*(ac(floor(vec2(U.x*2.,U.y)))-.5)); kas=.55; }
  else if(m==3){ em=c*mix(1.9,3.2,uMalam); c*=.2; }
  else if(m==4){ logam=1.; kas=.27; }
  else if(m==5){ float g=bn(P.xy*7.+P.z*5.)*.6+bn(P.zy*15.)*.4; c*=.72+.6*g; n=tonjol(P,n,g*.09,1.); em=c*pow(max(dot(-E,SURYA),0.),3.)*vec3(1.1,.75,.25)*(1.-uMalam)*.8; }
  else if(m==6){ float g=fb(P.xz*2.1+P.y*1.7); float bt=smoothstep(.03,.0,abs(fract(P.y*2.2)-.5)-.47); c*=.80+.42*g; n=tonjol(P,n,g*.05-bt*.01,1.); }
  else if(m==8) { c*=1.; em=c*pow(max(dot(-E,SURYA)*.5+.5,0.),2.)*mix(vec3(.62,.34,.18),vec3(.12,.10,.2),uMalam); if(U.y>0.) n=tonjol(P,n,smoothstep(.06,.0,abs(q.y-.5))*.01,1.); }
  else if(m==10){ float h=(P.y+2.)/44.; float al=bn(vec2(P.x*.6+P.y*.2,P.y*.12))*.5+bn(vec2(P.x*1.7,P.y*.4))*.5; c=mix(vec3(.23,.13,.30),vec3(.42,.21,.36),al*.7+n.x*-.4); c=mix(c,vec3(.62,.30,.36),smoothstep(.3,1.,max(dot(n,normalize(vec3(-.8,.5,.1))),0.))*.7); c*=mix(1.,.34,uMalam); vec3 k=kabut(normalize(P-uMata)); o=keluar(mix(k,c*1.15,.42+.36*clamp(h,0.,1.)),J); return; }
  else if(m==12){ float r=smoothstep(.10,.0,abs(q.x-.0))+smoothstep(.90,1.,q.x); em=mix(vec3(1.25,.27,.055),vec3(.50,.07,.02),r)*mix(.75,1.5,uMalam)*(1.+.06*sin(uW*5.+P.x*3.)); em*=.6+.6*max(dot(n,E),0.); }
  else if(m==13){ c=lin(texture(uPapan,vec2(.375+U.x*.5,.5+U.y*.1875)).rgb); kas=.5; }
  else if(m==17){ c=lin(texture(uPapan,vec2(U.x*.36,.5+U.y*.5)).rgb); kas=.8; }
  else if(m==19){ vec2 k=vec2(gl_FrontFacing==(dot(cross(dFdx(P),dFdy(P)),E)>0.)?U.x:U.x,U.y*.5); c=lin(texture(uPapan,k).rgb); kas=.75; float w=sin(P.x*90.)*sin(P.y*90.); n=tonjol(P,n,w*.00012*smoothstep(7.,3.,J),1.); em=c*mix(vec3(.30,.20,.13),vec3(.10,.07,.06),uMalam); }
  else if(m==15){ vec2 k=vec2(U.x,U.y); float pp=floor(k.x),ac_=ac(vec2(pp,3.7)); float ps=k.y/7.+ac_*3.; vec2 pid=vec2(pp,floor(ps)); float r=ac(pid+1.3); vec2 f=vec2(fract(k.x),fract(ps)); float aa=fwidth(k.x)*1.2; float gr=fb(vec2(k.x*7.+r*31.,k.y*.7+r*9.)); float ur=sin((k.x*9.+gr*7.+r*20.))*.5+.5; c=mix(vec3(.30,.135,.052),vec3(.50,.25,.105),gr*.75+ur*.22)*mix(.78,1.16,r); float cl=smoothstep(.045+aa,.0,min(f.x,1.-f.x))*.9+smoothstep(.006,.0,min(f.y,1.-f.y))*.7; c*=1.-.72*clamp(cl,0.,1.); vec2 pk=vec2(abs(f.x-.5)-.32,min(f.y,1.-f.y)-.018); c*=1.-.6*smoothstep(.05,.03,length(pk*vec2(1.,7.))); n=tonjol(P,n,(gr*.012-cl*.02)*smoothstep(16.,4.,J),1.); kas=mix(.34,.5,gr); }
  else if(m==16){ vec2 f=abs(fract(U)-.5); float nt=smoothstep(.488,.478,max(f.x,f.y)); vec3 k=vec3(.80,.68,.52); float tr=0.; for(int i=0;i<2;i++){ vec2 q2=U*(5.+4.*float(i)); vec2 id2=floor(q2); vec2 r2=vec2(ac(id2),ac(id2+5.)); float d=length(fract(q2)-.25-.5*r2)-.10-.16*ac(id2+2.); float mm=smoothstep(.03,-.03,d); k=mix(k,mix(vec3(.72,.30,.20),mix(vec3(.16,.36,.34),vec3(.95,.90,.80),step(.6,r2.y)),step(.33,r2.x)),mm*.8); } c=mix(vec3(.55,.45,.34),k,nt); kas=.16; f0=.05; n=tonjol(P,n,nt*.002,1.); }
  else if(m==18){ vec2 k=U*vec2(26.,26.); vec2 f=fract(k)-.5; float ov=step(.5,fract((floor(k.x)+floor(k.y))*.5)); float w=ov>.5?1.-abs(f.x)*1.4:1.-abs(f.y)*1.4; float st=step(.5,fract(U.y*.42)); vec3 a=mix(vec3(.72,.50,.22),vec3(.60,.10,.10),step(.72,fract(U.y*.5))*step(fract(U.y*.5),.92)); a=mix(a,vec3(.10,.32,.30),step(.40,abs(U.x/3.-.5))); c=a*(.62+.5*w*smoothstep(1.,.2,fwidth(k.x))); kas=.85; }
  float nv=max(dot(n,E),0.); float dek=uDalam; float by=dek>.5?byg(uByA,uMA,P,normalize(N),.03,.00085):1.; float nl=max(dot(n,KUNCI),0.);
  vec3 kl=mix(vec3(1.42,1.16,1.0),vec3(.44,.42,.72),uMalam)*mix(.60,1.12,dek);
  float bt=byg(uByB,uMB,P,normalize(N),.16,.0009); float sr=max(dot(n,SINAR),0.);
  vec3 at=mix(vec3(.38,.28,.48),vec3(.13,.12,.31),uMalam),bw=mix(vec3(.36,.18,.21),vec3(.16,.08,.17),uMalam); vec3 am=mix(bw,at,n.y*.5+.5)*mix(vec3(ao),vec3(sqrt(ao)),vec3(.35,.12,.10));
  vec3 F0=mix(vec3(f0),mix(c,vec3(1.,.68,.28),.65),logam);
  if(m==15&&uKilap>.5&&n.y>.7&&dek>.5){ // papan kayu yang baru dipel: pantulan samar
    float fr=pow(1.-nv,5.); vec2 su=gl_FragCoord.xy/uUk; vec3 pt=vec3(0.); float wt=0.; for(int i=0;i<6;i++){ float k_=float(i); vec2 of=vec2((ac(gl_FragCoord.xy+k_)-.5)*.014+n.x*.05,-k_*.0060*(.6+.8*ac(gl_FragCoord.yx+k_))); float w=1.-k_*.12; pt+=balik(min(texture(uPantul,su+of).rgb,vec3(.95)))*w; wt+=w; } pt/=wt; vec3 dc=c*(nl*by*kl*1.0+am*1.05+lm*nyala*1.1); vec3 s=dc+pt*(.030+.36*fr)*(1.-kas*.7)*1.6; o=keluar(s,J); return; }
  if(m==7&&n.y>2.){ //
    float r=length(P.xz),a=atan(P.x,P.z); vec3 d1=vec3(.085,.022,.085),d2=vec3(.185,.045,.105),em_=vec3(.80,.47,.15); vec2 g=P.xz*2.1; mat2 R=mat2(.7071,.7071,-.7071,.7071); vec2 k=fract(g)-.5; float kw=1e9; for(int i=0;i<4;i++){ float s=1.5708*float(i)+.7854; vec2 v=k-.255*vec2(cos(s),sin(s)); v=mat2(cos(s),-sin(s),sin(s),cos(s))*v; kw=min(kw,length(v/vec2(1.45,.78))-.150); } float aa=fwidth(g.x)+fwidth(g.y); float isi=smoothstep(aa*.6,-aa*.6,kw),tp=smoothstep(aa*.8+.014,.0+.006,abs(kw)); c=mix(d1,d2,isi*.8); c=mix(c,em_,tp*.42*smoothstep(1.1,.2,aa)); float tt=smoothstep(.05,.0,length(k)-.03); c=mix(c,em_,tt*.6);
    float cc=smoothstep(.02,.0,abs(r-5.62)-.05)+smoothstep(.02,.0,abs(r-4.95)-.022); float bd=step(4.95,r)*step(r,5.62); float zz=abs(fract(a*7.639)-.5)*2.; c=mix(c,mix(vec3(.10,.03,.10),em_*.9,smoothstep(.06,.0,abs((r-4.95)/.67-zz)-.09)),bd); c=mix(c,em_,clamp(cc,0.,1.)); logam=max(clamp(cc,0.,1.),tp*.3); f0=.05; kas=.18; F0=mix(vec3(f0),c,logam*.6);
    vec3 dc=c*(nl*by*kl*1.05+am*1.1+lm*nyala*.8); float fr=pow(1.-nv,5.); vec2 su=gl_FragCoord.xy/uUk; vec3 pt=vec3(0.); float wt=0.; if(uRingkas<.5) for(int i=0;i<6;i++){ float k_=float(i); vec2 of=vec2((ac(gl_FragCoord.xy+k_)-.5)*.010,k_*.0045*(.6+.8*ac(gl_FragCoord.yx+k_))); float w=1.-k_*.12; pt+=balik(min(texture(uPantul,su+of).rgb,vec3(.96)))*w; wt+=w; } pt/=max(wt,1.);
    vec3 s=dc+pt*(F0*1.4+.075+(1.-F0)*fr*.8); vec3 H=normalize(KUNCI+E); s+=ggx(n,H,.09)*nl*by*kl*.035; s*=mix(1.,.72,smoothstep(3.2,5.9,r)*.5); o=keluar(s,J); return; }
  vec3 s=c*(1.-logam)*(nl*by*kl+am+sr*bt*mix(vec3(2.3,.98,.36),vec3(.16,.16,.36),uMalam)+lm*nyala*1.35);
  float fr=pow(1.-nv,5.); vec3 F=F0+(max(vec3(1.-kas),F0)-F0)*fr; vec3 H=normalize(KUNCI+E); s+=F*ggx(n,H,kas*kas)*nl*by*kl*.6; if(m!=5&&m!=8) s+=pantul(reflect(-E,n),kas)*F*mix(ao,1.,.2)*(dek>.5?mix(1.,1.45,logam):.55); s+=logam*F0*(am*1.1+nl*by*kl*.35); s+=logam*c*lm*nyala*.5;
  float rm=pow(1.-nv,3.); s+=c*rm*mix(vec3(.9,.42,.25),vec3(.3,.25,.6),uMalam)*(1.-dek)*ao*.8;
  s+=em; float kb=1.-exp(-max(J-13.,0.)*mix(.0082,.0062,uMalam)); vec3 dr=normalize(P-uMata); s=mix(s,kabut(dr),clamp(kb*(1.-.35*clamp(P.y*.05,0.,1.)),0.,.93)); o=keluar(s,J); }`;
const V_AIR = UMUM + `layout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 P; void main(){ P=vec3(aP.x*150.,-1.72,-85.+aP.y*90.); gl_Position=uVP*vec4(P,1.); }`;
const F_AIR = UMUM + LANGIT + TERANG + `
in vec3 P; out vec4 o; uniform sampler2D uPantul; uniform vec2 uUk;
void main(){ vec3 V_=uMata-P; float J=length(V_); vec3 E=V_/J; float k=clamp(14./J,.12,1.); vec2 q=P.xz; vec2 g=vec2(0.); float a=1.; for(int i=0;i<3;i++){ float f=1.3*pow(2.1,float(i)); vec2 r=q*f*vec2(.55,1.5)+vec2(uW*.35,uW*.55*(1.-float(i)*.3)); float h=bn(r),hx=bn(r+vec2(.1,0.)),hz=bn(r+vec2(0.,.1)); g+=vec2(hx-h,hz-h)*a*5.; a*=.55; } g*=.11; vec3 n=normalize(vec3(g.x*k,1.,g.y*k)); float nv=max(dot(n,E),0.03);
  vec2 su=gl_FragCoord.xy/uUk; vec3 pt=vec3(0.); float w=0.; for(int i=0;i<5;i++){ float s=float(i)/4.-.35; vec2 of=vec2(g.x*.10,g.y*.12+s*.030)*(.4+.6*k); pt+=balik(min(texture(uPantul,su+of).rgb,vec3(.965))); w+=1.; } pt/=w;
  float fr=.06+.94*pow(1.-nv,4.); vec3 d=mix(vec3(.10,.085,.20),vec3(.018,.022,.075),uMalam); d+=mix(vec3(.05,.09,.11),vec3(.0),uMalam)*(1.-fr); vec3 s=mix(d,pt,clamp(fr*.92+.10,0.,.95)); vec3 H=normalize(SURYA+E); s+=mix(vec3(3.,1.5,.6),vec3(0.),uMalam)*pow(max(dot(n,H),0.),420.)*2.2; float kb=1.-exp(-max(J-13.,0.)*.0065); s=mix(s,kabut(-E),clamp(kb,0.,.8)); o=keluar(s,J); }`;
const F_BG = UMUM + LANGIT + TERANG + `in vec2 u; out vec4 o; uniform mat4 uIV; void main(){ vec4 a=uIV*vec4(u*2.-1.,1.,1.); vec3 d=normalize(a.xyz/a.w-uMata); o=keluar(langit(d,0.),60.); }`;
const V_CAHAYA = UMUM + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 aL; layout(location=2) in vec3 aC; uniform mat4 uVP; uniform vec3 uKn,uAt; out vec2 q; out vec3 c; void main(){ q=aQ; float s=aL.w*(.62+.02*length(uMata-aL.xyz))*(1.+.05*sin(uW*4.+aL.x*7.+aL.z*3.)); vec3 P=aL.xyz+normalize(uMata-aL.xyz)*.35; P+=(uKn*aQ.x+uAt*aQ.y)*s; c=aC*aC*mix(.15,.40,uMalam)*exp(-max(length(uMata-aL.xyz)-16.,0.)*.012); gl_Position=uVP*vec4(P,1.); if(dot(vec4(aL.xyz,1.),uKlip)<0.) gl_Position=vec4(2.,2.,2.,1.); }`;
const F_CAHAYA = UMUM + `in vec2 q; in vec3 c; out vec4 o; void main(){ float r=length(q); if(r>1.) discard; float g=pow(1.-r,3.2)*.62+exp(-r*r*90.)*.5; o=vec4(c*g,0.); }`;
const V_BY = UMUM + `layout(location=0) in vec3 aP; layout(location=4) in uvec4 aB; layout(location=5) in vec4 aW; uniform mat4 uVP; uniform mat4 uTul[13]; void main(){ mat4 T=uTul[aB.x]*aW.x+uTul[aB.y]*aW.y+uTul[aB.z]*aW.z+uTul[aB.w]*aW.w; gl_Position=uVP*T*vec4(aP*1.25+vec3(0,1,0),1.); }`;
const V_BYK = UMUM + `layout(location=0) in vec3 aP; uniform mat4 uVP; uniform vec4 uLet,uGeser; void main(){ gl_Position=uVP*vec4(aP*uLet.w+uLet.xyz+uGeser.xyz,1.); }`;
const F_KOSONG = `#version 300 es
precision mediump float; void main(){}`;
const F_TURUN = UMUM + `in vec2 u; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uMode; vec3 bl(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.012); }
void main(){ if(uMode<.5){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec3 c=min(bl(texture(uT,u+uPx*(vec2(float(i&1),float(i>>1))*2.-1.)).rgb),vec3(9.)); s+=c; } s*.25; s*=.25; float l=max(s.r,max(s.g,s.b)); o=vec4(s*smoothstep(1.35,3.2,l)*.8+s*.010,1.); }
  else if(uMode<1.5){ vec4 s=texture(uT,u)*4.; for(int i=0;i<4;i++) s+=texture(uT,u+uPx*(vec2(float(i&1),float(i>>1))*2.-1.)*1.2)*3.; o=s/16.; }
  else { vec4 s=vec4(0.); float w=0.; for(int i=0;i<8;i++){ float a=float(i)*.7854; s+=texture(uT,u+uPx*vec2(cos(a),sin(a))*1.6); w+=1.; } o=(s+texture(uT,u)*2.)/(w+2.); } }`;
const F_JAUH = UMUM + `in vec2 u; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=0;i<16;i++){ float a=float(i)*2.39996,r=sqrt((float(i)+.5)/16.)*1.7; vec4 t=texture(uT,u+uPx*vec2(cos(a),sin(a))*r); vec3 c=t.rgb/max(1.-max(t.r,max(t.g,t.b)),.03); float k=t.a*(1.+min(max(c.r,c.g),5.)*.35); s+=c*k; w+=k; } s/=max(w,1e-3); o=vec4(s/(1.+max(s.r,max(s.g,s.b))),clamp(w/16.,0.,1.)); }`;
const F_AKHIR = UMUM + `in vec2 u; out vec4 o; uniform sampler2D uT,uB,uJ; uniform vec2 uUk; uniform float uBlur; vec3 bl(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.012); }
vec3 nada(vec3 x){ x*=.74; vec3 a=x*(2.36*x+.05),b=x*(2.30*x+.62)+.13; return clamp(a/b,0.,1.); }
void main(){ vec4 a=texture(uT,u); vec3 c=bl(a.rgb); vec4 j=texture(uJ,u); c=mix(c,bl(j.rgb),smoothstep(.05,.8,a.a)*uBlur*step(.01,j.a)); c+=texture(uB,u).rgb*mix(.30,.50,uMalam); vec2 q=u-.5; c*=1.-dot(q,q)*.55; float l=dot(c,vec3(.25,.62,.13)); c=mix(vec3(l),c,1.10); c=nada(c); c=mix(c,c*c*(3.-2.*c),.22); c=pow(c,vec3(1./2.2)); c+=(ac(gl_FragCoord.xy*.37+fract(uW))-.5)/255.; o=vec4(c,1.); }`;

// ============================================================ benda berulang (makanan, alat, perabot)
const V_BENDA = UMUM + `
layout(location=0) in vec3 aP; layout(location=1) in uvec2 aM; layout(location=2) in vec4 aN; layout(location=3) in vec4 aC; layout(location=6) in vec4 aI0; layout(location=7) in vec4 aI1; layout(location=8) in vec4 aI2; layout(location=9) in vec4 aT;
uniform mat4 uVP; uniform float uBesar; out vec3 P,N,R0,Rn,C; out vec4 T; out float A; flat out int m,t;
void main(){ R0=aP*uBesar; vec4 q=vec4(R0,1.); P=vec3(dot(aI0,q),dot(aI1,q),dot(aI2,q)); mat3 M=transpose(mat3(aI0.xyz,aI1.xyz,aI2.xyz)); vec3 k=vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2])); N=M*(aN.xyz/max(k,vec3(1e-8))); Rn=aN.xyz; C=aC.rgb; T=aT; A=float(aM.y)/255.; m=int(aM.x)/16; t=int(aM.x)%16; gl_Position=uVP*vec4(P,1.); }`;
const F_BENDA = UMUM + LANGIT + TERANG + `
in vec3 P,N,R0,Rn,C; in vec4 T; in float A; flat in int m,t; out vec4 o; uniform sampler2DArray uPola; uniform sampler2D uPapan; uniform float uRingkas,uBening;
vec4 tri(float l,float s){ vec3 w=pow(abs(normalize(Rn)),vec3(5.)); w/=w.x+w.y+w.z; vec3 q=R0*s; return texture(uPola,vec3(q.xy*vec2(1.,-1.),l))*w.z+texture(uPola,vec3(q.zy*vec2(1.,-1.),l))*w.x+texture(uPola,vec3(q.xz,l))*w.y; }
vec2 sel(vec3 p){ vec3 i=floor(p),f=fract(p); float a=9.,b=0.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); vec3 q=i+g; vec3 r=vec3(ac(q.xy+q.z*7.1),ac(q.yz+q.x*3.3),ac(q.zx+q.y*5.7)); float d=length((g+r-f)*vec3(1.,1.5,1.)); if(d<a){ a=d; b=r.x; } } return vec2(a,b); }
void main(){ if(dot(vec4(P,1.),uKlip)<0.) discard; vec3 n=normalize(N),E=normalize(uMata-P); float J=length(uMata-P); if(dot(n,E)<0.&&(m==5||t==2)) n=-n; vec3 c=lin(C)*lin(T.rgb); float kas=.5,f0=.04,logam=0.,sss=0.,ao=A*A,kilau=0.; vec3 em=vec3(0.);
  if(m==0){ kas=.44; sss=t==0?1.:.55;
    if(t==2){ vec2 q=sel(R0*vec3(56.,64.,56.)); c*=.62+.62*smoothstep(.75,.1,q.x); c*=.82+.36*q.y; n=tonjol(P,n,smoothstep(.8,.0,q.x)*.010,1.); kas=.42; }
    if(t==3){ float z=bn(R0.xz*34.+R0.y*21.)*.6+bn(R0.zy*60.)*.4; float a=T.a+(z-.5)*.34; vec3 em_=mix(vec3(.62,.27,.06),vec3(.40,.125,.030),step(T.g,.70)),gs=vec3(.085,.028,.010); c=mix(c*(.86+.28*z),em_*(.75+.5*z),smoothstep(.18,.72,a)); c=mix(c,gs,smoothstep(.86,1.55,a)); n=tonjol(P,n,z*.008,1.); kas=mix(.5,.26,smoothstep(.2,.8,a)); sss*=1.-.7*smoothstep(.2,.9,a); }
    if(t==1){ float z=bn(R0.xz*70.+R0.y*30.); c*=.90+.18*z; kas=.38; } }
  else if(m==1){ kas=.78; f0=.03; kilau=.12;
    if(t==9&&T.a>.5){ c=lin(T.rgb)*(.94+.10*bn(R0.xy*30.)); } else if(t==2||t==9){ vec4 q=tri(t==9?5.:floor(T.a*10.+.5),t==9?2.1:1.35); c=lin(q.rgb); n=tonjol(P,n,q.a*.004,1.); }
    if(t==5){ vec2 q=vec2((R0.x+.26)/.52,(.46-R0.y)/.40); c=lin(texture(uPapan,vec2(.375+q.x*.3125,.703+q.y*.244)).rgb); }
    if(t==6){ float g=fb(vec2(R0.x*2.2,R0.z*26.)); float r=sin((R0.z*46.+g*6.))*.5+.5; c*=.72+.40*g+.12*r; float iris=smoothstep(.72,.75,bn(vec2(R0.x*3.+R0.z*60.,R0.z*7.))); c*=1.-.10*iris; kas=.6; }
    if(t==7){ float z=fb(P.xz*9.+P.y*7.); c=mix(vec3(.035,.030,.032),vec3(.16,.15,.15),smoothstep(.45,.8,z)); float pa=smoothstep(.72,.30,z+.25*(1.-A))*T.a; em=vec3(3.4,.62,.07)*pa*(.75+.25*sin(uW*3.+P.x*9.+z*20.)); kas=.95; }
    if(t==8){ vec2 k=R0.xy*52.; float w=.5+.5*sin(k.x*3.14)*sin(k.y*3.14); c*=.70+.45*w; n=tonjol(P,n,w*.004,1.); kas=.6; } }
  else if(m==2){ kas=.4; }
  else if(m==3){ kas=.24; logam=1.; }
  else if(m==4){ kas=.20;
    float r=length(R0.xz),aa=fwidth(r)+.0008;
    if(t==13){ vec3 b=lin(vec3(.16,.42,.70)); c=mix(c,b,smoothstep(aa,-aa,abs(r-.262)-.010)); c=mix(c,b,smoothstep(aa,-aa,abs(r-.289)-.0055)); }
    if(t==14){ float ay=fwidth(R0.y)+.0008; c=mix(c,lin(vec3(.85,.24,.18)),smoothstep(ay,-ay,abs(R0.y-.172)-.012)); c=mix(c,lin(vec3(.16,.55,.40)),smoothstep(ay,-ay,abs(R0.y-.145)-.0055)); }
    if(t==15){ c=mix(c,vec3(.85,.52,.12),smoothstep(aa,-aa,abs(r-.392)-.010)); float k=atan(R0.x,R0.z); vec2 q=vec2(abs(fract(k*.9549)-.5)*1.047*r,r-.20); float bg=length(q/vec2(.05,.10))-1.; float ab=fwidth(bg); c=mix(c,vec3(.85,.52,.12),smoothstep(ab,-ab,abs(bg)-.10)*.8*smoothstep(.9,.3,ab)); c=mix(c,vec3(.85,.52,.12),smoothstep(aa,-aa,abs(r-.075)-.006)*.8); }
    if(t==4&&abs(normalize(Rn).y)>.6){ float k=atan(R0.x,R0.z); float sg=abs(sin(k*4.)); vec3 dl=mix(vec3(.82,.90,.55),vec3(.45,.68,.12),smoothstep(.12,.35,sg*smoothstep(.0,.02,r))); c=mix(dl,vec3(.88,.93,.72),smoothstep(.043,.047,r)); c=mix(c,vec3(.22,.48,.05),smoothstep(.051,.053,r)); }
    if(t==6){ float tp=floor(T.a+.5),r2=length(R0.yz)*2.,k=atan(R0.y,R0.z); c=vec3(1.); if(abs(normalize(Rn).x)>.75){ if(tp<.5){ float b=smoothstep(.10,.0,length(vec2(abs(fract(k*1.43)-.5)*.7*r2,(r2-.48)*1.0))-.085); c=mix(vec3(.62,.80,.36),vec3(.80,.88,.55),smoothstep(.95,.55,r2)); c=mix(c,vec3(.90,.93,.70),smoothstep(.72,.66,r2)); c=mix(c,vec3(.95,.93,.76),b*.8); c=mix(c,vec3(.10,.30,.05),smoothstep(.93,.97,r2)); } else if(tp<1.5){ float s3=abs(sin(k*1.5)); float ku=smoothstep(.10,.28,s3*smoothstep(.05,.35,r2))*smoothstep(.86,.76,r2); c=mix(vec3(.86,.15,.07),vec3(.93,.36,.13),ku); float bj=smoothstep(.09,.05,length(vec2(abs(fract(k*2.39)-.5)*.42*r2,(r2-.56)*.9))); c=mix(c,vec3(.95,.78,.40),bj*ku); c=mix(c,vec3(.70,.05,.03),smoothstep(.92,.97,r2)); } else { c=mix(vec3(.98,.46,.07),vec3(1.,.62,.16),smoothstep(.62,.40,r2+.06*sin(k*7.))); c=mix(c,vec3(1.,.72,.28),smoothstep(.12,.0,abs(r2-.50-.04*sin(k*7.)))*.6); c=mix(c,vec3(.86,.34,.04),smoothstep(.93,.98,r2)); } kas=.24; sss=.3; } else { if(tp<.5){ float g=bn(vec2(k*7.,R0.x*2.+P.x*9.)); c=mix(vec3(.045,.20,.03),vec3(.15,.38,.07),g); c=mix(c,vec3(.30,.52,.16),smoothstep(.72,.9,bn(vec2(k*15.,P.x*22.)))*.5); } else if(tp<1.5) c=vec3(.80,.055,.030); else c=vec3(.93,.36,.045)*(.86+.2*smoothstep(.6,.9,bn(vec2(P.x*70.,k*1.2)))); kas=.22; } c*=lin(T.rgb); }
    if(t==5){ float g=fb(vec2(R0.x*3.,R0.z*19.+R0.y*4.)); c*=.52+.62*g; kas=.34; } }
  else { kas=.05; f0=.08; if(t==2) em=vec3(2.2,1.15,.40)*mix(.6,1.2,uMalam); }
  float baja=logam*(1.-step(C.b,C.r*.72));
  if(uBening>.5){ float nv=abs(dot(n,E)); float fr=pow(1.-nv,2.2); vec3 R=reflect(-E,n); vec3 s=pantul(R,.10)*(.05+.75*fr); vec3 H=normalize(KUNCI+E); s+=vec3(1.6)*pow(max(dot(n,H),0.),220.); vec3 e=s/(1.+max(s.r,max(s.g,s.b))); float al=t==2?.35:clamp(.10+.42*fr,0.,.7); if(t==2){ e=vec3(.95,.62,.25)*mix(.8,1.,uMalam); al=.92; } o=vec4(e+c*.10*al,al); return; }
  float nv=max(dot(n,E),0.); vec3 F0=mix(vec3(f0),mix(c,vec3(1.,.70,.30),.6*step(C.b,C.r*.72)),logam); float by=byg(uByA,uMA,P,normalize(N),.016,.00075),nl=dot(n,KUNCI);
  vec3 kl=mix(vec3(1.95,1.62,1.34),vec3(1.16,1.04,1.22),uMalam); vec3 w=mix(vec3(.02),vec3(.30,.15,.08),sss); vec3 dif=clamp((nl+w)/(1.+w),0.,1.)*mix(vec3(by),pow(vec3(by),vec3(.6,.95,1.05)),sss);
  vec3 at=mix(vec3(.38,.30,.46),vec3(.20,.17,.36),uMalam),bw=mix(vec3(.36,.19,.17),vec3(.23,.13,.20),uMalam); vec3 am=(mix(bw,at,n.y*.5+.5)+mix(vec3(.20,.13,.17),vec3(.13,.09,.18),uMalam)*max(n.z,0.))*mix(vec3(ao),pow(vec3(ao),vec3(.6,.95,1.05)),max(sss,.35));
  vec3 s=c*(1.-logam)*(dif*kl*.95+am+lampuDekat(P,n,.25)*mix(.45,1.,uMalam)*mix(ao,1.,.3)); s+=c*(1.-logam)*max(dot(n,normalize(SURYA+vec3(0,.25,0))),0.)*mix(vec3(2.3,1.,.42),vec3(.5,.45,1.),uMalam)*.45*ao;
  float fr=pow(1.-nv,5.); vec3 F=F0+(max(vec3(1.-kas),F0)-F0)*fr; vec3 H=normalize(KUNCI+E); s+=F*ggx(n,H,kas*kas+.004)*max(nl,0.)*by*kl*.55*min(1.,1.6-kas); vec3 pn=pantul(reflect(-E,n),kas); pn=mix(pn,vec3(dot(pn,vec3(.35,.5,.15)))*vec3(1.,.97,.93),baja*.82); s+=pn*F*mix(ao,1.,.25)*mix(1.,1.2,logam)*mix(1.,.80,baja); s+=logam*F0*mix(am,vec3(dot(am,vec3(.4,.45,.15))),baja)*.6; s+=c*kilau*pow(1.-nv,2.)*ao; s+=em; o=keluar(s,J); }`;
const V_BYB = UMUM + `layout(location=0) in vec3 aP; layout(location=6) in vec4 aI0; layout(location=7) in vec4 aI1; layout(location=8) in vec4 aI2; uniform mat4 uVP; uniform float uBesar; void main(){ vec4 q=vec4(aP*uBesar,1.); gl_Position=uVP*vec4(dot(aI0,q),dot(aI1,q),dot(aI2,q),1.); }`;
// uap, asap, dan api: gambar datar yang selalu menghadap kamera
const V_UAP = UMUM + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 aL; layout(location=2) in vec4 aC; layout(location=3) in vec2 aX; uniform mat4 uVP; uniform vec3 uKn,uAt; out vec2 q; out vec4 c; out vec2 x; void main(){ q=aQ; c=aC; x=aX; float a=aX.x; vec2 r=aX.y>.5?aQ*vec2(.62,1.):mat2(cos(a),sin(a),-sin(a),cos(a))*aQ; vec3 P=aL.xyz+(uKn*r.x+uAt*r.y)*aL.w; gl_Position=uVP*vec4(P,1.); }`;
const F_UAP = UMUM + `in vec2 q; in vec4 c; in vec2 x; out vec4 o; void main(){ float r=length(q); if(x.y>1.5){ if(r>1.) discard; float b=smoothstep(1.,.55,r)*(.55+.45*smoothstep(-.6,.6,-q.y+q.x)); vec3 s=c.rgb; o=vec4(s/(1.+max(s.r,max(s.g,s.b)))*c.a*b,c.a*b); return; }
  if(x.y>.5){ float w=uW*2.4+x.x; vec2 p=q; p.x+=(bn(vec2(p.y*1.8-w,x.x))-.5)*.55*(p.y+1.)*.6; float l=mix(.62,.05,smoothstep(-1.,.95,p.y)); float d=smoothstep(l,l*.25,abs(p.x))*smoothstep(-1.,-.80,p.y)*smoothstep(1.,.2,p.y); vec3 s=mix(vec3(.16,.36,1.5),vec3(3.2,1.15,.18),smoothstep(-.95,-.25,p.y)); s=mix(s,vec3(3.8,2.6,.9),smoothstep(l*.55,0.,abs(p.x))*smoothstep(-.7,-.1,p.y)*.8); s*=d*c.a; o=vec4(s/(1.+max(s.r,max(s.g,s.b))),0.); return; }
  if(r>1.) discard; float d=fb(q*1.5+x.x*3.+vec2(0.,-uW*.18)); float a=smoothstep(1.,.15,r)*smoothstep(.28,.72,d+.28*(1.-r))*c.a; vec3 s=c.rgb*mix(1.,.62,uMalam); o=vec4(s/(1.+max(s.r,max(s.g,s.b)))*a,a); }`;
const F_SALIN = UMUM + `in vec2 u; out vec4 o; uniform sampler2D uT,uJ; uniform float uAl; void main(){ vec4 j=texture(uJ,u),a=texture(uT,u); o=vec4(mix(a.rgb,j.rgb,smoothstep(.02,.4,j.a)),uAl); }`;
