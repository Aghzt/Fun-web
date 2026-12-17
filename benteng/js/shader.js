'use strict';
// Shader Benteng Arkana.
// Alur: bayangan -> G-buffer (warna, normal, kedalaman) -> pencahayaan per gaya -> sentuhan akhir per gaya.
// Satu adegan digambar sekali, lalu "dilukis" dengan 4 gaya: realis, cat air, neon, piksel.
//
// Kode bahan di titik (aMat):
//  0 biasa · 1 bercahaya (uv.x = kekuatan) · 3 daun bergoyang (uv.y = bobot) · 4 bendera (uv.x = jarak dari tiang)
//  6 tali (tanpa bayangan) · 7 energi heksagon (uv = koordinat pola) · 8 jendela (menyala di malam, uv.x = kekuatan)
//  9 kaki melangkah (uv.x = fase, uv.y = bobot) · 10 kaca/logam · 11 api · 12 sayap mengepak (uv.x = bobot)
//  13 jubah melambai (uv.y = bobot) · 14 api hitam
// Kode G-buffer (G0.a*255): 0 biasa · 1 bercahaya · 2 air · 3 daun · 4 jendela · 5 kaca/logam

const GL_NOISE = `
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), u.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a*vn(p); p = p*2.03 + 17.1; a *= 0.5; } return s/0.97; }
float fbm3(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++){ s += a*vn(p); p = p*2.03 + 17.1; a *= 0.5; } return s/0.875; }
`;

const GL_ANIM = `
uniform float uT, uGerak, uFase;
vec3 animLokal(vec3 p, vec2 uv, int m){
  if (m == 9) { float s = sin(uT*7.5 + uv.x + uFase)*uGerak; p.z += s*0.4*uv.y; p.y += max(0.0, s)*0.07*uv.y; }
  else if (m == 4) { float w = uv.x; p.z += sin(uT*6.0 - w*3.5 + uFase)*0.2*w; p.y += sin(uT*4.5 - w*2.6)*0.04*w; }
  else if (m == 13) { float w = uv.y; p.z -= (0.55 + 0.45*sin(uT*2.4 + uv.x*1.3 + uFase))*0.16*w; p.x += sin(uT*1.9 + w*2.5 + uFase)*0.05*w; }
  else if (m == 12) { float w = uv.x; p.y += sin(uT*4.2 + uFase)*0.9*w*w; }
  else if (m == 11 || m == 14) { float w = uv.y; p.x += sin(uT*12.0 + p.y*7.0 + uv.x)*0.05*w; p.z += cos(uT*10.0 + p.y*6.0 + uv.x)*0.05*w; p.y += sin(uT*8.0 + uv.x)*0.06*w; }
  return p;
}
vec3 animDunia(vec3 w, vec2 uv, int m){
  if (m == 3) { float g = uv.y; w.x += sin(uT*1.7 + w.x*0.11 + w.z*0.07)*0.2*g; w.z += cos(uT*1.3 + w.z*0.09)*0.15*g; }
  return w;
}
`;

const GL_BAYANG = `
uniform highp sampler2DShadow uShadow;
uniform float uPakaiBayang;
float bayangan(vec4 lp4, float ndl, float biasTambah){
  if (uPakaiBayang < 0.5) return 1.0;
  vec3 lp = lp4.xyz/lp4.w*0.5 + 0.5;
  if (lp.x < 0.0 || lp.x > 1.0 || lp.y < 0.0 || lp.y > 1.0 || lp.z > 1.0) return 1.0;
  float bias = 0.0006 + 0.0015*(1.0 - clamp(ndl, 0.0, 1.0)) + biasTambah;
  vec2 t = 1.0/vec2(textureSize(uShadow, 0));
  float s = 0.0;
  s += texture(uShadow, vec3(lp.xy + vec2(-0.7,-0.7)*t*1.5, lp.z - bias));
  s += texture(uShadow, vec3(lp.xy + vec2( 0.7,-0.7)*t*1.5, lp.z - bias));
  s += texture(uShadow, vec3(lp.xy + vec2(-0.7, 0.7)*t*1.5, lp.z - bias));
  s += texture(uShadow, vec3(lp.xy + vec2( 0.7, 0.7)*t*1.5, lp.z - bias));
  float tepi = smoothstep(0.0, 0.05, min(min(lp.x, 1.0-lp.x), min(lp.y, 1.0-lp.y)));
  return mix(1.0, s*0.25, tepi);
}
`;

