'use strict';
// Penggambar WebGL2: latar jaringan (satu segi empat penuh) + sel sebagai instance.
// Setiap sel dibentuk di fragment shader dari jarak polar, jadi tetap halus saat diperbesar.
// Semua sampler dipaksa highp (GPU HP memakai presisi rendah kalau tidak diminta).

const KEPALA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
`;
const VS_LATAR = KEPALA + `
uniform vec4 uKam; out vec2 vP; out vec2 vS;
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vS = p; vec2 c = p*2.0 - 1.0; vP = uKam.xy + vec2(c.x/uKam.z, -c.y/uKam.w); gl_Position = vec4(c, 0.0, 1.0); }`;
const FS_LATAR = KEPALA + `
in vec2 vP; in vec2 vS; out vec4 o;
uniform vec4 uKam; uniform sampler2D tPeta, tN, tMedan;
uniform vec3 uDasar, uDalam, uSerat, uRongga, uDinding, uDarah;
uniform float uT, uTerang, uRadang, uModeDarah, uAir;
void main(){
  vec2 uv = vP/vec2(1500.0, 760.0), px = vec2(4.0/1500.0, 4.0/760.0);
  vec4 n1 = texture(tN, vP/610.0), n2 = texture(tN, vP/190.0 + n1.rg*0.12);
  vec4 m = texture(tPeta, uv);
  float dv = m.r*255.0 - 64.0 + (n2.r - 0.5)*7.0, dr = m.g*255.0 - 128.0 + (n2.g - 0.5)*9.0;
  vec4 med = texture(tMedan, uv);
  vec3 L = normalize(vec3(-0.45, -0.6, 0.66));
  // jaringan dasar
  float t = n1.r*0.55 + n2.r*0.45;
  vec3 c = mix(uDalam, uDasar, smoothstep(0.26, 0.66, t));
  vec2 q = vP + (n1.gr - 0.5)*190.0;
  float s1 = texture(tN, q*vec2(1.0/820.0, 1.0/64.0)).r, s2 = texture(tN, q.yx*vec2(1.0/900.0, 1.0/90.0) + 0.37).g;
  float serat = pow(1.0 - abs(2.0*s1 - 1.0), 5.0)*0.75 + pow(1.0 - abs(2.0*s2 - 1.0), 7.0)*0.4;
  c = mix(c, uSerat, clamp(serat, 0.0, 1.0)*0.5);
  // sel di lapisan bawah, tidak fokus
  float w = texture(tN, (vP*0.86 + uKam.xy*0.14)/330.0 + 0.2).b;
  c = mix(c, mix(uDalam, uDinding, 0.4), smoothstep(0.42, 0.1, w)*0.3);
  c *= 0.93 + 0.14*(n2.r - 0.5)*2.0;
  if (uModeDarah > 0.5) { // seluruh peta adalah isi pembuluh
    vec2 a = vP; a.x -= uT*26.0*(1.0 - pow(abs(vP.y/380.0 - 1.0), 2.0)*0.7);
    float f1 = texture(tN, a*vec2(1.0/900.0, 1.0/210.0)).r, f2 = texture(tN, a*vec2(1.0/420.0, 1.0/80.0) + 0.3).g;
    c = mix(uDasar, uDarah, smoothstep(0.35, 0.7, f1)*0.75); c = mix(c, uSerat, smoothstep(0.52, 0.72, f2)*0.45);
    float tepi = min(vP.y, 760.0 - vP.y); float wb = texture(tN, vec2(vP.x/300.0, 0.1)).r;
    float dd = tepi - 13.0 - 9.0*wb - 3.0*sin(vP.x/17.0);
    c = mix(c, uDinding*(0.9 + 0.25*wb), smoothstep(1.5, -1.5, dd)); c *= 1.0 - 0.22*smoothstep(46.0, 0.0, dd)*step(0.0, dd); c = mix(c, uDinding*0.72, smoothstep(2.2, 0.0, abs(dd))*0.8);
    // limpa di kanan: jaring penyaring
    float lm = m.a; vec4 wj = texture(tN, vP/150.0 + vec2(0.0, 0.02*sin(uT*0.3))); float jala = smoothstep(0.52, 0.72, wj.b);
    c = mix(c, vec3(0.62, 0.3, 0.42), lm*(0.24 + 0.5*jala));
    float hati = smoothstep(34.0, -4.0, vP.x + 14.0*(n2.r - 0.5)); c = mix(c, vec3(0.55, 0.28, 0.22)*(0.8 + 0.5*n2.g), hati);
  } else {
    // organ (sepsis)
    c = mix(c, mix(uDasar, uDinding, 0.35)*1.12, m.a*0.4);
    // gradien jarak untuk cahaya
    vec2 gv = vec2(texture(tPeta, uv + vec2(px.x, 0.0)).r - texture(tPeta, uv - vec2(px.x, 0.0)).r, texture(tPeta, uv + vec2(0.0, px.y)).r - texture(tPeta, uv - vec2(0.0, px.y)).r)*255.0/8.0;
    vec2 gr = vec2(texture(tPeta, uv + vec2(px.x, 0.0)).g - texture(tPeta, uv - vec2(px.x, 0.0)).g, texture(tPeta, uv + vec2(0.0, px.y)).g - texture(tPeta, uv - vec2(0.0, px.y)).g)*255.0/8.0;
    // rongga (udara / permukaan luar)
    float tepiR = dot(normalize(gr + 1e-4), L.xy);
    c *= 1.0 - 0.34*smoothstep(26.0, 0.0, dr)*step(0.0, dr);
    vec3 rg = uRongga*(0.94 + 0.1*n1.r); rg = mix(rg, mix(uDalam, uRongga, 0.45), smoothstep(-34.0, 0.0, dr)*(0.38 + 0.3*tepiR));
    if (uAir > 0.5) { // eksudat mengisi alveolus dari tepi
      float isi = med.b*158.0; float ombak = 7.0*sin(vP.x/23.0 + uT*0.7) + 8.0*(n2.g - 0.5);
      float ba = smoothstep(-3.0, 3.0, dr + isi + ombak - 10.0)*smoothstep(0.02, 0.09, med.b);
      vec3 ek = mix(vec3(0.93, 0.66, 0.6), vec3(0.82, 0.4, 0.42), n2.r*0.8 + 0.15*sin(uT*0.4 + n1.r*9.0));
      rg = mix(rg, ek, ba*0.88); rg += vec3(0.16)*smoothstep(4.0, 0.0, abs(dr + isi + ombak - 10.0))*smoothstep(0.02, 0.09, med.b);
    }
    c = mix(c, rg, smoothstep(1.4, -1.4, dr));
    c = mix(c, mix(uDinding, uSerat, 0.25 + 0.35*tepiR), smoothstep(4.5, 1.5, abs(dr - 1.5))*0.85);
    // pembuluh
    float ld = dot(normalize(gv + 1e-4), L.xy);
    c *= 1.0 - 0.36*smoothstep(24.0, 0.0, dv - 8.0)*step(8.0, dv);
    float gel = 1.6*sin(vP.x/9.0 + n2.r*7.0)*sin(vP.y/9.0);
    float dind = smoothstep(9.6, 8.0, dv + gel*0.4)*smoothstep(-2.5, -0.5, dv);
    vec3 wd = uDinding*(0.95 + 0.55*ld*smoothstep(-1.0, 9.0, dv)) + 0.12*n2.g;
    c = mix(c, wd, dind);
    float dlm = smoothstep(0.6, -1.4, dv), pr = smoothstep(0.0, -30.0, dv);
    vec3 dr2 = uDarah*(0.52 + 0.62*pr - 0.2*ld*(1.0 - pr)) + 0.05*(texture(tN, vP/120.0 - vec2(uT*0.05, 0.0)).r - 0.5);
    c = mix(c, dr2, dlm); c += (0.05 + 0.1*uTerang)*smoothstep(4.0, 0.0, abs(dv + 13.0))*max(-ld, 0.0);
  }
  // panas radang
  float hs = clamp(med.r*1.15, 0.0, 1.0)*(0.55 + 0.45*uRadang);
  vec3 panas = mix(vec3(0.95, 0.22, 0.16), vec3(0.86, 0.16, 0.2), uTerang);
  c = mix(c, panas*(0.55 + 0.45*dot(c, vec3(0.5))), hs*0.42*(0.82 + 0.18*sin(uT*2.2 + n1.r*8.0)));
  // cahaya lampu mikroskop
  vec2 pc = vS - vec2(0.42, 0.62); float vg = dot(pc, pc);
  c *= 1.07 - 0.42*vg; c += 0.05*uTerang*smoothstep(0.3, 0.0, vg);
  if (vP.x < 0.0 || vP.x > 1500.0 || vP.y < 0.0 || vP.y > 760.0) { float ds = max(max(-vP.x, vP.x - 1500.0), max(-vP.y, vP.y - 760.0)); c *= 1.0 - 0.62*smoothstep(0.0, 46.0, ds); }
  c += (texture(tN, gl_FragCoord.xy/256.0).a - 0.5)*0.022;
  o = vec4(c, 1.0);
}`;

const VS_SEL = KEPALA + `
layout(location=0) in vec2 aQ; layout(location=1) in vec4 aA; layout(location=2) in vec4 aB; layout(location=3) in vec4 aC;
uniform vec4 uKam; uniform float uLuas;
out vec2 vQ; out vec4 vC; flat out vec4 vB; flat out float vRot; flat out float vPx;
void main(){ vQ = aQ*uLuas; float c = cos(aA.w), s = sin(aA.w); vec2 w = aA.xy + mat2(c, s, -s, c)*(vQ*aA.z); vB = aB; vC = aC; vRot = aA.w; vPx = aA.z*uKam.z;
  gl_Position = vec4((w.x - uKam.x)*uKam.z, -(w.y - uKam.y)*uKam.w, 0.0, 1.0); }`;

const GL_UMUM = `
in vec2 vQ; in vec4 vC; flat in vec4 vB; flat in float vRot; flat in float vPx; out vec4 o;
uniform sampler2D tN; uniform float uT, uTerang; uniform vec3 uSito, uInti, uKuman;
const float PI = 3.14159265;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float gb(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b - a)/k, 0.0, 1.0); return mix(b, a, h) - k*h*(1.0 - h); }
vec2 putar(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x - s*p.y, s*p.x + c*p.y); }
vec3 arahL(){ vec2 l = putar(vec2(-0.45, -0.6), -vRot); return normalize(vec3(l, 0.72)); } // cahaya tetap dari kiri atas
// Turunan dihitung sekali di awal: di dalam percabangan hasilnya tidak terjamin pada GPU HP
float gPx = 0.01, gLod = 0.0;
void siapkan(){ gPx = max(length(dFdx(vQ)), length(dFdy(vQ))); gLod = log2(max(gPx*140.0, 1.0)); }
vec4 tx(vec2 u){ return textureLod(tN, u, gLod); }
float ab(float d){ return clamp(0.5 - d/(gPx*1.3), 0.0, 1.0); }
float aa(float d){ return clamp(0.5 - d/max(fwidth(d), 1e-5), 0.0, 1.0); }
void taruh(inout vec4 b, vec4 a){ b = a + b*(1.0 - a.a); }
vec3 kubah(vec2 p, float k, vec3 n0){ float r = max(length(p), 1e-4); return normalize(vec3(p/r*k, sqrt(max(1.0 - k*k, 0.02)))); }
float bayang(float k){ return smoothstep(1.45, 0.75, k); }
`;

// ---------------------------------------------------------------------------
// Sel tubuh & tumor : 0 epitel 1 pneumosit 2 eritrosit 3 bersilia 4 endotel 5 fibroblas 6 kanker 7 eritrosit hiasan
// vB = jenis, benih, hp, hidup · vC = infeksi, kebal, tanda (mhc hilang / ops), sakit
// ---------------------------------------------------------------------------
const FS_TUBUH = KEPALA + GL_UMUM + `
void main(){
  siapkan();
  int j = int(vB.x + 0.5); float b = vB.y, hp = vB.z; vec2 p = vQ; vec3 L = arahL(); vec4 res = vec4(0.0);
  float a = atan(p.y, p.x), k, len = length(p); vec3 sito = uSito, inti = uInti; vec2 pn = p;
  float inf = vC.x;
  if (j == 0 || j == 3) { float sk = PI/3.0, u = mod(a + b, sk) - sk*0.5; float R = mix(0.95, 0.83/cos(u), 0.72) + 0.02*sin(a*3.0 + b*4.0) + 0.012*sin(uT*0.8 + a*2.0 + b); k = len/R; }
  else if (j == 1) { pn = vec2(p.x, p.y*2.05); k = length(pn)/(0.98 + 0.03*sin(a*4.0 + b)); }
  else if (j == 4) { pn = vec2(p.x*0.98, p.y*2.2 + 0.28*p.x*p.x); k = length(pn)/0.98; }
  else if (j == 5) { float g = 0.31*pow(max(1.0 - p.x*p.x*0.86, 0.0), 1.7) + 0.012; k = abs(p.y + 0.09*sin(p.x*3.0 + b))/g; k = abs(p.x) > 1.06 ? 9.0 : k; pn = vec2(p.x*0.7, p.y*2.4); }
  else if (j == 6) { float R = 0.87 + 0.075*sin(a*3.0 + b*3.0 + uT*0.2) + 0.05*sin(a*5.0 - b*2.0) + 0.03*sin(a*8.0 + b); k = len/R; }
  else { k = len/(0.95 + 0.012*sin(a*3.0 + b + uT)); }
  // bayangan jatuh
  if (j != 7) { vec2 ps = p - putar(vec2(0.1, 0.17), -vRot); float ks = j == 5 ? 9.0 : j == 1 || j == 4 ? length(vec2(ps.x, ps.y*1.9)) : length(ps); res = vec4(0.0, 0.0, 0.02, 0.3*smoothstep(1.16, 0.8, ks)*(j == 2 ? 0.55 : 1.0)); res.rgb *= res.a; }
  if (j == 3) { // silia di sisi rongga
    float sx = p.x - 0.72; float goy = 0.09*sin(uT*7.0 - p.y*6.0 + b)*smoothstep(0.0, 0.6, sx); float gr = abs(fract((p.y + goy)*7.0) - 0.5); float sl = smoothstep(0.3, 0.42, gr)*step(0.0, sx)*smoothstep(0.62, 0.5, sx)*smoothstep(0.78, 0.66, abs(p.y));
    vec3 cs = mix(uSito*1.35 + 0.12, uSito*0.72, uTerang); taruh(res, vec4(cs*sl, sl)*0.85);
  }
  float tutup = aa((k - 1.0));
  if (tutup > 0.001) {
    vec4 nz = tx(p*0.36 + b*0.137); vec3 n = kubah(pn, pow(min(k, 1.0), j == 2 || j == 7 ? 2.0 : 2.6)*0.92, vec3(0.0)); n = normalize(n + vec3((nz.rg - 0.5)*0.35, 0.0));
    float dif = clamp(dot(n, L), 0.0, 1.0), rim = pow(min(k, 1.0), 5.0); vec3 c;
    if (j == 2 || j == 7) { // eritrosit bikonkaf
      float cek = smoothstep(0.12, 0.62, k); vec3 e = j == 7 ? sito : uSito; c = e*mix(1.18, 0.96, cek); float cekL = dot(normalize(p + 1e-4), L.xy); c *= 1.0 + 0.2*cekL*smoothstep(0.75, 0.4, k)*smoothstep(0.05, 0.3, k)*-1.0 + 0.2*cekL*smoothstep(0.55, 0.95, k); c = mix(c, e*0.66, smoothstep(0.84, 1.0, k)*0.75);
      if (inf > 0.001) { // stadium parasit: cincin, trofozoit, skizon
        c = mix(c, c*vec3(0.94, 0.9, 1.02), 0.6); vec3 sp = vec3(0.32, 0.3, 0.72), kr = vec3(0.6, 0.08, 0.38), pg = vec3(0.24, 0.13, 0.08); vec2 q = p - 0.16*vec2(cos(b*9.0), sin(b*9.0));
        float s1 = smoothstep(0.34, 0.24, inf), s3 = smoothstep(0.6, 0.72, inf), s2 = (1.0 - s1)*(1.0 - s3); float lq = length(q);
        float cin = smoothstep(0.07, 0.035, abs(lq - 0.24 - 0.02*sin(atan(q.y, q.x)*2.0 + b))); c = mix(c, sp, cin*s1); c = mix(c, kr, smoothstep(0.1, 0.06, length(q - vec2(0.23, 0.05)))*s1);
        float R2 = 0.36 + 0.06*sin(atan(q.y, q.x)*3.0 + b*3.0 + uT*0.5) + 0.12*inf; float bl = smoothstep(R2, R2 - 0.06, lq); c = mix(c, mix(sp, kr, smoothstep(0.25, 0.1, length(q - 0.1))*0.8), bl*s2*0.92); c = mix(c, pg, smoothstep(0.1, 0.05, length(q + 0.12))*s2);
        for (int i = 0; i < 9; i++) { float u = float(i)*2.4 + b, rr = 0.2 + 0.075*float(i % 5); float d = length(p - rr*1.35*vec2(cos(u), sin(u)*0.95)); c = mix(c, sp*1.15, smoothstep(0.17, 0.12, d)*s3); c = mix(c, kr, smoothstep(0.09, 0.05, d)*s3); }
        c = mix(c, pg, smoothstep(0.13, 0.08, len)*s3); c += vec3(0.24, 0.05, 0.3)*smoothstep(0.8, 1.0, inf)*(0.5 + 0.5*sin(uT*9.0))*rim;
      }
      if (vC.z > 0.5) c = mix(c, vec3(0.2, 0.55, 0.95), smoothstep(0.7, 0.95, sin(a*9.0))*smoothstep(0.8, 0.92, k));
    } else {
      if (j == 6) { sito = mix(vec3(0.76, 0.46, 0.74), vec3(0.62, 0.34, 0.66), h1(b)); inti = vec3(0.22, 0.09, 0.38); }
      c = sito*(0.74 + 0.42*dif) + (nz.g - 0.5)*0.13*sito; c = mix(c, sito*1.22 + 0.04, smoothstep(0.75, 0.2, k)*0.24);
      // inti
      vec2 pi2 = pn - 0.13*vec2(cos(b*5.0), sin(b*5.0)) - (j == 3 ? vec2(-0.26, 0.0) : vec2(0.0)); float ri = j == 6 ? 0.56 + 0.07*sin(atan(pi2.y, pi2.x)*3.0 + b*7.0) + 0.04*sin(atan(pi2.y, pi2.x)*5.0 + b) : j == 5 ? 0.24 : 0.37; float ki = length(pi2*vec2(1.0, j == 5 ? 1.0 : 1.08))/ri;
      float mi = smoothstep(1.04, 0.94, ki); vec3 ni = kubah(pi2, min(ki, 1.0)*0.85, vec3(0.0)); float kr = tx(pi2*0.8 + b*0.31).r; vec3 ci = inti*(0.66 + 0.5*clamp(dot(ni, L), 0.0, 1.0)) + inti*(kr - 0.5)*(j == 6 ? 1.1 : 0.55); ci = mix(ci, inti*0.5, smoothstep(0.17, 0.09, length(pi2 - 0.08*vec2(sin(b), cos(b))))*0.8); ci = mix(ci, inti*0.55, smoothstep(0.84, 0.98, ki)*0.7);
      c *= 1.0 - 0.2*smoothstep(1.3, 1.0, ki); c = mix(c, ci, mi*0.95);
      if (inf > 0.001 && j != 6) { // dibajak virus
        float g = smoothstep(0.0, 0.9, inf); c = mix(c, uKuman*(0.32 + 0.5*dif), g*0.62); vec2 gq = p*4.6 + b; vec2 ig = floor(gq), fg = fract(gq) - 0.5; float hh = h1(ig.x*3.1 + ig.y*17.7 + floor(b)); vec2 of = 0.26*vec2(sin(hh*40.0 + uT*1.4), cos(hh*70.0 + uT*1.1)); float tt = smoothstep(0.2, 0.11, length(fg - of))*step(1.0 - g*0.95, hh)*smoothstep(1.0, 0.8, k); c = mix(c, uKuman*1.25 + 0.1, tt); c += uKuman*0.45*rim*g*(0.6 + 0.4*sin(uT*(3.0 + inf*7.0) + b));
      }
      if (vC.y > 0.01) { float hx = 0.5 + 0.5*sin(a*14.0 + uT*1.5); vec3 kb = vec3(0.35, 0.9, 1.0); c = mix(c, kb, min(vC.y, 1.0)*(0.62*smoothstep(0.78, 0.97, k)*(0.6 + 0.4*hx) + 0.1)); }
      float mem = smoothstep(0.86, 0.985, k); c = mix(c, mix(sito*0.5, inti*0.8, 0.35), mem*0.55); c += (0.1 + 0.12*uTerang)*smoothstep(0.62, 0.86, k)*(1.0 - mem)*clamp(dot(n.xy, L.xy)*1.7, 0.0, 1.0);
      if (j == 6 && vC.z > 0.5) { float ds = smoothstep(-0.15, 0.15, sin(a*11.0 + b)); c = mix(c, vec3(1.0, 0.95, 0.62), smoothstep(0.79, 0.85, k)*smoothstep(0.98, 0.93, k)*ds); }
      if (vC.w > 0.01) c = mix(c, vec3(0.42, 0.28, 0.24)*(0.7 + 0.5*nz.r), vC.w*0.6);
    }
    float al = tutup*(j == 7 ? 0.92 : 0.97); taruh(res, vec4(c*al, al));
  }
  o = res*vB.w;
}`;

// ---------------------------------------------------------------------------
// Kuman : 0 staph 1 pneumo 2 tb 3 ecoli 4 flu 5 dengue 6 merozoit
// vC = ops, fibrin/ade, terkurung, hp
// ---------------------------------------------------------------------------
const FS_KUMAN = KEPALA + GL_UMUM + `
float ruas(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, d = b - a; return length(q - d*clamp(dot(q, d)/dot(d, d), 0.0, 1.0)); }
void main(){
  siapkan();
  int j = int(vB.x + 0.5); float b = vB.y; vec2 p = vQ; vec3 L = arahL(), kc = uKuman; vec4 res = vec4(0.0); float d; vec3 n; float ins = 0.0; vec3 c = kc;
  if (j == 0) { d = length(p) - 0.8; n = kubah(p, min(length(p)/0.8, 1.0), vec3(0.0)); ins = smoothstep(0.05, 0.0, abs(p.x*cos(b) + p.y*sin(b)))*0.3; }
  else if (j == 1) { vec2 q = vec2(abs(p.x) - 0.37, p.y); float r = 0.4 - 0.13*max(q.x, 0.0); d = length(q*vec2(0.92, 1.12)) - r; n = kubah(q, min(length(q)/0.42, 1.0), vec3(0.0)); }
  else if (j == 2) { vec2 q = vec2(p.x, p.y - 0.16*p.x*p.x + 0.06); float r = 0.17 + 0.03*sin(p.x*17.0 + b*9.0); d = ruas(q, vec2(-0.98, 0.0), vec2(0.98, 0.0)) - r; n = kubah(vec2(0.0, q.y), min(abs(q.y)/0.18, 1.0), vec3(0.0)); ins = smoothstep(0.3, 0.9, sin(p.x*17.0 + b*9.0))*0.42; }
  else if (j == 3) { d = ruas(p, vec2(-0.48, 0.0), vec2(0.48, 0.0)) - 0.4; vec2 q = vec2(max(abs(p.x) - 0.48, 0.0)*sign(p.x), p.y); n = kubah(q, min(length(q)/0.4, 1.0), vec3(0.0));
    float fl = 0.0; for (int i = 0; i < 3; i++) { float fi = float(i) - 1.0; float x = -p.x - 0.7; float y = p.y - fi*0.22 - 0.16*sin(x*7.0 - uT*13.0 + fi*2.0 + b)*smoothstep(0.0, 0.5, x); fl = max(fl, smoothstep(0.055, 0.02, abs(y))*step(0.0, x)*smoothstep(1.05, 0.6, x)); } taruh(res, vec4(mix(kc, vec3(1.0), 0.3)*fl, fl)*0.75); }
  else if (j == 4 || j == 5) { float a = atan(p.y, p.x), l = length(p); float du = j == 4 ? smoothstep(0.35, 0.75, cos(a*11.0 + b)) : 0.3 + 0.3*cos(a*9.0 + b); d = l - (j == 4 ? 0.62 : 0.72) - du*(j == 4 ? 0.26*smoothstep(0.55, 0.7, l) : 0.05); n = kubah(p, min(l/0.7, 1.0), vec3(0.0)); float g = tx(p*0.5 + b).b; ins = j == 4 ? smoothstep(0.5, 0.38, l)*0.35 : smoothstep(0.35, 0.55, g)*0.3; }
  else { vec2 q = p; q.x += 0.12; float w = 0.52*(1.0 - 0.42*smoothstep(-0.2, 0.95, q.x)); d = length(vec2(q.x*0.72, q.y*(0.52/w))) - 0.56; n = kubah(q, min(length(q)/0.62, 1.0), vec3(0.0)); ins = smoothstep(0.3, 0.2, length(q + vec2(0.12, 0.0)))*0.9; }
  // kapsul pneumokokus
  if (j == 1) { float dk = length(p*vec2(0.72, 1.0)) - 0.88; float kp = aa(dk); taruh(res, vec4(mix(vec3(1.0, 0.98, 0.96), vec3(0.45, 0.75, 1.0), vC.x)*kp, kp)*(0.42 + 0.24*smoothstep(-0.16, 0.0, dk))); }
  // fibrin staph
  if (j == 0 && vC.y > 0.02) { float l = length(p); vec4 w = tx(p*0.3 + b*0.1); float f = smoothstep(1.4, 0.9, l)*vC.y; float jr = smoothstep(0.45, 0.75, w.b); taruh(res, vec4(vec3(0.98, 0.93, 0.8), 1.0)*f*(0.22 + 0.5*jr)); }
  if (j != 1) { float sh = smoothstep(0.42, -0.1, d + 0.04); res.a = max(res.a, 0.26*sh*(1.0 - res.a)); }
  float m = aa(d);
  if (m > 0.001) { float dif = clamp(dot(n, L), 0.0, 1.0); c = kc*(0.52 + 0.68*dif); c = mix(c, j == 6 ? vec3(0.66, 0.1, 0.4) : kc*0.45, ins); c += 0.55*pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 18.0); c = mix(c, kc*0.35, smoothstep(0.55, 1.0, 1.0 - n.z)*0.75); if (vC.z > 0.01) c = mix(c, vec3(0.62, 0.66, 0.75), 0.5*vC.z); taruh(res, vec4(c*m, m)); }
  if (vC.x > 0.05) { float a = atan(p.y, p.x), l = length(p); float y = smoothstep(0.5, 0.8, cos(a*7.0 + b))*smoothstep(0.14, 0.05, abs(l - 1.12)); taruh(res, vec4(vec3(0.3, 0.72, 1.0), 1.0)*y*vC.x*0.95); }
  if (j == 5 && vC.y > 0.05) { float a = atan(p.y, p.x), l = length(p); float bt = smoothstep(0.82, 0.95, cos(a*4.0 + b))*step(0.72, l)*step(l, 1.22); float cb = smoothstep(0.1, 0.03, abs(abs(sin((a*4.0 + b)*0.5)) - 0.36*smoothstep(1.1, 1.5, l + 0.1)))*step(1.12, l)*step(l, 1.45); taruh(res, vec4(vec3(0.74, 0.76, 0.8), 1.0)*max(bt, cb*0.7)); }
  o = res*vB.w;
}`;

// ---------------------------------------------------------------------------
// Sel imun : 0 makrofag 1 neutrofil 2 nk 3 dendritik 4 b 5 cd4 6 cd8 7 treg 8 monosit
// vC = isi (0..1), infeksi, aktif, lelah · vB = jenis, benih, hp, hidup
// ---------------------------------------------------------------------------
const FS_IMUN = KEPALA + GL_UMUM + `
uniform vec3 uWarna[9]; uniform vec3 uRacun;
void main(){
  siapkan();
  int j = int(vB.x + 0.5); float b = vB.y; vec2 p = vQ; vec3 L = arahL(); float a = atan(p.y, p.x), l = length(p), R; vec4 res = vec4(0.0); vec3 w = uWarna[j];
  float maju = max(cos(a), 0.0);
  if (j == 0) R = 0.8 + 0.09*sin(a*3.0 + b + uT*0.8) + 0.06*sin(a*5.0 - uT*1.1 + b*2.0) + 0.04*sin(a*8.0 + uT*1.5) + 0.12*pow(maju, 3.0);
  else if (j == 1) R = 0.82 + 0.05*sin(a*3.0 + uT*1.8 + b) + 0.045*sin(a*5.0 - uT*1.3 + b) + 0.14*pow(maju, 4.0) - 0.05*pow(max(-cos(a), 0.0), 2.0);
  else if (j == 3) { float u = a*3.0 + b + 0.25*sin(uT*0.7 + b); float g = pow(abs(cos(u)), 5.0)*(0.75 + 0.25*sin(a + b*3.0)), g2 = pow(abs(cos(a*5.5 - b + 0.2*sin(uT))), 8.0); R = 0.44 + 0.5*g + 0.13*g2*(1.0 - g) + 0.015*sin(a*17.0); }
  else if (j == 8) R = 0.86 + 0.04*sin(a*3.0 + b + uT*0.7) + 0.03*sin(a*5.0 + b);
  else R = 0.88 + 0.012*sin(a*19.0 + b + uT*2.0) + 0.02*sin(a*3.0 + uT + b) + 0.05*pow(maju, 3.0);
  float k = l/R, tutup = aa(k - 1.0);
  vec2 ps = p - putar(vec2(0.1, 0.17), -vRot); res = vec4(0.0, 0.0, 0.03, 0.34*smoothstep(1.08, 0.66, length(ps)/(j == 3 ? 0.78 : 1.0))); res.rgb *= res.a;
  // lingkaran cahaya tipis supaya kawan gampang dibedakan dari jaringan
  float hl = smoothstep(1.3, 1.0, k)*step(1.0, k); taruh(res, vec4(mix(w, vec3(1.0), 0.45), 1.0)*hl*0.34);
  if (vC.z > 0.01) { float gl = smoothstep(1.42, 1.0, k)*(0.7 + 0.3*sin(uT*4.0)); taruh(res, vec4(vec3(1.0, 0.84, 0.35), 1.0)*gl*0.5*vC.z); }
  if (tutup > 0.001) {
    vec4 nz = tx(p*0.4 + b*0.173 + 0.01*uT); vec3 n = kubah(p, pow(min(k, 1.0), 1.7)*0.95, vec3(0.0)); n = normalize(n + vec3((nz.rg - 0.5)*0.3, 0.0)); float dif = clamp(dot(n, L), 0.0, 1.0);
    vec3 c = mix(w*1.0 + 0.1, w*0.62, smoothstep(0.2, 1.0, k))*(0.66 + 0.55*dif) + (nz.g - 0.5)*0.1; vec3 it = mix(w*0.36, vec3(0.1, 0.07, 0.3), 0.5);
    // butiran
    if (j == 1 || j == 2) { vec4 g = tx(p*(j == 1 ? 1.9 : 1.05) + b*0.3); c = mix(c, j == 1 ? vec3(0.86, 0.74, 1.0) : vec3(0.75, 0.92, 1.0), smoothstep(0.24, 0.12, g.b)*0.75*smoothstep(0.95, 0.75, k)); }
    if (j == 0 || j == 8) { vec4 g = tx(p*0.75 + b*0.21); c = mix(c, w*1.3 + 0.16, smoothstep(0.2, 0.09, g.b)*0.5); }
    // inti sesuai histologi
    float di; vec2 q = p + 0.05*n.xy;
    if (j == 0) { vec2 c0 = q - vec2(-0.16, 0.05); di = max(length(c0) - 0.36, -(length(c0 - vec2(0.27, 0.12)) - 0.24)); }
    else if (j == 8) { vec2 c0 = q - vec2(-0.08, 0.0); di = max(length(c0) - 0.5, -(length(c0 - vec2(0.42, 0.05)) - 0.3)); }
    else if (j == 1) { float x = 1e3; vec2 s = vec2(-0.36, 0.2), m0 = vec2(-0.12, -0.24), m1 = vec2(0.22, -0.14), e = vec2(0.28, 0.24); x = length(q - s) - 0.2; x = gb(x, length(q - m0) - 0.19, 0.1); x = gb(x, length(q - m1) - 0.18, 0.12); x = gb(x, length(q - e) - 0.19, 0.12); di = x; }
    else if (j == 3) di = length((q - vec2(-0.03, 0.02))*vec2(1.0, 1.25)) - 0.27;
    else if (j == 4) di = length(q - vec2(-0.27, 0.12)) - 0.42;
    else di = length((q - vec2(-0.05, 0.03))*vec2(1.0, 1.05)) - 0.63;
    float mi = ab(di), krom = tx(q*0.85 + b*0.4).r; if (j == 4) { vec2 z = q - vec2(-0.27, 0.12); krom = 0.35 + 0.4*smoothstep(-0.3, 0.6, cos(atan(z.y, z.x)*7.0))*smoothstep(0.1, 0.3, length(z)); c = mix(c, w*1.35 + 0.2, smoothstep(0.3, 0.1, length(q - vec2(0.24, -0.06)))*0.55); }
    float tb = clamp(1.0 + di/0.3, 0.0, 1.0); vec3 ci = it*(1.15 - 0.45*tb) + it*(krom - 0.45)*0.95 + it*0.7*clamp(dot(normalize(vec3(n.xy*1.5, 0.7)), L), 0.0, 1.0); c *= 1.0 - 0.22*smoothstep(0.12, 0.0, di)*(1.0 - mi); c = mix(c, ci, mi*0.93);
    // kuman yang sudah ditelan
    float isi = floor(vC.x*4.0 + 0.5); for (int i = 0; i < 4; i++) if (float(i) < isi) { float u = float(i)*1.7 + b + uT*0.35; vec2 z = vec2(0.24, 0.02) + 0.3*vec2(cos(u), sin(u)*0.9); float dz = length(p - z); c = mix(c, vec3(1.0, 0.97, 0.9), smoothstep(0.19, 0.155, dz)*0.7); c = mix(c, uKuman, smoothstep(0.125, 0.09, dz)); }
    if (vC.y > 0.01) { // terinfeksi
      float g = vC.y; vec2 gq = p*3.6 + b; vec2 ig = floor(gq), fg = fract(gq) - 0.5; float hh = h1(ig.x*3.1 + ig.y*17.7 + floor(b)); c = mix(c, uRacun*(0.5 + 0.5*dif), 0.5*smoothstep(0.0, 0.4, g)); c = mix(c, uRacun*1.2 + 0.12, smoothstep(0.26, 0.16, length(fg - 0.2*vec2(sin(hh*50.0 + uT), cos(hh*30.0 + uT))))*step(0.75 - g*0.55, hh)*smoothstep(1.0, 0.85, k)); c += uRacun*0.5*pow(min(k, 1.0), 6.0)*(0.6 + 0.4*sin(uT*(4.0 + 8.0*g)));
    }
    float mem = smoothstep(0.84, 0.98, k); c += 0.5*(1.0 - mem)*pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 22.0); c = mix(c, mix(w, vec3(1.0), 0.5), smoothstep(0.7, 0.9, k)*(1.0 - mem)*0.35); c = mix(c, mix(w*0.24, vec3(0.03, 0.05, 0.16), 0.5), mem*0.85);
    if (vC.w > 0.01) c = mix(c, vec3(dot(c, vec3(0.33)))*0.8 + 0.1, vC.w*0.75);
    if (vB.z < 0.99) c = mix(c, vec3(0.5, 0.2, 0.2), (1.0 - vB.z)*0.4);
    taruh(res, vec4(c*tutup, tutup));
  }
  o = res*vB.w;
}`;

// ---------------------------------------------------------------------------
// Efek : 0 cincin 1 pendar 2 antibodi 3 NET 4 serpihan 5 percik 6 interferon 7 komplemen 8 granuloma 9 pilih 10 bilah hp 11 muara limfe 12 sasaran
// vB = jenis, benih, maju (0..1), alfa · vC = warna rgb, tambahan
// ---------------------------------------------------------------------------
const FS_EFEK = KEPALA + GL_UMUM + `
void main(){
  siapkan();
  int j = int(vB.x + 0.5); float b = vB.y, t = vB.z, al = vB.w; vec2 p = vQ; float l = length(p), a = atan(p.y, p.x); vec3 c = vC.rgb; float m = 0.0, tambah = 0.0;
  if (j == 0) { float r = 0.1 + 0.88*t, e = 0.02 + 0.05*(1.0 - t); m = smoothstep(e, 0.0, abs(l - r))*(1.0 - t) + smoothstep(r, r*0.3, l)*0.1*(1.0 - t)*step(l, r); }
  else if (j == 1) { m = pow(max(1.0 - l, 0.0), 2.0)*(1.0 - t); tambah = 0.7*(1.0 - uTerang); }
  else if (j == 2) { vec2 q = vec2(p.x, abs(p.y)); float bt = smoothstep(0.17, 0.09, q.y)*step(-0.95, p.x)*step(p.x, 0.12); vec2 z = q - vec2(0.05, 0.0); float ln = smoothstep(0.17, 0.09, abs(z.y*0.76 - z.x*0.65))*step(-0.05, z.x)*step(length(z), 0.95); m = max(bt, ln); c = mix(c, vec3(1.0), step(0.55, length(z))*ln*0.5); }
  else if (j == 3) { vec4 n = tx(p*0.42 + b*0.07), n2 = tx(p.yx*0.8 + b*0.11); float s = pow(1.0 - abs(2.0*n.r - 1.0), 9.0) + pow(1.0 - abs(2.0*n2.g - 1.0), 9.0)*0.8 + smoothstep(0.6, 0.8, n.b)*0.5; m = clamp(s, 0.0, 1.0)*smoothstep(1.0, 0.55, l)*0.85 + smoothstep(1.0, 0.2, l)*0.12; }
  else if (j == 4) { float R = 0.0; vec4 n = tx(p*0.25 + b*0.2); for (int i = 0; i < 5; i++) { float u = float(i)*1.256 + b, rr = 0.42*h1(b + float(i)); vec2 z = rr*1.3*vec2(cos(u), sin(u)); float rd = 0.2 + 0.18*h1(b*2.0 + float(i)); float d = length(p - z)/rd; float mm = ab((d - 1.0)*rd); vec3 cc = c*(0.75 + 0.5*clamp(dot(normalize(vec3((p - z)/rd, 0.6)), arahL()), 0.0, 1.0)) + (n.r - 0.5)*0.2; R = max(R, mm); if (mm > 0.0) c = mix(c, mix(cc, cc*0.5, smoothstep(0.8, 1.0, d)), mm); } m = R*0.92; }
  else if (j == 5) { m = smoothstep(1.0, 0.35, l)*(1.0 - t*t); tambah = 0.4*(1.0 - uTerang); }
  else if (j == 6) { float n = tx(p*0.7 + vec2(uT*0.03, -uT*0.02)).r; m = smoothstep(1.0, 0.94, l)*(0.1 + 0.2*smoothstep(0.45, 0.75, n) + 0.55*smoothstep(0.93, 0.985, l)*(0.6 + 0.4*sin(a*30.0 + uT*2.0))); }
  else if (j == 7) { float r = min(1.0, (1.0 - t)*4.0); vec2 q = p*7.0; vec2 ig = floor(q + 0.5); float d = length(q - ig - 0.2*sin(ig.yx*3.0 + b)); float lub = smoothstep(0.34, 0.3, d)*smoothstep(0.16, 0.2, d); m = smoothstep(r, r - 0.05, l)*(0.12 + 0.75*lub) + smoothstep(0.03, 0.0, abs(l - r))*0.8; m *= smoothstep(0.0, 0.35, t); }
  else if (j == 8) { float d = abs(l - 0.93), sel = 0.5 + 0.5*cos(a*26.0 + b); float s2 = 0.5 + 0.5*cos(a*20.0 - b); m = smoothstep(0.075, 0.05, d)*(0.55 + 0.45*sel) + smoothstep(0.06, 0.04, abs(l - 0.8))*(0.3 + 0.4*s2) + smoothstep(0.9, 0.2, l)*0.14; c = mix(c, vec3(0.2, 0.25, 0.5), smoothstep(0.02, 0.0, abs(l - 0.93))*sel*0.6); m *= smoothstep(0.0, 0.1, t); }
  else if (j == 9) { m = smoothstep(0.07, 0.03, abs(l - 0.92))*smoothstep(-0.25, 0.1, sin(a*7.0 + uT*2.5)); }
  else if (j == 10) { float u = (a + PI*0.5); u = mod(u + 2.0*PI, 2.0*PI)/(2.0*PI); m = smoothstep(0.09, 0.05, abs(l - 0.9)); vec3 pn = vec3(0.05, 0.05, 0.12); c = u < t ? c : pn; m *= u < t ? 1.0 : 0.45; }
  else if (j == 11) { float k = l/(0.8 + 0.06*sin(a*5.0 + b)); m = aa(k - 1.0); float pt = 0.5 + 0.5*sin(l*16.0 + uT*3.0); c = mix(c*0.35, c, pt*0.6*step(k, 0.8)); c = mix(c, vC.rgb*1.2, smoothstep(0.72, 0.86, k)); m = max(m*0.92, smoothstep(1.3, 1.0, k)*0.3); }
  else if (j == 12) { float r = 0.55 + 0.35*(1.0 - t); m = smoothstep(0.06, 0.02, abs(l - r)) + smoothstep(0.05, 0.02, min(abs(p.x), abs(p.y)))*step(r - 0.2, l)*step(l, r + 0.2); m *= 1.0 - t*t; }
  m = clamp(m*al, 0.0, 1.0); o = vec4(c*m, m*(1.0 - tambah));
}`;

// ---------------------------------------------------------------------------
const IDX_IMUN = { makrofag: 0, neutrofil: 1, nk: 2, dendritik: 3, b: 4, cd4: 5, cd8: 6, treg: 7, monosit: 8 };
const IDX_KUMAN = { staph: 0, pneumo: 1, tb: 2, ecoli: 3, flu: 4, dengue: 5, merozoit: 6 };

function buatTeksturNoise() { // 256² bisa diulang: R,G = noise berlapis, B = jarak Worley, A = butiran
  const N = 256, o = new Uint8Array(N * N * 4), ac = pengacak(99);
  const lap = (sel, benih) => { const g = new Float32Array(sel * sel), a = pengacak(benih); for (let i = 0; i < g.length; i++) g[i] = a(); return (x, y) => { const fx = x * sel / N, fy = y * sel / N, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), q = (a2, b2) => g[(b2 % sel) * sel + (a2 % sel)]; return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; }; };
  const A = [4, 8, 16, 32, 64].map((s, i) => lap(s, 11 + i)), B2 = [4, 8, 16, 32, 64].map((s, i) => lap(s, 71 + i)), bb = [0.4, 0.27, 0.17, 0.1, 0.06];
  const M = 9, tt = []; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) tt.push([(i + 0.15 + ac() * 0.7) * N / M, (j + 0.15 + ac() * 0.7) * N / M]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let r = 0, g = 0; for (let k = 0; k < 5; k++) { r += A[k](x, y) * bb[k]; g += B2[k](x, y) * bb[k]; }
    let d = 1e9; const ci = Math.floor(x * M / N), cj = Math.floor(y * M / N);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const q = tt[((cj + dj + M) % M) * M + ((ci + di + M) % M)]; let dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); d = Math.min(d, dx * dx + dy * dy); }
    const i = (y * N + x) * 4; o[i] = jp((r - 0.5) * 1.5 + 0.5, 0, 1) * 255; o[i + 1] = jp((g - 0.5) * 1.5 + 0.5, 0, 1) * 255; o[i + 2] = Math.min(255, Math.sqrt(d) / 22 * 255); o[i + 3] = ac() * 255;
  }
  return o;
}

function buatPenggambar(kanvas) {
  const gl = kanvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL2 tidak tersedia');
  const program = (vs, fs) => {
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Program: ' + gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return { p, u };
  };
  const P = { latar: program(VS_LATAR, FS_LATAR), tubuh: program(VS_SEL, FS_TUBUH), kuman: program(VS_SEL, FS_KUMAN), imun: program(VS_SEL, FS_IMUN), efek: program(VS_SEL, FS_EFEK) };
  const LUAS = { tubuh: 1.34, kuman: 1.75, imun: 1.5, efek: 1 };
  const kosong = gl.createVertexArray(), vao = gl.createVertexArray(), quad = gl.createBuffer(), inst = gl.createBuffer(); let kap = 1400, data = new Float32Array(kap * 12);
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(1 + i, 1); } gl.bindVertexArray(null);
  const teks = (w, h, d, ulang, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); const b = ulang ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, b); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, b); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };
  const tN = teks(256, 256, buatTeksturNoise(), true, true), tMedan = teks(GX, GY, new Uint8Array(GX * GY * 4)), dMedan = new Uint8Array(GX * GY * 4);
  const PW = 375, PH = 190; let tPeta = teks(PW, PH, new Uint8Array(PW * PH * 4)), hias = [];
  const R = { gl, w: 0, h: 0 };
  let n = 0; const mulai = () => { n = 0; };
  function dorong(x, y, r, rot, a, b, c, d, e, f, g, h) { if (n >= kap) { kap *= 2; const q = new Float32Array(kap * 12); q.set(data); data = q; gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); } data.set([x, y, r, rot, a, b, c, d, e, f, g, h], n * 12); n++; }
  let K = [0, 0, 1, 1], waktu = 0, L = null, siapSel = null;
  function curah(nama) { if (!n) return; const p = P[nama]; gl.useProgram(p.p); gl.uniform4fv(p.u.uKam, K); gl.uniform1f(p.u.uLuas, LUAS[nama]); gl.uniform1f(p.u.uT, waktu); gl.uniform1f(p.u.uTerang, L.gaya.terang); gl.uniform1i(p.u.tN, 1); if (p.u.uSito) gl.uniform3fv(p.u.uSito, h3(L.gaya.sito)); if (p.u.uInti) gl.uniform3fv(p.u.uInti, h3(L.gaya.inti)); if (p.u.uKuman) gl.uniform3fv(p.u.uKuman, h3(L.gaya.kuman)); if (nama === 'imun') { gl.uniform3fv(p.u.uWarna, siapSel); gl.uniform3fv(p.u.uRacun, h3(L.gaya.kuman)); }
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); n = 0; }
  siapSel = new Float32Array(27); for (const k in IDX_IMUN) siapSel.set(k === 'monosit' ? MONOSIT.warna : SEL[k].warna, IDX_IMUN[k] * 3);

  R.muatLevel = G => {
    const d = new Uint8Array(PW * PH * 4), B = G.B;
    // jarak ke pembuluh dihitung per kotak kecil dulu supaya cepat
    const titik = []; for (const v of B.pembuluh) if (!v.tepi) for (const q of v.p) titik.push([q[0], q[1], v.r]);
    const KB = 12; for (let by = 0; by < PH; by += KB) for (let bx = 0; bx < PW; bx += KB) {
      const cx = (bx + KB / 2) * W / PW, cy = (by + KB / 2) * H / PH; let m = 1e9; const dd = titik.map(q => { const e = Math.hypot(q[0] - cx, q[1] - cy) - q[2]; if (e < m) m = e; return e; }); const dk = titik.filter((_, i) => dd[i] < m + 70);
      for (let y = by; y < Math.min(PH, by + KB); y++) for (let x = bx; x < Math.min(PW, bx + KB); x++) { const wx = (x + 0.5) * W / PW, wy = (y + 0.5) * H / PH, i = (y * PW + x) * 4; let e = 191; for (const q of dk) { const f = Math.hypot(q[0] - wx, q[1] - wy) - q[2]; if (f < e) e = f; } d[i] = jp(e + 64, 0, 255); d[i + 1] = jp(B.rongga(wx, wy) + 128, 0, 255);
        let o = 0; if (B.organ) for (const g of B.organ) o = Math.max(o, jp((g[2] + 16 - Math.hypot(g[0] - wx, g[1] - wy)) / 16, 0, 1)); if (G.L.darah) o = jp((Math.min(wx - 1322, 1446 - wx) + 8) / 16, 0, 1); d[i + 3] = o * 255; }
    }
    gl.deleteTexture(tPeta); tPeta = teks(PW, PH, d); hias = []; const ac = pengacak(5);
    if (!G.L.darah) B.pembuluh.forEach(v => { const len = v.p.length; for (let s = 0; s < len; s += 1.7) hias.push({ v, s, off: (ac() - 0.5) * 1.25 * Math.max(0, v.r - 9), v0: 2.6 + ac() * 1.4, b: ac() * 50, r: 8.2 + ac() * 1.8 }); });
    R.level = G.L.id;
  };
  R.ukuran = (w, h) => { w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (kanvas.width !== w || kanvas.height !== h) { kanvas.width = w; kanvas.height = h; } R.w = w; R.h = h; };

  // kam = {x, y, z} ; z = piksel kanvas per satuan dunia
  R.gambar = (G, kam, al, efek, o = {}) => {
    const w = o.w || R.w, h = o.h || R.h, g = G.L.gaya; L = G.L; waktu = o.t === undefined ? G.waktu : o.t; K = [kam.x, kam.y, 2 * kam.z / w, 2 * kam.z / h];
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.fbo || null); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND);
    // medan
    for (let i = 0, y = 0; y < GY; y++) for (let x = 0; x < GX; x++, i++) { dMedan[i * 4] = Math.min(255, Math.max(0, G.S[i] - 0.12) * 62); }
    if (G.L.id === 'pneumonia') for (let i = 0, y = 0; y < GY; y++) for (let x = 0; x < GX; x++, i++) { let b = 1e9, c = 0; for (const a of G.B.alveoli) { const e = Math.hypot((x + 0.5) * LX - a.x, (y + 0.5) * LY - a.y) - a.r; if (e < b) { b = e; c = a.cair; } } dMedan[i * 4 + 2] = c * 255; }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tMedan); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GX, GY, gl.RGBA, gl.UNSIGNED_BYTE, dMedan);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tPeta); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tN);
    const p = P.latar; gl.useProgram(p.p); gl.uniform4fv(p.u.uKam, K); gl.uniform1i(p.u.tPeta, 0); gl.uniform1i(p.u.tN, 1); gl.uniform1i(p.u.tMedan, 2);
    for (const [a, b] of [['uDasar', 'dasar'], ['uDalam', 'dalam'], ['uSerat', 'serat'], ['uRongga', 'rongga'], ['uDinding', 'dinding'], ['uDarah', 'darah']]) gl.uniform3fv(p.u[a], h3(g[b]));
    gl.uniform1f(p.u.uT, waktu); gl.uniform1f(p.u.uTerang, g.terang); gl.uniform1f(p.u.uRadang, G.I / 100); gl.uniform1f(p.u.uModeDarah, G.L.darah ? 1 : 0); gl.uniform1f(p.u.uAir, G.L.id === 'pneumonia' ? 1 : 0);
    gl.bindVertexArray(kosong); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const hw = w / kam.z / 2 + 60, hh = h / kam.z / 2 + 60, tampak = (x, y, r) => Math.abs(x - kam.x) < hw + r && Math.abs(y - kam.y) < hh + r;
    // eritrosit di dalam pembuluh
    mulai(); const cepat = 1 + G.I / 70, sitoAsli = g.sito; if (hias.length) { for (const e of hias) { const N2 = e.v.p.length - 1, s = (e.s + waktu * e.v0 * cepat * 0.7) % N2, i = Math.floor(s), f = s - i, a = e.v.p[i], b = e.v.p[i + 1]; const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; if (!tampak(x, y, 20)) continue; const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, of = e.off + Math.sin(waktu + e.b) * 1.5; dorong(x - dy / m * of, y + dx / m * of, e.r, e.b + waktu * 0.6, 7, e.b, 1, Math.min(1, Math.min(s, N2 - s) * 0.5) * (g.terang ? 0.95 : 0.8), 0, 0, 0, 0); } g.sito = g.darah; curah('tubuh'); g.sito = sitoAsli; }
    // muara limfe dan zona
    mulai(); if (G.L.sel.includes('dendritik') && !o.polos) dorong(G.B.limfa[0], G.B.limfa[1], 34, 0, 11, 3, 0, 1, 0.42, 0.78, 0.5, 0);
    for (const z of G.zona) { const f = z.t / z.lama; if (z.j === 'interferon') dorong(z.x, z.y, z.r, 0, 6, 1, f, Math.min(1, z.t, (z.lama - z.t) * 3), 0.35, 0.85, 1, 0); else if (z.j === 'granuloma') dorong(z.x, z.y, z.r, 0, 8, 2, f, Math.min(1, (z.lama - z.t) * 2), 0.97, 0.88, 0.6, 0); }
    curah('efek');
    // sel tubuh
    mulai(); for (const s of G.sel) { if (s.status === 2) continue; const x = s.px + (s.x - s.px) * al, y = s.py + (s.y - s.py) * al; if (!tampak(x, y, 40)) continue; const ta = s.status === 3 ? 0.35 + 0.65 * s.t : 1; let inf = 0; if (s.inf) inf = G.L.siklus ? jp(s.inf.t / G.L.siklus, 0.02, 1) : jp(s.inf.t / 15, 0.03, 1); dorong(x, y, s.r * ta * (s.inf && !G.L.siklus ? 1 + 0.1 * inf + 0.02 * Math.sin(waktu * 6 + s.benih) : 1), s.rot, s.jenis, s.benih, 1, ta, inf, s.kebal > 0 ? Math.min(1, s.kebal * 4) : 0, s.ops ? 1 : 0, s.jenis === 2 ? 0 : jp(1 - s.hp / 60, 0, 1) * (s.inf ? 0.4 : 1)); }
    curah('tubuh');
    for (const k of G.kuman) if (k.D.tumor && !k.mati && tampak(k.x, k.y, 40)) { const h2 = k.hidup, x = k.px + (k.x - k.px) * (h2 < 1 && !k.lepas ? h2 : al), y = k.py + (k.y - k.py) * (h2 < 1 && !k.lepas ? h2 : al); dorong(x, y, k.r * (0.55 + 0.45 * h2) * (k.lepas ? 0.8 : 1), k.rot, 6, k.benih, 1, 1, 0, 0, k.mhc || k.ifn > 0 ? 0 : 1, jp(1 - k.hp / k.D.hp, 0, 1)); }
    curah('tubuh');
    // sisa sel dan NET
    mulai(); const cs = g.terang ? [0.52, 0.3, 0.36] : [0.62, 0.5, 0.56]; for (const s of G.sisa) if (tampak(s.x, s.y, 20)) dorong(s.x, s.y, s.r * 1.25, s.benih, 4, s.benih, 0, Math.min(1, s.t * 2, (45 - s.t) * 0.4), cs[0], cs[1], cs[2], 0);
    for (const z of G.zona) if (z.j === 'net') dorong(z.x, z.y, z.r * 1.1, 0, 3, z.benih, 0, Math.min(1, z.t, (z.lama - z.t) * 3), g.terang ? 0.42 : 0.72, g.terang ? 0.45 : 0.76, 0.98, 0);
    curah('efek');
    // kuman
    mulai(); for (const k of G.kuman) if (!k.D.tumor && !k.mati) { const x = k.px + (k.x - k.px) * al, y = k.py + (k.y - k.py) * al; if (tampak(x, y, 16)) dorong(x, y, k.r * (0.5 + 0.5 * k.hidup) * 1.12, k.rot, IDX_KUMAN[k.j], k.benih, 1, Math.min(1, k.umur), k.ops, k.j === 'dengue' ? (k.ade ? 1 : 0) : k.fibrin || 0, Math.min(1, (k.kurung > 0 ? 1 : 0) + (k.macet > 0 ? 0.6 : 0)), 1); } curah('kuman');
    // sel imun
    mulai(); for (const u of G.imun) { if (u.mati) continue; const x = u.px + (u.x - u.px) * al, y = u.py + (u.y - u.py) * al; if (!tampak(x, y, 50)) continue; const l2 = u.lahir, mk = u.jenis === 'neutrofil' ? Math.min(1, u.umur / 4) : 1; let inf = 0; if (u.inf) inf = u.inf.j === 'tb' ? 0.3 + 0.7 * u.inf.t / 34 : 0.15 + 0.85 * u.inf.t / 22; dorong(x, y, u.r * (0.45 + 0.55 * l2) * 1.12, u.sudut, IDX_IMUN[u.jenis], u.benih, jp(u.hp / u.maks, 0, 1), Math.min(1, l2 * 2) * (0.35 + 0.65 * mk), u.jenis === 'dendritik' ? (u.bawa ? 0.5 : 0) : u.isi.length / 4, inf, u.aktif > 0 ? Math.min(1, u.aktif * 2) : u.kuat > 0 ? 0.45 : 0, u.lelah); } curah('imun');
    // penanda di atas sel
    mulai(); if (!o.polos) for (const u of G.imun) { if (u.mati || u.jenis === 'monosit') continue; const f = u.hp / u.maks; if (f < 0.75) { const x = u.px + (u.x - u.px) * al, y = u.py + (u.y - u.py) * al; dorong(x, y, u.r * 1.32, 0, 10, 0, f, 0.95, f > 0.4 ? 0.98 : 1, f > 0.4 ? 0.8 : 0.32, 0.25, 0); } if (o.pilih && o.pilih.has(u.id)) dorong(u.px + (u.x - u.px) * al, u.py + (u.y - u.py) * al, u.r * 1.5, 0, 9, 0, 0, 1, 1, 0.95, 0.6, 0); }
    for (const a of G.ab) dorong(a.px + (a.x - a.px) * al, a.py + (a.y - a.py) * al, 8.5, a.rot, 2, 0, 0, 1, g.terang ? 0.12 : 0.45, g.terang ? 0.42 : 0.82, 0.98, 0);
    for (const z of G.zona) if (z.j === 'komplemen') dorong(z.x, z.y, z.r, 0, 7, z.x, z.t / z.lama, 0.85, g.terang ? 0.2 : 0.55, g.terang ? 0.42 : 0.85, 1, 0);
    for (const e of efek || []) dorong(e.x, e.y, e.r * (e.tumbuh ? 1 + e.tumbuh * e.t / e.lama : 1), e.rot || 0, e.j, e.b || 0, e.t / e.lama, e.a === undefined ? 1 : e.a, e.c[0], e.c[1], e.c[2], 0);
    curah('efek');
  };

  // potret ke gambar 2D (kartu, ensiklopedia, sampul preparat)
  R.potret = (w, h, gambarFn) => {
    const t = teks(w, h, null), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tN); gambarFn(f); const d = new Uint8Array(w * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(t);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h); for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const s = ((h - 1 - y) * w + i) * 4, e = (y * w + i) * 4, a = d[s + 3]; if (a) { const k = 255 / a; im.data[e] = Math.min(255, d[s] * k); im.data[e + 1] = Math.min(255, d[s + 1] * k); im.data[e + 2] = Math.min(255, d[s + 2] * k); im.data[e + 3] = a; } } x.putImageData(im, 0, 0); return c;
  };
  R.potretSel = (kelas, jenis, px = 144, lv = 0) => R.potret(px, px, () => {
    L = LEVEL[lv]; waktu = 3.2; const z = px / 2; K = [0, 0, 1 / 1, 1 / 1]; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); mulai();
    if (kelas === 'imun') { dorong(-0.02, -0.03, jenis === 'dendritik' ? 0.9 : 0.82, -0.6, IDX_IMUN[jenis], 2.2, 1, 1, 0, 0, 0, 0); curah('imun'); }
    else if (jenis === 'kanker') { dorong(0, -0.03, 0.86, 0, 6, 4.1, 1, 1, 0, 0, 0, 0); curah('tubuh'); }
    else { dorong(jenis === 'ecoli' ? 0.12 : 0, 0, jenis === 'tb' || jenis === 'ecoli' ? 0.74 : 0.8, -0.5, IDX_KUMAN[jenis], 1.3, 1, 1, 0, jenis === 'dengue' ? 1 : 0, 0, 1); curah('kuman'); }
  });
  return R;
}
