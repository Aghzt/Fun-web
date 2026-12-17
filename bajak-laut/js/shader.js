'use strict';
// Shader GLSL: adegan (darat/kapal), laut Gerstner, langit, bayangan, dan lukisan cat air.

const GL_NOISE = `
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), u.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a*vn(p); p = p*2.03 + 17.1; a *= 0.5; } return s/0.97; }
float fbm3(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++){ s += a*vn(p); p = p*2.03 + 17.1; a *= 0.5; } return s/0.875; }
`;

// Kabut & keluaran MRT yang dipakai bersama
const GL_UMUM = `
uniform vec3 uCam, uFog, uSun, uSunC, uAmbT, uAmbB;
uniform vec4 uKabut;      // x, z, jari-jari, kekuatan (Teluk Kabut)
uniform float uFogJarak, uFar, uT;
uniform mat4 uV;
layout(location = 0) out vec4 oC;
layout(location = 1) out vec4 oD;
vec2 kemasKedalaman(float d){ d = clamp(d, 0.0, 0.9999); float a = floor(d*255.0)/255.0; return vec2(a, fract(d*255.0)); }
vec3 berkabut(vec3 col, vec3 w){
  float dist = length(w - uCam);
  float f = 1.0 - exp(-pow(dist/uFogJarak, 1.6));
  float k = uKabut.w * (1.0 - smoothstep(uKabut.z*0.4, uKabut.z*1.6, length(w.xz - uKabut.xy)));
  f = max(f, k * (1.0 - exp(-dist/90.0)) * (1.0 - smoothstep(25.0, 70.0, w.y)));
  return mix(col, uFog, clamp(f, 0.0, 0.92));
}
void tulis(vec3 col, float glow, vec3 nDunia, float vz){
  vec3 nv = normalize(mat3(uV) * nDunia);
  oC = vec4(col, glow);
  oD = vec4(nv.xy*0.5 + 0.5, kemasKedalaman(vz/uFar));
}
`;

const GL_BAYANG = `
uniform highp sampler2DShadow uShadow;
uniform float uPakaiBayang;
float bayangan(vec4 lp4, float ndl, float biasTambah){
  if (uPakaiBayang < 0.5) return 1.0;
  vec3 lp = lp4.xyz/lp4.w*0.5 + 0.5;
  if (lp.x < 0.0 || lp.x > 1.0 || lp.y < 0.0 || lp.y > 1.0 || lp.z > 1.0) return 1.0;
  float bias = 0.0008 + 0.002*(1.0 - clamp(ndl, 0.0, 1.0)) + biasTambah;
  vec2 t = 1.0/vec2(textureSize(uShadow, 0));
  float s = 0.0;
  s += texture(uShadow, vec3(lp.xy + vec2(-0.7,-0.7)*t*1.5, lp.z - bias));
  s += texture(uShadow, vec3(lp.xy + vec2( 0.7,-0.7)*t*1.5, lp.z - bias));
  s += texture(uShadow, vec3(lp.xy + vec2(-0.7, 0.7)*t*1.5, lp.z - bias));
  s += texture(uShadow, vec3(lp.xy + vec2( 0.7, 0.7)*t*1.5, lp.z - bias));
  float tepi = smoothstep(0.0, 0.06, min(min(lp.x, 1.0-lp.x), min(lp.y, 1.0-lp.y)));
  return mix(1.0, s*0.25, tepi);
}
`;