// ---------------------------------------------------------------------------
// G-buffer: semua benda padat
// ---------------------------------------------------------------------------
const VS_GEO = `#version 300 es
precision highp float;
precision highp sampler2D;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aCol;
layout(location=3) in vec2 aUV; layout(location=4) in float aMat;
uniform mat4 uVP, uM;
${GL_ANIM}
out vec3 vW; out vec3 vN; out vec3 vC; out vec2 vUV; flat out int vMat;
void main(){
  int m = int(aMat + 0.5);
  vec3 p = animLokal(aPos, aUV, m);
  vec4 w = uM*vec4(p, 1.0);
  w.xyz = animDunia(w.xyz, aUV, m);
  vW = w.xyz; vN = mat3(uM)*aNor; vC = aCol; vUV = aUV; vMat = m;
  gl_Position = uVP*w;
}`;

const FS_GEO = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec3 vW; in vec3 vN; in vec3 vC; in vec2 vUV; flat in int vMat;
uniform vec3 uCam, uTint; uniform float uEmis, uT;
uniform vec4 uHit;          // xyz titik hantam kubah, w umur (detik)
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
${GL_NOISE}
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float hexTepi(vec2 p){
  vec2 r = vec2(1.0, 1.7320508), h = r*0.5;
  vec2 a = mod(p, r) - h, b = mod(p - h, r) - h;
  vec2 g = abs(dot(a, a) < dot(b, b) ? a : b);
  return max(dot(g, normalize(r)), g.x);
}
void main(){
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 col = vC*uTint; float kode = 0.0, prm = 0.0;
  if (uEmis > 0.0) { kode = 1.0; prm = uEmis; }
  else if (vMat == 1) { kode = 1.0; prm = vUV.x > 0.0 ? vUV.x : 0.6; }
  else if (vMat == 7) {
    vec3 v = normalize(uCam - vW);
    float rim = 1.0 - abs(dot(n, v));
    float d = length(vW - uHit.xyz);
    float gel = exp(-pow((d - uHit.w*20.0)/2.5, 2.0))*exp(-uHit.w*1.3) + exp(-d*0.35)*exp(-uHit.w*3.0);
    float e = hexTepi(vUV);
    float garis = smoothstep(0.455 - gel*0.15, 0.49, e);
    float isi = 0.015 + pow(rim, 4.0)*0.3 + gel*0.5;
    if (garis < 0.5 && ign(gl_FragCoord.xy) > isi) discard;
    kode = 1.0; prm = mix(0.25, 0.9, clamp(max(garis, gel), 0.0, 1.0));
    col = vC*(0.5 + 0.5*garis + gel*0.8);
  }
  else if (vMat == 3) kode = 3.0;
  else if (vMat == 8) { kode = 4.0; prm = vUV.x > 0.0 ? vUV.x : 0.8; }
  else if (vMat == 10) kode = 5.0;
  else if (vMat == 11) { kode = 1.0; prm = 1.0; }
  else if (vMat == 14) {
    vec3 v = normalize(uCam - vW);
    float rim = pow(1.0 - abs(dot(n, v)), 1.6);
    col = mix(vec3(0.02, 0.012, 0.035), vC, rim);
    kode = 1.0; prm = 0.2 + 0.8*rim;
  }
  if (kode == 0.0 || kode == 3.0) col *= 0.9 + 0.2*fbm3(vW.xz*0.35 + vW.y*0.21);
  o0 = vec4(col, kode/255.0);
  o1 = vec4(n*0.5 + 0.5, prm);
}`;

// ---------------------------------------------------------------------------
// Air (parit & sungai): bidang datar y = 0, warna dari kedalaman
// ---------------------------------------------------------------------------
const VS_AIR = `#version 300 es
precision highp float;
precision highp sampler2D;
layout(location=0) in vec2 aXZ;
uniform mat4 uVP;
out vec3 vW;
void main(){ vW = vec3(aXZ.x, 0.0, aXZ.y); gl_Position = uVP*vec4(vW, 1.0); }`;

const FS_AIR = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec3 vW;
uniform sampler2D uPeta; uniform float uPetaUk, uT;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
${GL_NOISE}
float dasar(vec2 xz){ vec2 uv = xz/(uPetaUk*2.0) + 0.5; return texture(uPeta, uv).r*40.0 - 6.0; }
void main(){
  float h = dasar(vW.xz);
  if (h > 0.5) discard;
  float dalam = max(0.0, -h);
  vec2 p = vW.xz*0.45;
  float r1 = vn(p + vec2(uT*0.5, uT*0.3)), r2 = vn(p*1.7 - vec2(uT*0.4, -uT*0.6));
  vec3 n = normalize(vec3((r1 - 0.5)*0.22, 1.0, (r2 - 0.5)*0.22));
  vec3 col = mix(vec3(0.33, 0.6, 0.56), vec3(0.08, 0.27, 0.34), smoothstep(0.1, 2.6, dalam));
  float nb = fbm3(vW.xz*0.3 + vec2(uT*0.1, 0.0));
  float buih = smoothstep(0.75, 0.15, dalam + (nb - 0.5)*0.7 - 0.2*sin(uT*1.6 - dalam*4.0));
  buih = max(buih, smoothstep(0.62, 0.8, fbm3(vW.xz*0.12 + vec2(uT*0.05, uT*0.03)))*0.35);
  float b = step(0.5, buih);
  col = mix(col, vec3(0.93, 0.95, 0.92), b);
  o0 = vec4(col, (b > 0.5 ? 0.0 : 2.0)/255.0);
  o1 = vec4(n*0.5 + 0.5, 0.0);
}`;