// ---------------------------------------------------------------------------
// Adegan: semua benda padat
// ---------------------------------------------------------------------------
const VS_ADEGAN = `#version 300 es
precision highp float;
precision highp sampler2D;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aCol;
layout(location=3) in vec2 aUV; layout(location=4) in float aMat;
uniform mat4 uVP, uM, uLuz; uniform mat4 uV; uniform float uT;
out vec3 vW; out vec3 vN; out vec3 vC; out vec2 vUV; flat out int vMat; out vec4 vL; out float vVZ;
void main(){
  vec3 p = aPos; int m = int(aMat + 0.5);
  if (m == 4) {            // bendera: uv.x = jarak dari tiang
    float w = aUV.x;
    p.x += sin(uT*7.0 - w*4.0 + aUV.y*1.5)*0.28*w;
    p.y += sin(uT*5.0 - w*3.0)*0.06*w;
  } else if (m == 2) {     // layar mengembang pelan
    p += aNor * (sin(uT*1.6 + aUV.y*3.0) * 0.06 * sin(aUV.x*3.14159));
  }
  vec4 w = uM * vec4(p, 1.0);
  if (m == 5) {            // daun bergoyang (uv.y = bobot)
    float g = aUV.y;
    w.x += sin(uT*1.7 + w.x*0.11 + w.z*0.07)*0.22*g;
    w.z += cos(uT*1.3 + w.z*0.09)*0.18*g;
  }
  vW = w.xyz; vN = mat3(uM) * aNor; vC = aCol; vUV = aUV; vMat = m;
  vL = uLuz * w;
  vec4 v = uV * w; vVZ = -v.z;
  gl_Position = uVP * w;
}`;