// ---------------------------------------------------------------------------
// Bayangan
// ---------------------------------------------------------------------------
const VS_BAYANG = `#version 300 es
precision highp float;
precision highp sampler2D;
layout(location=0) in vec3 aPos; layout(location=3) in vec2 aUV; layout(location=4) in float aMat;
uniform mat4 uLuz, uM;
${GL_ANIM}
void main(){
  int m = int(aMat + 0.5);
  vec3 p = animLokal(aPos, aUV, m);
  vec4 w = uM*vec4(p, 1.0);
  w.xyz = animDunia(w.xyz, aUV, m);
  bool lewat = m == 1 || m == 6 || m == 7 || m == 11 || m == 14;
  gl_Position = lewat ? vec4(2.0, 2.0, 2.0, 1.0) : uLuz*w;
}`;
const FS_BAYANG = `#version 300 es
precision highp float;
precision highp sampler2D;
void main(){}`;

// ---------------------------------------------------------------------------
// Layar penuh
// ---------------------------------------------------------------------------
const VS_LAYAR = `#version 300 es
precision highp float;
precision highp sampler2D;
out vec2 vUV;
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUV = p; gl_Position = vec4(p*2.0 - 1.0, 0.0, 1.0); }`;

// ---------------------------------------------------------------------------
// Pencahayaan dari G-buffer (parameter berbeda per gaya: siang, malam, dst.)
// ---------------------------------------------------------------------------
const FS_CAHAYA = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUV;
out vec4 o;
uniform sampler2D tG0, tG1, tZ;
uniform mat4 uInvVP, uLuz;
uniform vec3 uCam, uSun, uSunC, uAmbT, uAmbB, uLangitAtas, uLangitUfuk, uFog;
uniform float uFogJarak, uMalam, uT, uEmisi, uKontras, uLampuKuat, uAwan, uHangat;
uniform vec3 uCakram;
uniform vec4 uLampuP[16]; uniform vec4 uLampuC[16]; uniform int uNLampu;
uniform vec4 uLatar;
${GL_NOISE}
${GL_BAYANG}
vec3 langit(vec3 d){
  float y = d.y;
  vec3 col = mix(uLangitUfuk, uLangitAtas, smoothstep(-0.02, 0.6, y));
  vec3 sd = dot(uCakram, uCakram) > 0.5 ? uCakram : uSun;
  float ds = max(dot(d, sd), 0.0);
  col += uSunC*pow(ds, 12.0)*0.16*(1.0 - uMalam*0.6);
  col += vec3(1.0, 0.55, 0.3)*pow(ds, 3.0)*0.35*uHangat*(1.0 - smoothstep(0.0, 0.5, y));
  vec3 cakram = mix(vec3(1.0, 0.97, 0.88), vec3(0.86, 0.9, 1.0), uMalam);
  col = mix(col, cakram, smoothstep(0.9975, 0.999, ds));
  if (y > 0.0) {
    vec2 p = d.xz/(y + 0.08);
    float c = fbm(p*0.9 + vec2(uT*0.012, uT*0.005));
    float m = smoothstep(0.52, 0.76, c)*smoothstep(0.0, 0.2, y)*uAwan;
    vec3 awan = mix(vec3(0.98, 0.96, 0.93), vec3(0.66, 0.68, 0.78), clamp((fbm3(p*0.9 + 0.07) - c)*5.0 + 0.35, 0.0, 1.0));
    awan = mix(awan, vec3(0.1, 0.1, 0.2), uMalam);
    col = mix(col, awan, m*0.85);
    if (uMalam > 0.0) {
      vec2 g = floor(d.xz/(y + 0.35)*170.0);
      float s = h21(g);
      col += vec3(step(0.991, s)*(0.55 + 0.45*sin(uT*2.5 + s*60.0)))*uMalam*(1.0 - m)*smoothstep(0.04, 0.3, y);
      float au = fbm3(vec2(p.x*0.3 + uT*0.02, p.y*0.07));
      col += vec3(0.4, 0.22, 0.85)*smoothstep(0.56, 0.82, au)*smoothstep(0.06, 0.3, y)*0.35*uMalam;
    }
  }
  return col;
}
void main(){
  float z = texture(tZ, vUV).r;
  vec4 q = uInvVP*vec4(vUV*2.0 - 1.0, z*2.0 - 1.0, 1.0);
  vec3 P = q.xyz/q.w;
  vec3 rd = normalize(P - uCam);
  if (z >= 0.99999) {
    if (uLatar.a > 0.0) { o = vec4(uLatar.rgb, 0.0); return; }
    vec3 s = mix(langit(rd), uFog, smoothstep(0.12, -0.02, rd.y));
    vec3 sd = dot(uCakram, uCakram) > 0.5 ? uCakram : uSun;
    o = vec4(s, smoothstep(0.996, 0.999, max(dot(rd, sd), 0.0))*0.5);
    return;
  }
  vec4 g0 = texture(tG0, vUV), g1 = texture(tG1, vUV);
  int kode = int(g0.a*255.0 + 0.5);
  vec3 alb = g0.rgb, n = normalize(g1.xyz*2.0 - 1.0);
  float prm = g1.a, dist = length(P - uCam);
  vec3 V = -rd, col; float glow = 0.0;
  vec3 lam = vec3(0.0);
  for (int i = 0; i < 16; i++) {
    if (i >= uNLampu) break;
    vec3 L = uLampuP[i].xyz - P; float d = length(L);
    float att = clamp(1.0 - d/uLampuP[i].w, 0.0, 1.0); att *= att;
    lam += uLampuC[i].rgb*uLampuC[i].a*att*(0.3 + 0.7*max(dot(n, L/max(d, 0.001)), 0.0));
  }
  lam *= uLampuKuat;
  if (kode == 1) {
    col = alb*(0.8 + 0.8*prm)*uEmisi; glow = prm;
  } else {
    float ndl = dot(n, uSun);
    float sh = bayangan(uLuz*vec4(P + n*0.1, 1.0), ndl, 0.0);
    float dif = clamp(ndl, 0.0, 1.0);
    if (kode == 3) dif = clamp(ndl*0.6 + 0.4, 0.0, 1.0);
    dif = mix(dif, smoothstep(0.0, 0.45, dif), uKontras)*sh;
    vec3 amb = mix(uAmbB, uAmbT, n.y*0.5 + 0.5);
    col = alb*(amb + uSunC*dif + lam);
    if (kode == 4) {
      vec3 R = reflect(rd, n);
      col = mix(col*0.6 + langit(R)*0.25, alb*(1.0 + prm*0.7), uMalam);
      glow = uMalam*prm*0.8;
    } else if (kode == 5) {
      vec3 R = reflect(rd, n);
      float fr = 0.08 + 0.7*pow(1.0 - max(dot(n, V), 0.0), 4.0);
      col = mix(col, langit(R)*0.9, fr*0.7);
      col += uSunC*pow(max(dot(R, uSun), 0.0), 60.0)*sh*0.7;
    } else if (kode == 2) {
      vec3 R = reflect(rd, n);
      float fr = 0.05 + 0.65*pow(1.0 - max(dot(n, V), 0.0), 4.0);
      col = alb*(amb*0.85 + uSunC*dif*0.55 + lam*0.6);
      col = mix(col, langit(R), fr);
      float sp = pow(max(dot(R, uSun), 0.0), 140.0)*sh;
      col += uSunC*sp*0.5; glow = sp*0.12;
    }
  }
  float f = 1.0 - exp(-pow(dist/uFogJarak, 1.5));
  col = mix(col, uFog, clamp(f, 0.0, 0.95));
  o = vec4(col, glow*(1.0 - f));
}`;

// ---------------------------------------------------------------------------
// Sentuhan akhir per gaya
// ---------------------------------------------------------------------------
const GL_POST = `
in vec2 vUV;
out vec4 o;
uniform sampler2D tL, tG1, tZ;
uniform vec2 uRes;
uniform float uNear, uFar, uSkala, uT;
float linZ(vec2 uv){ float z = texture(tZ, uv).r*2.0 - 1.0; return 2.0*uNear*uFar/(uFar + uNear - z*(uFar - uNear)); }
`;

// 1. Diorama realis: oklusi ambien, tilt-shift (seperti maket miniatur), bloom lembut, warna hangat
const FS_REALIS = `#version 300 es
precision highp float;
precision highp sampler2D;
${GL_POST}
${GL_NOISE}
uniform float uFokus, uTilt, uAO, uProj;
void main(){
  vec2 uv = vUV, px = 1.0/uRes;
  float z0 = linZ(uv);
  float ao = 0.0;
  if (uAO > 0.0 && z0 < uFar*0.95) {
    float rad = clamp(1.4*uProj/z0*uRes.y*0.5, 2.5*uSkala, 36.0*uSkala);
    float acakA = h21(gl_FragCoord.xy)*6.2832, occ = 0.0;
    for (int i = 0; i < 12; i++) {
      float a = float(i)*2.39996 + acakA, r = (float(i) + 0.5)/12.0;
      float dz = z0 - linZ(uv + vec2(cos(a), sin(a))*rad*r*px);
      occ += smoothstep(0.04, 0.45, dz/max(1.0, z0*0.01))*(1.0 - smoothstep(1.6, 4.5, dz));
    }
    ao = occ/12.0;
  }
  float b = uTilt*max(smoothstep(0.24, 0.56, abs(uv.y - 0.47)), clamp(abs(z0 - uFokus)/uFokus*1.4 - 0.18, 0.0, 1.0));
  vec3 c = texture(tL, uv).rgb;
  if (b > 0.02) {
    vec3 s = c; float w = 1.0, R = b*5.5*uSkala;
    for (int i = 0; i < 12; i++) { float a = float(i)*2.39996, r = sqrt((float(i) + 0.5)/12.0); s += texture(tL, uv + vec2(cos(a), sin(a))*r*R*px).rgb; w += 1.0; }
    c = s/w;
  }
  c *= 1.0 - ao*0.6*uAO;
  vec3 g = vec3(0.0);
  for (int i = 0; i < 12; i++) {
    float a = float(i)*0.5236; vec2 d = vec2(cos(a), sin(a))*px*uSkala;
    vec4 t1 = texture(tL, uv + d*5.0), t2 = texture(tL, uv + d*13.0);
    g += t1.rgb*t1.a + t2.rgb*t2.a*0.6;
  }
  c += g/12.0*0.6;
  c = clamp(c, 0.0, 1.0);
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, 1.12)*vec3(1.035, 1.0, 0.965);
  c = clamp(c, 0.0, 1.0);
  c = mix(c, c*c*(3.0 - 2.0*c), 0.28);
  vec2 q = uv - 0.5;
  c *= 1.0 - dot(q, q)*0.5;
  o = vec4(c, 1.0);
}`;

// 2. Cat air: kertas, pigmen, tepi gelap, rembesan, goyangan tangan (sama keluarga dengan Layar Sihir)
const FS_CATAIR = `#version 300 es
precision highp float;
precision highp sampler2D;
${GL_POST}
${GL_NOISE}
uniform float uKuat;
void main(){
  vec2 px = 1.0/uRes;
  vec2 fc = gl_FragCoord.xy/uSkala;
  vec2 uv = vUV;
  float kertas = vn(fc*0.12)*0.5 + vn(fc*0.29 + 7.0)*0.32 + vn(vec2(fc.x*0.04, fc.y*0.45) + 3.0)*0.18;
  vec2 gy = vec2(vn(fc*0.011), vn(fc*0.011 + 31.7)) - 0.5;
  vec2 uvG = uv + gy*3.6*uSkala*px*uKuat;
  vec4 c = texture(tL, uvG);
  vec2 s = px*2.6*uSkala;
  vec3 kabur = (texture(tL, uvG + vec2(s.x, s.y*0.5)).rgb + texture(tL, uvG - vec2(s.x, s.y*0.5)).rgb + texture(tL, uvG + vec2(-s.x*0.5, s.y)).rgb + texture(tL, uvG - vec2(-s.x*0.5, s.y)).rgb)*0.25;
  float basah = smoothstep(0.42, 0.72, fbm3(fc*0.005 + 5.0));
  vec3 w = mix(c.rgb, kabur, (0.25 + basah*0.5)*uKuat);
  vec2 e = px*1.3*uSkala;
  float z0 = linZ(uvG)/uFar, zx1 = linZ(uvG + vec2(e.x, 0))/uFar, zx2 = linZ(uvG - vec2(e.x, 0))/uFar, zy1 = linZ(uvG + vec2(0, e.y))/uFar, zy2 = linZ(uvG - vec2(0, e.y))/uFar;
  float dz = (abs(zx1 + zx2 - 2.0*z0) + abs(zy1 + zy2 - 2.0*z0))/max(z0, 0.004);
  float siluet = (max(max(zx1, zx2), max(zy1, zy2)) - z0)/max(z0, 0.004);
  float tepiZ = smoothstep(0.03, 0.2, dz);
  vec3 nx1 = texture(tG1, uvG + vec2(e.x, 0)).xyz, nx2 = texture(tG1, uvG - vec2(e.x, 0)).xyz, ny1 = texture(tG1, uvG + vec2(0, e.y)).xyz, ny2 = texture(tG1, uvG - vec2(0, e.y)).xyz;
  float dn = length(nx1 - nx2) + length(ny1 - ny2);
  float tepiN = smoothstep(0.25, 0.7, dn)*(1.0 - smoothstep(0.5, 0.9, z0));
  vec3 cx1 = texture(tL, uvG + vec2(e.x, 0)).rgb, cy1 = texture(tL, uvG + vec2(0, e.y)).rgb;
  float tepiC = smoothstep(0.1, 0.35, length(cx1 - c.rgb) + length(cy1 - c.rgb));
  float tepi = clamp(max(tepiZ, max(tepiN*0.75, tepiC*0.55)), 0.0, 1.0);
  float turb = fbm(fc*0.0032) - 0.5, turb2 = fbm3(fc*0.012 + 9.0) - 0.5;
  float gelap = 1.0 - dot(w, vec3(0.333));
  float gran = (0.5 - kertas)*(0.2 + 0.8*gelap);
  float dens = 1.0 + (turb*0.8 + turb2*0.3 + tepi*1.0 + gran*0.42)*uKuat;
  vec3 pig = pow(clamp(w, 0.0, 1.0), vec3(max(dens, 0.35)));
  float lum = dot(pig, vec3(0.3, 0.55, 0.15));
  pig = mix(pig, vec3(lum), 0.08*uKuat);
  pig = mix(pig, vec3(1.0), 0.05*uKuat);
  vec3 hasil = pig*vec3(0.985, 0.962, 0.918)*(0.955 + 0.07*kertas);
  float pensil = smoothstep(0.05, 0.25, siluet)*smoothstep(0.35, 0.7, vn(fc*0.08 + 2.0)*0.6 + kertas*0.6)*(1.0 - smoothstep(0.35, 0.8, z0));
  hasil = mix(hasil, hasil*vec3(0.55, 0.5, 0.48), pensil*0.45*uKuat);
  vec3 g = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    float a = float(i)*0.7854 + 0.39; vec2 off = vec2(cos(a), sin(a))*px*6.0*uSkala;
    vec4 t = texture(tL, uv + off), t2 = texture(tL, uv + off*2.4);
    g += t.rgb*t.a + t2.rgb*t2.a*0.6;
  }
  hasil += g/12.8*0.8 + c.rgb*c.a*0.2;
  vec2 q = vUV - 0.5;
  float vig = smoothstep(0.42, 0.95, length(q*vec2(uRes.x/uRes.y, 1.0)*0.9));
  hasil *= mix(vec3(1.0), vec3(0.86, 0.8, 0.72), vig*0.75);
  o = vec4(hasil, 1.0);
}`;

// 3. Neon arkana: malam, cahaya sihir mekar lebar, tepi siluet bercahaya, warna ungu-biru
const FS_NEON = `#version 300 es
precision highp float;
precision highp sampler2D;
${GL_POST}
${GL_NOISE}
void main(){
  vec2 uv = vUV, px = 1.0/uRes, q = uv - 0.5;
  float ab = dot(q, q)*0.012;
  vec3 c = vec3(texture(tL, uv + q*ab).r, texture(tL, uv).g, texture(tL, uv - q*ab).b);
  vec3 g = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float R = (k == 0 ? 4.0 : (k == 1 ? 11.0 : 26.0))*uSkala;
    for (int i = 0; i < 12; i++) {
      float a = float(i)*0.5236 + float(k)*0.26;
      vec4 t = texture(tL, uv + vec2(cos(a), sin(a))*R*px);
      float br = max(t.a, smoothstep(0.6, 1.0, dot(t.rgb, vec3(0.333)))*0.6);
      g += t.rgb*br*(k == 2 ? 0.75 : 1.0);
    }
  }
  c += g/36.0*1.7;
  float z0 = linZ(uv), zr = linZ(uv + vec2(px.x, 0)*uSkala), zu = linZ(uv + vec2(0, px.y)*uSkala);
  float e = smoothstep(0.03, 0.12, (abs(zr - z0) + abs(zu - z0))/z0)*(1.0 - smoothstep(250.0, 500.0, z0));
  c += vec3(0.3, 0.45, 1.0)*e*0.1;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(c, c*vec3(0.92, 0.95, 1.12), 0.6);
  c += vec3(0.025, 0.008, 0.06)*(1.0 - clamp(l, 0.0, 1.0));
  c = mix(vec3(l), c, 1.22);
  c *= 1.0 - dot(q, q)*0.85;
  c += (h21(gl_FragCoord.xy + fract(uT*7.0)*100.0) - 0.5)*0.022;
  o = vec4(c, 1.0);
}`;

// 4. Piksel 3D: dunia 3D dilukis sebagai pixel art (resolusi rendah, garis tepi, warna terbatas + dither)
const FS_PIKSEL = `#version 300 es
precision highp float;
precision highp sampler2D;
${GL_POST}
uniform float uBlok;
float bayer4(vec2 p){
  int x = int(mod(p.x, 4.0)), y = int(mod(p.y, 4.0)), i = x + y*4;
  float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return m[i]/16.0;
}
void main(){
  vec2 sel = floor(gl_FragCoord.xy/uBlok);
  vec2 pb = uBlok/uRes, uvq = (sel + 0.5)*pb;
  vec4 t = texture(tL, uvq);
  vec3 c = t.rgb;
  float z0 = linZ(uvq);
  float zl = linZ(uvq - vec2(pb.x, 0)), zr = linZ(uvq + vec2(pb.x, 0)), zd = linZ(uvq - vec2(0, pb.y)), zu = linZ(uvq + vec2(0, pb.y));
  float garis = step(0.07, (max(max(zl, zr), max(zd, zu)) - z0)/z0)*(1.0 - smoothstep(300.0, 600.0, z0));
  vec3 n0 = texture(tG1, uvq).xyz*2.0 - 1.0, nr = texture(tG1, uvq + vec2(pb.x, 0)).xyz*2.0 - 1.0, nu = texture(tG1, uvq + vec2(0, pb.y)).xyz*2.0 - 1.0;
  float lip = step(dot(n0, nr), 0.72) + step(dot(n0, nu), 0.72);
  vec3 g = vec3(0.0);
  for (int i = 0; i < 8; i++) { float a = float(i)*0.785; vec4 s = texture(tL, uvq + vec2(cos(a), sin(a))*pb*2.0); g += s.rgb*s.a; }
  c += g/8.0*0.55 + c*t.a*0.25;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = clamp(mix(vec3(l), c, 1.08), 0.0, 1.0);
  float lv = 7.0;
  c = floor(c*lv + bayer4(sel)*0.9)/lv;
  c *= 1.0 - min(lip, 1.0)*0.1;
  c = mix(c, c*0.22 + vec3(0.05, 0.035, 0.07), garis*0.9);
  o = vec4(c, 1.0);
}`;

// 5. Hari (game): siang = diorama realis, malam = neon arkana, fajar & senja = hangat keemasan.
//    Semua efek dicampur mulus lewat uMalam (0 siang, 1 malam) dan uHangat (cahaya fajar/senja).
const FS_HARI = `#version 300 es
precision highp float;
precision highp sampler2D;
${GL_POST}
${GL_NOISE}
uniform float uFokus, uTilt, uAO, uProj, uMalam, uHangat;
void main(){
  vec2 uv = vUV, px = 1.0/uRes, q = uv - 0.5;
  float z0 = linZ(uv);
  float ao = 0.0;
  if (uAO > 0.0 && z0 < uFar*0.95) {
    float rad = clamp(1.4*uProj/z0*uRes.y*0.5, 2.5*uSkala, 30.0*uSkala);
    float acakA = h21(gl_FragCoord.xy)*6.2832, occ = 0.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i)*2.39996 + acakA, r = (float(i) + 0.5)/8.0;
      float dz = z0 - linZ(uv + vec2(cos(a), sin(a))*rad*r*px);
      occ += smoothstep(0.04, 0.45, dz/max(1.0, z0*0.01))*(1.0 - smoothstep(1.6, 4.5, dz));
    }
    ao = occ/8.0;
  }
  float ab = dot(q, q)*0.012*uMalam;
  vec3 c = vec3(texture(tL, uv + q*ab).r, texture(tL, uv).g, texture(tL, uv - q*ab).b);
  float b = uTilt*smoothstep(0.3, 0.62, abs(uv.y - 0.5));
  if (b > 0.02) {
    vec3 s = c; float R = b*4.0*uSkala;
    for (int i = 0; i < 8; i++) { float a = float(i)*2.39996, r = sqrt((float(i) + 0.5)/8.0); s += texture(tL, uv + vec2(cos(a), sin(a))*r*R*px).rgb; }
    c = s/9.0;
  }
  c *= 1.0 - ao*0.6*uAO*(1.0 - 0.4*uMalam);
  vec3 g = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float R = (k == 0 ? 5.0 : (k == 1 ? 12.0 : 26.0))*uSkala;
    float wk = k == 2 ? 0.75*uMalam + 0.1*uHangat : 1.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i)*0.7854 + float(k)*0.39;
      vec4 t = texture(tL, uv + vec2(cos(a), sin(a))*R*px);
      float br = max(t.a, smoothstep(0.6, 1.0, dot(t.rgb, vec3(0.333)))*0.6*uMalam);
      g += t.rgb*br*wk;
    }
  }
  c += g/24.0*mix(0.55, 1.7, uMalam)*(1.0 + uHangat*0.3);
  float zr = linZ(uv + vec2(px.x, 0)*uSkala), zu = linZ(uv + vec2(0, px.y)*uSkala);
  float e = smoothstep(0.03, 0.12, (abs(zr - z0) + abs(zu - z0))/z0)*(1.0 - smoothstep(250.0, 500.0, z0));
  c += mix(vec3(0.25, 0.75, 1.0), vec3(0.85, 0.35, 1.0), uv.x)*e*0.24*uMalam;
  // grading siang
  vec3 cs = clamp(c, 0.0, 1.0);
  float l = dot(cs, vec3(0.299, 0.587, 0.114));
  cs = mix(vec3(l), cs, 1.12)*vec3(1.035, 1.0, 0.965);
  cs = clamp(cs, 0.0, 1.0);
  cs = mix(cs, cs*cs*(3.0 - 2.0*cs), 0.28);
  // grading malam
  vec3 cm = c;
  float lm = dot(cm, vec3(0.299, 0.587, 0.114));
  cm = mix(cm, cm*vec3(0.92, 0.95, 1.12), 0.6);
  cm += vec3(0.025, 0.008, 0.06)*(1.0 - clamp(lm, 0.0, 1.0));
  cm = mix(vec3(lm), cm, 1.22);
  c = mix(cs, cm, uMalam);
  // fajar & senja: cahaya keemasan, bayangan sedikit ungu
  float lh = dot(c, vec3(0.299, 0.587, 0.114));
  vec3 hangat = c*vec3(1.08, 0.96, 0.84) + vec3(0.03, 0.0, 0.04)*(1.0 - lh);
  c = mix(c, hangat, uHangat*0.7);
  c *= 1.0 - dot(q, q)*mix(0.45, 0.85, uMalam);
  c += (h21(gl_FragCoord.xy + fract(uT*7.0)*100.0) - 0.5)*0.022*uMalam;
  o = vec4(c, 1.0);
}`;