const FS_ADEGAN = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec3 vW; in vec3 vN; in vec3 vC; in vec2 vUV; flat in int vMat; in vec4 vL; in float vVZ;
${GL_UMUM}
${GL_BAYANG}
${GL_NOISE}
float rune(vec2 uv){
  // lambang lingkaran sihir di layar: cincin + bintang bulan sabit
  vec2 p = (uv - vec2(0.5, 0.52)) * vec2(1.0, 1.15);
  float r = length(p);
  float cincin = smoothstep(0.035, 0.0, abs(r - 0.27)) + smoothstep(0.02, 0.0, abs(r - 0.21))*0.7;
  float a = atan(p.y, p.x);
  float titik = smoothstep(0.03, 0.0, abs(r - 0.24)) * step(0.6, fract(a*8.0/6.2832));
  float bulan = smoothstep(0.13, 0.12, r) * (1.0 - smoothstep(0.11, 0.1, length(p - vec2(0.05, 0.03))));
  return clamp(cincin + titik + bulan, 0.0, 1.0);
}
void main(){
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 col = vC; float glow = 0.0;
  float ndl = dot(n, uSun);
  float sh = bayangan(vL, ndl, vMat == 2 ? 0.006 : 0.0);
  float dif = clamp(ndl, 0.0, 1.0);
  if (vMat == 2) dif = max(dif, -ndl*0.55);   // kain layar tembus cahaya
  dif = mix(dif, smoothstep(0.0, 0.45, dif), 0.55) * sh;
  vec3 amb = mix(uAmbB, uAmbT, n.y*0.5 + 0.5);
  if (vMat == 1) {
    float k = vUV.x > 0.0 ? vUV.x : 0.6;
    glow = k;
    col = vC * (0.75 + 0.6*k) + vec3(0.15)*k;
  } else if (vMat == 3) {
    float g = vn(vec2(vUV.x*9.0, vUV.y*2.5 + uT*3.0)) * 0.6 + vn(vec2(vUV.x*23.0, vUV.y*6.0 + uT*5.5))*0.4;
    col = mix(vec3(0.55, 0.78, 0.86), vec3(0.97, 0.99, 1.0), smoothstep(0.35, 0.75, g));
    col *= (amb*0.6 + uSunC*0.55);
    glow = 0.08;
  } else {
    if (vMat == 2 && vUV.x < 1.5) {
      float r = rune(vUV);
      col = mix(col, vec3(0.42, 0.27, 0.62), r*0.85);
      glow = r*0.35;
    }
    // sedikit variasi warna permukaan supaya tidak rata
    float v = fbm3(vW.xz*0.08 + vW.y*0.05);
    col *= 0.9 + 0.2*v;
    col = col * (amb + uSunC*dif);
  }
  col = berkabut(col, vW);
  tulis(col, glow, n, vVZ);
}`;

// ---------------------------------------------------------------------------
// Laut: grid yang mengikuti kamera, digeser ombak Gerstner
// ---------------------------------------------------------------------------
const GL_OMBAK = `
const int NW = 5;
uniform vec4 uGel[NW];        // arah.x, arah.z, k, amplitudo
uniform float uQ;
uniform sampler2D uPeta;       // peta tinggi dasar laut
uniform float uPetaUk;         // setengah ukuran dunia
float dasar(vec2 xz){ vec2 uv = xz/(uPetaUk*2.0) + 0.5; return texture(uPeta, uv).r*40.0 - 30.0; }
float redam(float h){ return clamp(-h/10.0, 0.22, 1.0); }
vec3 gerstner(vec2 xz, float t, float att, out vec3 nor){
  vec3 p = vec3(xz.x, 0.0, xz.y);
  vec3 n = vec3(0.0, 1.0, 0.0);
  for (int i = 0; i < NW; i++){
    vec2 d = uGel[i].xy; float k = uGel[i].z, A = uGel[i].w;
    float a = A*att;
    float w = sqrt(9.8*k);
    float th = k*dot(d, xz) - w*t;
    float q = uQ/(k*A*float(NW));
    float c = cos(th), s = sin(th);
    p.x += q*a*d.x*c; p.z += q*a*d.y*c; p.y += a*s;
    float wa = k*a;
    n.x -= d.x*wa*c; n.z -= d.y*wa*c; n.y -= q*wa*s;
  }
  nor = normalize(n);
  return p;
}
`;

const VS_LAUT = `#version 300 es
precision highp float;
precision highp sampler2D;
layout(location=0) in vec2 aXZ;
uniform mat4 uVP, uLuz, uV; uniform vec2 uPusat; uniform float uT;
${GL_OMBAK}
out vec3 vW; out vec3 vN; out vec4 vL; out float vVZ; out float vTinggi; out vec2 vAsal;
void main(){
  vec2 xz = aXZ + uPusat;
  float h = dasar(xz);
  vec3 n;
  vec3 p = gerstner(xz, uT, redam(h), n);
  vW = p; vN = n; vTinggi = p.y; vAsal = xz;
  vec4 w = vec4(p, 1.0);
  vL = uLuz * w;
  vVZ = -(uV * w).z;
  gl_Position = uVP * w;
}`;

const FS_LAUT = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec3 vW; in vec3 vN; in vec4 vL; in float vVZ; in float vTinggi; in vec2 vAsal;
${GL_UMUM}
${GL_BAYANG}
${GL_NOISE}
uniform sampler2D uPeta; uniform float uPetaUk;
uniform vec3 uJejak[16];       // x, z, umur 0..1 (buih di belakang kapal)
uniform vec3 uLangitAtas, uLangitUfuk;
uniform vec4 uCipratan;        // air terjun menghantam laut: x, z, r, -
float dasarF(vec2 xz){ vec2 uv = xz/(uPetaUk*2.0) + 0.5; return texture(uPeta, uv).r*40.0 - 30.0; }
void main(){
  vec3 n = normalize(vN);
  vec3 v = normalize(uCam - vW);
  // riak kecil dari noise supaya permukaan hidup
  vec2 rp = vW.xz*0.35;
  float r1 = vn(rp + vec2(uT*0.6, uT*0.4)), r2 = vn(rp*1.9 - vec2(uT*0.5, -uT*0.7));
  n = normalize(n + vec3(r1 - 0.5, 0.0, r2 - 0.5)*0.18);
  float h = dasarF(vW.xz);
  float dalam = max(0.0, -h);
  vec3 cDalam = vec3(0.10, 0.33, 0.47), cSedang = vec3(0.16, 0.50, 0.60), cDangkal = vec3(0.40, 0.76, 0.72), cPasir = vec3(0.80, 0.82, 0.66);
  vec3 col = mix(cDangkal, cSedang, smoothstep(0.5, 6.0, dalam));
  col = mix(col, cDalam, smoothstep(6.0, 22.0, dalam));
  col = mix(cPasir, col, smoothstep(0.0, 1.6, dalam + (vn(vW.xz*0.2)-0.5)*1.2));
  float ndl = dot(n, uSun);
  float sh = bayangan(vL, ndl, 0.0);
  col *= 0.72 + 0.38*clamp(ndl, 0.0, 1.0)*mix(0.55, 1.0, sh);
  // pantulan langit (fresnel)
  vec3 rf = reflect(-v, n);
  vec3 langit = mix(uLangitUfuk, uLangitAtas, smoothstep(0.0, 0.5, rf.y));
  float fr = 0.04 + 0.6*pow(1.0 - max(dot(n, v), 0.0), 4.0);
  col = mix(col, langit, fr);
  // kilau matahari
  float sp = pow(max(dot(rf, uSun), 0.0), 90.0) * sh;
  sp = smoothstep(0.3, 0.95, sp) * 0.5 + sp*0.15;
  float glow = sp*0.18;
  col = mix(col, vec3(1.0, 0.97, 0.9), clamp(sp, 0.0, 0.8));
  // buih: pantai, puncak ombak, jejak kapal, cipratan air terjun
  float nb = fbm3(vW.xz*0.25 + vec2(uT*0.15, 0.0));
  float pantai = smoothstep(2.6, 0.2, dalam + (nb - 0.5)*2.2 - 0.6*sin(uT*1.4 - dalam*1.6)) * smoothstep(-0.5, 0.4, dalam);
  float garis = smoothstep(0.18, 0.0, abs(fract(dalam*0.35 - uT*0.18) - 0.5) - 0.38) * smoothstep(6.0, 1.0, dalam) * 0.55;
  float puncak = smoothstep(0.85, 1.35, vTinggi + (nb - 0.5)*0.6) * 0.45;
  float jejak = 0.0;
  for (int i = 0; i < 15; i++){
    vec3 a = uJejak[i], b = uJejak[i+1];
    if (a.z >= 1.0 || b.z >= 1.0) continue;
    vec2 ab = b.xy - a.xy; float L2 = max(dot(ab, ab), 0.001);
    float t = clamp(dot(vW.xz - a.xy, ab)/L2, 0.0, 1.0);
    float umur = mix(a.z, b.z, t);
    float d = length(vW.xz - (a.xy + ab*t));
    float lebar = 1.4 + umur*7.5;
    jejak = max(jejak, smoothstep(lebar, lebar*0.15, d) * (1.0 - umur)*(1.0 - umur*0.5));
  }
  float pecah = fbm3(vW.xz*0.42 + vec2(uT*0.25, -uT*0.18));
  jejak = smoothstep(0.3, 0.8, jejak + (pecah - 0.5)*0.8) * 0.8;
  float cip = uCipratan.w * smoothstep(uCipratan.z, uCipratan.z*0.2, length(vW.xz - uCipratan.xy) + (nb - 0.5)*6.0);
  float buih = clamp(max(max(pantai, garis), max(puncak*nb, max(jejak, cip))), 0.0, 1.0);
  col = mix(col, vec3(0.98, 0.98, 0.95), buih*0.92);
  col = berkabut(col, vW);
  tulis(col, glow, vec3(0.0, 1.0, 0.0), vVZ);
}`;

// ---------------------------------------------------------------------------
// Langit: segitiga layar penuh
// ---------------------------------------------------------------------------
const VS_LAYAR = `#version 300 es
precision highp float;
precision highp sampler2D;
out vec2 vUV;
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUV = p; gl_Position = vec4(p*2.0 - 1.0, 0.0, 1.0); }`;

const FS_LANGIT = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUV;
uniform mat4 uInvVP; uniform vec3 uCam, uSun, uLangitAtas, uLangitUfuk, uFog; uniform float uT;
layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oD;
${GL_NOISE}
void main(){
  vec4 q = uInvVP * vec4(vUV*2.0 - 1.0, 1.0, 1.0);
  vec3 d = normalize(q.xyz/q.w - uCam);
  float y = d.y;
  vec3 col = mix(uLangitUfuk, uLangitAtas, smoothstep(-0.02, 0.55, y));
  float ds = max(dot(d, uSun), 0.0);
  col += vec3(1.0, 0.78, 0.5) * pow(ds, 10.0) * 0.28;
  col = mix(col, vec3(1.0, 0.97, 0.88), smoothstep(0.9975, 0.999, ds));
  float glow = smoothstep(0.996, 0.999, ds) * 0.5;
  if (y > 0.0) {
    vec2 p = d.xz/(y + 0.06) * 420.0 + vec2(uT*3.0, uT*1.2);
    float c = fbm(p*0.0016);
    float c2 = fbm(p*0.0016 + vec2(0.05, -0.08));
    float m = smoothstep(0.5, 0.72, c) * smoothstep(0.0, 0.18, y);
    vec3 awan = mix(vec3(0.98, 0.96, 0.93), vec3(0.62, 0.62, 0.74), clamp((c2 - c)*6.0 + 0.35, 0.0, 1.0));
    awan += vec3(1.0, 0.85, 0.65) * pow(ds, 4.0) * 0.15;
    col = mix(col, awan, m*0.9);
  }
  col = mix(col, uFog, smoothstep(0.08, -0.02, y));
  oC = vec4(col, glow);
  oD = vec4(0.5, 0.5, 0.9999, 0.0);
}`;

// ---------------------------------------------------------------------------
// Bayangan: hanya kedalaman
// ---------------------------------------------------------------------------
const VS_BAYANG = `#version 300 es
precision highp float;
precision highp sampler2D;
layout(location=0) in vec3 aPos; layout(location=3) in vec2 aUV; layout(location=4) in float aMat;
uniform mat4 uLuz, uM; uniform float uT;
void main(){
  vec4 w = uM * vec4(aPos, 1.0);
  int m = int(aMat + 0.5);
  if (m == 5) { float g = aUV.y; w.x += sin(uT*1.7 + w.x*0.11 + w.z*0.07)*0.22*g; }
  gl_Position = m == 6 ? vec4(2.0, 2.0, 2.0, 1.0) : uLuz * w;   // tali tipis tidak memberi bayangan
}`;
const FS_BAYANG = `#version 300 es
precision highp float;
precision highp sampler2D;
void main(){}`;

// ---------------------------------------------------------------------------
// Cat air: kertas, pigmen, tepi gelap, rembesan, goyangan tangan
// ---------------------------------------------------------------------------
const FS_CATAIR = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUV;
uniform sampler2D tC, tD;
uniform vec2 uRes, uPx;       // ukuran keluaran (px), 1/ukuran adegan
uniform float uSkala;         // px keluaran per 1 px "kertas" (DPR)
uniform float uFar;
uniform float uKuat;          // kekuatan efek 0..1
out vec4 o;
${GL_NOISE}
float buka(vec2 v){ return v.x + v.y/255.0; }
void main(){
  vec2 fc = gl_FragCoord.xy / uSkala;       // koordinat kertas (tidak tergantung DPR)
  vec2 uv = vUV;
  // permukaan kertas cold-press: benjolan 3-6 px + serat memanjang
  float kertas = vn(fc*0.12)*0.5 + vn(fc*0.29 + 7.0)*0.32 + vn(vec2(fc.x*0.04, fc.y*0.45) + 3.0)*0.18;
  // goyangan tangan: geser sampel dengan noise frekuensi rendah
  vec2 gy = vec2(vn(fc*0.011), vn(fc*0.011 + 31.7)) - 0.5;
  vec2 uvG = uv + gy * 3.6 * uSkala / uRes * uKuat;
  vec4 c = texture(tC, uvG);
  // rembesan basah: campur dengan versi kabur di bercak-bercak acak
  vec2 s = uPx * 2.6;
  vec3 kabur = (texture(tC, uvG + vec2(s.x, s.y*0.5)).rgb + texture(tC, uvG - vec2(s.x, s.y*0.5)).rgb + texture(tC, uvG + vec2(-s.x*0.5, s.y)).rgb + texture(tC, uvG - vec2(-s.x*0.5, s.y)).rgb) * 0.25;
  float basah = smoothstep(0.42, 0.72, fbm3(fc*0.005 + 5.0));
  vec3 warna = mix(c.rgb, kabur, (0.25 + basah*0.5)*uKuat);
  // tepi dari kedalaman, normal, warna
  vec2 e = uPx * 1.3;
  vec4 d0 = texture(tD, uvG), dx1 = texture(tD, uvG + vec2(e.x, 0)), dx2 = texture(tD, uvG - vec2(e.x, 0)), dy1 = texture(tD, uvG + vec2(0, e.y)), dy2 = texture(tD, uvG - vec2(0, e.y));
  float z0 = buka(d0.zw);
  float zx1 = buka(dx1.zw), zx2 = buka(dx2.zw), zy1 = buka(dy1.zw), zy2 = buka(dy2.zw);
  float dz = (abs(zx1 + zx2 - 2.0*z0) + abs(zy1 + zy2 - 2.0*z0)) / max(z0, 0.004);
  float siluet = (max(max(zx1, zx2), max(zy1, zy2)) - z0) / max(z0, 0.004);
  float tepiZ = smoothstep(0.03, 0.2, dz);
  float dn = length(dx1.xy - dx2.xy) + length(dy1.xy - dy2.xy);
  float tepiN = smoothstep(0.2, 0.6, dn) * (1.0 - smoothstep(0.5, 0.9, z0));
  vec3 cx1 = texture(tC, uvG + vec2(e.x, 0)).rgb, cy1 = texture(tC, uvG + vec2(0, e.y)).rgb;
  float dc = length(cx1 - c.rgb) + length(cy1 - c.rgb);
  float tepiC = smoothstep(0.1, 0.35, dc);
  float tepi = clamp(max(tepiZ, max(tepiN*0.75, tepiC*0.55)), 0.0, 1.0);
  // kepadatan pigmen: turbulensi lembut + penumpukan di tepi + granulasi di lembah kertas
  float turb = fbm(fc*0.0032) - 0.5;
  float turb2 = fbm3(fc*0.012 + 9.0) - 0.5;
  float gelap = 1.0 - dot(warna, vec3(0.333));
  float gran = (0.5 - kertas) * (0.2 + 0.8*gelap);
  float dens = 1.0 + (turb*0.8 + turb2*0.3 + tepi*1.05 + gran*0.42) * uKuat;
  vec3 pig = pow(clamp(warna, 0.0, 1.0), vec3(max(dens, 0.35)));
  // cat encer: sedikit pucat & sedikit kurang jenuh
  float lum = dot(pig, vec3(0.3, 0.55, 0.15));
  pig = mix(pig, vec3(lum), 0.08*uKuat);
  pig = mix(pig, vec3(1.0), 0.05*uKuat);
  vec3 warnaKertas = vec3(0.985, 0.962, 0.918) * (0.955 + 0.07*kertas);
  vec3 hasil = pig * warnaKertas;
  // garis pensil tipis di siluet
  float pensil = smoothstep(0.05, 0.25, siluet) * smoothstep(0.35, 0.7, vn(fc*0.08 + 2.0)*0.6 + kertas*0.6) * (1.0 - smoothstep(0.35, 0.8, z0));
  hasil = mix(hasil, hasil*vec3(0.55, 0.5, 0.48), pensil*0.45*uKuat);
  // cahaya sihir (kristal, layar rune, kilau air)
  vec3 g = vec3(0.0);
  for (int i = 0; i < 8; i++){
    float a = float(i)*0.7854 + 0.39;
    vec2 off = vec2(cos(a), sin(a)) * uPx * 6.0;
    vec4 t = texture(tC, uv + off);
    vec4 t2 = texture(tC, uv + off*2.4);
    g += t.rgb*t.a + t2.rgb*t2.a*0.6;
  }
  hasil += g/12.8 * 0.8 + c.rgb*c.a*0.2;
  // vinyet kertas tua
  vec2 q = vUV - 0.5;
  float vig = smoothstep(0.42, 0.95, length(q*vec2(uRes.x/uRes.y, 1.0)*0.9));
  hasil *= mix(vec3(1.0), vec3(0.86, 0.8, 0.72), vig*0.75);
  o = vec4(hasil, 1.0);
}`;
