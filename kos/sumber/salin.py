# Menurunkan mesin tubuh & pascaproses IGD menjadi versi Kos 36
I='/home/user/Fun-web/igd/js/'; O='/home/user/Fun-web/kos/js/'
t=open(I+'tiga.js').read(); ge=open(I+'gerak.js').read(); ad=open(I+'adegan.js').read(); ps=open(I+'pasca.js').read()
def g(s,a,b,n=1): assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
s=t[:t.index("// ---------------------------------------------------------------------------\n// Ruangan dan alat")]; s=g(s,"// Mesin 3D IGD (WebGL2, tanpa library).","// Mesin tubuh, diturunkan dari igd/js/tiga.js (WebGL2, tanpa library).")
i=s.index("const G_CAHAYA = `"); j=s.index("const VS_ORANG",i)
s=s[:i]+"""const G_CAHAYA = `
uniform vec3 uKam; uniform vec3 uLD[4]; uniform vec3 uLC[4]; uniform vec3 uSkyA, uSkyB, uSkyT; uniform mat4 uSM; uniform sampler2DShadow tBayang; uniform float uT;
uniform vec3 uSp, uSd; uniform vec4 uSq; // senter: letak, arah, (cos tepi, cos tengah, kuat, -)
uniform vec4 uKabut, uGaib; // warna kabut + tebal; gaib: pucat, gelap, pudar, terang
uniform float uHDR, uKilat;
float pudarSenter(vec3 l, float d){ float c = dot(l/d, uSd); float s = smoothstep(uSq.x, uSq.y, c); s = s*(0.62 + 0.38*smoothstep(uSq.y, 1.0, c)); return s*uSq.z/(0.55 + d*d*0.42); }
float bayangSenter(vec3 p, vec3 n){ vec4 q = uSM*vec4(p + n*0.012, 1.0); if (q.w < 0.05) return 1.0; vec3 s = q.xyz/q.w*0.5 + 0.5; if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0) return 1.0; vec2 t = 1.0/vec2(textureSize(tBayang, 0)); float r = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))*6.2832, a = 0.0; for (int i = 0; i < 6; i++) { float f = float(i)*2.39996 + r; a += texture(tBayang, vec3(s.xy + vec2(cos(f), sin(f))*sqrt(float(i) + 0.6)*t*0.95, s.z - 0.00035/q.w)); } return a/6.0; }
float bayang(vec3 p, vec3 n){ if (uSq.z < 0.01) return 0.0; vec3 l = p - uSp; float d = length(l), k = pudarSenter(l, d); return k > 0.002 ? k*bayangSenter(p, n) : 0.0; }
vec3 sekitar(vec3 n){ float u = n.y*0.5 + 0.5; return mix(uSkyB, uSkyA, u) + uSkyT*max(dot(n, -uLD[1]), 0.0); }
float ggx(float nh, float a){ float d = nh*nh*(a*a - 1.0) + 1.0; return a*a/(3.14159*d*d); }
float vis(float nl, float nv, float a){ float k = (a + 1.0); k = k*k*0.125; return 0.25/((nl*(1.0 - k) + k)*(nv*(1.0 - k) + k)); }
vec3 nada(vec3 c){ float kd = 1.0/gl_FragCoord.w; if (uGaib.x + uGaib.y + uGaib.z + uGaib.w > 0.001) { float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(c, vec3(l)*vec3(0.82, 0.96, 1.08), uGaib.x); c *= 1.0 - uGaib.y; c += vec3(1.0, 0.86, 0.60)*uGaib.w; if (uGaib.z > 0.001) { float ig = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233)))*43758.5453); if (ig < uGaib.z) discard; } } c = mix(uKabut.rgb, c, exp(-kd*uKabut.a)); if (uHDR > 0.5) { c = clamp(c, 0.0, 24.0); return c/(1.0 + max(c.r, max(c.g, c.b))); } vec3 x = max(vec3(0.0), c*1.5 - 0.004); return (x*(6.2*x + 0.5))/(x*(6.2*x + 1.7) + 0.06); }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); vec2 e = vec2(0.0, 1.0); float z0 = mix(mix(h21(i.xy + i.z*17.0), h21(i.xy + e.yx + i.z*17.0), f.x), mix(h21(i.xy + e.xy + i.z*17.0), h21(i.xy + e.yy + i.z*17.0), f.x), f.y); i.z += 1.0; float z1 = mix(mix(h21(i.xy + i.z*17.0), h21(i.xy + e.yx + i.z*17.0), f.x), mix(h21(i.xy + e.xy + i.z*17.0), h21(i.xy + e.yy + i.z*17.0), f.x), f.y); return mix(z0, z1, f.z); }
`;
"""+s[j:]
# cangkang bulu + gaun
s=g(s,"uniform vec4 uAyun; // geser dunia, jenis kain","uniform vec4 uAyun; // geser dunia, jenis kain\nuniform float uLuar; // cangkang bulu: jarak keluar dari kulit")
s=g(s,"if (j == 5) return aUV.y*aUV.y*0.34; return 0.0; }","if (j == 5) return aUV.y*aUV.y*0.34; if (j == 8) return smoothstep(0.10, 1.0, aUV.y)*(1.0 + 0.3*sin(aUV.x*37.0)); return 0.0; }")
s=g(s,"vUV = aUV; vR = aR; vX = aX; gl_Position = uVP*vec4(vP, 1.0);\n","if (uLuar > 0.0) vP += normalize(vN)*uLuar + vec3(0.0, -uLuar*0.45, 0.0); vUV = aUV; vR = aR; vX = aX; gl_Position = uVP*vec4(vP, 1.0);\n")
s=g(s,"uniform vec3 uRambut; uniform vec4 uKaki, uTanda3;","uniform float uPotong; uniform vec3 uRambut; uniform vec4 uKaki, uTanda3;"); s=g(s,"void main(){\n  if (uLengan > 0.5","void main(){\n  if (vR.y < uPotong) discard;\n  if (uLengan > 0.5")
s=g(s,"  c *= 1.0 - jhit;\n","""  if (uSerag > 5.5 && uSerag < 6.5) { float ks = n3(vec3(vUV.x*60.0, vUV.y*9.0, 3.0)), kt = n3(vec3(vUV.x*23.0, vUV.y*5.0, 8.0)); if (vUV.y > 0.86 + 0.13*ks*smoothstep(0.2, 0.7, kt)) discard; c = mix(c, vec3(0.040, 0.028, 0.020), smoothstep(0.35, 1.0, vUV.y + 0.35*(kt - 0.5))*0.72); } // gaun koyak, bernoda tanah
  if (uSerag > 6.5) { float nd = n3(vR*7.0)*0.6 + n3(vR*19.0)*0.4; c = mix(c, c*vec3(0.50, 0.40, 0.28), smoothstep(0.42, 0.72, nd)*0.85); c = mix(c, vec3(0.055, 0.040, 0.028), smoothstep(0.24, 0.0, vUV.y + 0.12*(nd - 0.5))*0.8); for (int i = 0; i < 5; i++) { float d = abs(vUV.y - uIkat[i] + 0.004*sin(vUV.x*31.0)); jhit = max(jhit, 0.55*smoothstep(0.016, 0.004, d)); c = mix(c, vec3(0.30, 0.24, 0.15)*(0.6 + 0.4*sin(vUV.x*420.0 + d*900.0)), smoothstep(0.0062, 0.0050, d)); } } // kafan dan talinya
  c *= 1.0 - jhit;
"""); s=g(s,"uniform float uPola, uLipat, uSerag, uTutup;","uniform float uPola, uLipat, uSerag, uTutup, uIkat[5];")
s=g(s,"uniform vec3 uIris;\n","uniform vec3 uIris; uniform vec4 uNyala; // warna pendar mata, gelap putih mata\n"); s=g(s,"o = vec4(nada(col), 1.0); }`;\nconst FS_GIGI","col *= 1.0 - uNyala.a*smoothstep(ri - 0.02, ri + 0.05, r); col += uNyala.rgb*(smoothstep(ri*1.25, ri*0.2, r)*1.2 + 0.05); o = vec4(nada(col), 1.0); }`;\nconst FS_GIGI")
s=g(s,"const FS_BULU = ","""const FS_BULUKASAR = G_KEPALA + G_CAHAYA + `in vec3 vP, vN, vR; in vec2 vUV; in vec4 vX; out vec4 o; uniform float uLapis; void main(){ vec3 q = vR*vec3(330.0, 110.0, 330.0); q.y += 6.0*n3(vR*14.0); float h = n3(q)*0.7 + n3(vR*62.0)*0.3; if (h < 0.34 + 0.40*uLapis) discard; if (vR.z > 0.075 && abs(vR.x) < 0.066 && vR.y > 0.575 && vR.y < 0.715) discard; vec3 N = normalize(vN), V = normalize(uKam - vP); if (dot(N, V) < 0.0) N = -N; vec3 c = vec3(0.020, 0.015, 0.012)*(0.35 + 1.1*uLapis)*(0.7 + 0.7*h), d = vec3(0.0); float sh = bayang(vP, N); for (int i = 0; i < 4; i++) d += uLC[i]*clamp(dot(N, uLD[i])*0.6 + 0.4, 0.0, 1.0)*(i == 0 ? sh : 1.0); float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0); o = vec4(nada(c*(d + sekitar(N)) + rim*0.10*(uLC[1] + uLC[2])*uLapis), 1.0); }`;
const FS_BULU = """)
s=g(s,"bayang: S(VS_ORANG, FS_BAYANG) };","bayang: S(VS_ORANG, FS_BAYANG), kasar: S(VS_ORANG, FS_BULUKASAR) };")
s=g(s,"if (uSerag > 4.5) { float bk","if (uSerag > 4.5 && uSerag < 5.5) { float bk")
s=g(s,"tr = r.g[0].pb ? jp(","tr = r.g[0].pb || r.panjang ? jp(")
s=g(s,"jr = o.o.rambut && o.o.rambut.g[0].pb ? 7 : 2","jr = o.o.rambut && (o.o.rambut.g[0].pb || o.o.rambut.panjang) ? 7 : 2")
# wajah angker: x cekung mata, y air mata hitam, z urat dan busuk, w mulut
s=g(s,"uniform float uPotong; uniform vec3 uRambut;","uniform float uPotong; uniform vec4 uAngker; uniform vec3 uRambut;")
s=g(s,"  // cahaya\n  vec3 V = normalize(uKam - vP); float nv","  float lembek = 0.0; if (dot(uAngker, vec4(1.0)) > 0.01) { float dpn = step(0.055, vR.z), dr = n3(vR*120.0) - 0.5; vec2 e = vec2(abs(vR.x) - 0.0310, vR.y - 0.6555);\n    float bs = smoothstep(0.47, 0.66, n3(vR*15.0 + 11.0)*0.62 + n3(vR*47.0)*0.38); c = mix(c, c*vec3(0.34, 0.31, 0.27) + vec3(0.004, 0.006, 0.002), bs*uAngker.z*0.85); float v1 = abs(n3(vR*vec3(30.0, 21.0, 30.0) + 2.0) - 0.5), v2 = abs(n3(vR*vec3(66.0, 44.0, 66.0) + 8.0) - 0.5), ur = max(smoothstep(0.040, 0.004, v1), 0.7*smoothstep(0.050, 0.006, v2))*smoothstep(0.38, 0.62, n3(vR*8.0 + 5.0)); c = mix(c, vec3(0.045, 0.022, 0.050), ur*0.80*uAngker.z);\n    float sk = smoothstep(0.036, 0.009, length(e*vec2(0.92, 1.22)) + 0.009*dr); c = mix(c, vec3(0.010, 0.005, 0.007), sk*uAngker.x*dpn); float tm = 0.0; for (int k = 0; k < 5; k++) { float fk = float(k), s = step(0.0, vR.x), a1 = h21(vec2(fk, 3.0 + s)), x0 = 0.0310 + (fk - 2.0)*0.0068 + (a1 - 0.5)*0.004, tr = 0.650 - vR.y, x = abs(vR.x) - x0 - 0.0035*(n3(vec3(vR.y*46.0, fk*7.0, s*3.0)) - 0.5) - tr*0.05*(a1 - 0.3), pj = 0.022 + 0.115*a1*a1, w = 0.0011 + 0.0021*n3(vec3(vR.y*95.0, fk*5.0, 1.0 + s)); tm = max(tm, smoothstep(w + 0.0011, w*0.5, abs(x))*step(0.0, tr)*smoothstep(pj, pj*0.82, tr)); } tm *= dpn; c = mix(c, vec3(0.008, 0.003, 0.004), tm*uAngker.y); vec2 m = vec2(vR.x*0.72, vR.y - 0.5930); float mm = smoothstep(0.034, 0.012, length(m) + 0.022*(n3(vR*52.0) - 0.5)); float dl = 0.0; for (int k = 0; k < 4; k++) { float a1 = h21(vec2(float(k), 19.0)), x = vR.x - (a1 - 0.5)*0.042 - 0.003*(n3(vec3(vR.y*60.0, float(k)*4.0, 2.0)) - 0.5), t = 0.588 - vR.y; dl = max(dl, smoothstep(0.0030, 0.0012, abs(x))*step(0.0, t)*smoothstep(0.03 + 0.05*a1, 0.02 + 0.03*a1, t)); } mm = max(mm, dl)*dpn; c = mix(c, vec3(0.030, 0.002, 0.003), mm*uAngker.w); lembek = clamp(max(tm*uAngker.y, mm*uAngker.w), 0.0, 1.0); if (!gl_FrontFacing) c = vec3(0.004, 0.0, 0.001); }\n  // cahaya\n  vec3 V = normalize(uKam - vP); float nv")
s=g(s,"rg = mix(rg, 0.20, max(darah, lepuh*0.8));","rg = mix(rg, 0.20, max(darah, max(lepuh*0.8, lembek)));")
i=s.index("const FS_GIGI = "); j=s.index("\n",i); q=s[i:j]; q=g(q,"uniform vec4 uTanda; void main(){","uniform vec4 uTanda, uAngker; void main(){"); q=g(q,"vec3 d = vec3(0.0);","if (uAngker.w > 0.01) { float k = n3(vR*vec3(160.0, 90.0, 160.0)); c = mix(c, mix(vec3(0.33, 0.24, 0.10), vec3(0.05, 0.02, 0.015), smoothstep(0.35, 0.7, k)), uAngker.w*0.9); if (vX.x > 0.5) c = mix(c, vec3(0.05, 0.012, 0.02), uAngker.w); } vec3 d = vec3(0.0);"); s=s[:i]+q+s[j:]
s=g(s,"if (uSerag > 6.5) {","if (uSerag > 7.5) { float nd = n3(vR*vec3(9.0, 4.0, 9.0) + 2.0)*0.6 + n3(vR*27.0)*0.4; c = mix(c, vec3(0.035, 0.022, 0.016), smoothstep(0.46, 0.74, nd)*0.80); c = mix(c, vec3(0.050, 0.006, 0.006), smoothstep(0.62, 0.40, length(vec2(vR.x*1.6, vR.y - 0.47)*3.2) + 0.5*nd)*0.75*step(0.0, vR.z)); } else if (uSerag > 6.5) {")
# larik dari dua berkas
s=g(s,"this.ambil = a => new T[a[2]](buf, a[0], a[1]);","this.buf2 = null; this.ambil = a => new T[a[2]](a[3] ? this.buf2 : buf, a[0], a[1]);")
# pelukis baru
i=s.index("class Pelukis {"); j=s.index("async function muatManusia(R")
lk=s[i:j]; a=lk.index("  lukisOrang(o, VP, bayang) {"); b=lk.index("  adegan(kam, w, h, orang, o = {}) {"); lo=lk[a:b]
lo=g(lo,"gl.uniform4f(P.u.uAyun, 0, 0, 0, 0);","gl.uniform4f(P.u.uAyun, 0, 0, 0, 0); if (P.u.uLuar) gl.uniform1f(P.u.uLuar, 0); if (!bayang && P.u.uGaib) gl.uniform4fv(P.u.uGaib, g.gaib || [0, 0, 0, 0]);",2) if lo.count("gl.uniform4f(P.u.uAyun, 0, 0, 0, 0);")==2 else lo
lo=g(lo,"j === 2 || j === 3 || j === 5 || j === 7","j === 2 || j === 3 || j === 5 || j === 7")
lo=g(lo,"for (const [m, j] of [[o.kulit, 0], [o.baju, o.jas ? 0 : 1], [!g.tanpaCelana && o.celana, 0],","for (const [m, j] of [[!g.potong && o.kulit, 0], [!g.tanpaBaju && o.baju, o.jas ? 0 : 1], [!g.tanpaCelana && o.celana, 0], [o.rok, 8], [o.kafan, 0],")
lo=g(lo,"gl.disable(gl.CULL_FACE); let P = K.P.kulit; pakai(P);","gl.disable(gl.CULL_FACE); let P = K.P.kulit; pakai(P); gl.uniform1f(P.u.uPotong, g.potong || -9); gl.uniform4fv(P.u.uAngker, g.angker || [0, 0, 0, 0]);")
lo=g(lo,"gl.uniform3fv(P.u.uIris, g.iris || [0.33, 0.2, 0.12]);","gl.uniform3fv(P.u.uIris, g.iris || [0.33, 0.2, 0.12]); gl.uniform4fv(P.u.uNyala, g.nyala || [0, 0, 0, 0]);")
lo=g(lo,"P = K.P.gigi; pakai(P);","P = K.P.gigi; pakai(P); gl.uniform4fv(P.u.uAngker, g.angker || [0, 0, 0, 0]);")
lo=g(lo,"kn(o.baju, g.baju, o.jas ? 0 : 1);","if (g.kafan) gl.uniform1fv(P.u.uIkat, g.ikat); if (!g.tanpaBaju) kn(o.baju, g.baju, o.jas ? 0 : 1); if (o.rok) kn(o.rok, g.rok, 8); if (o.kafan) kn(o.kafan, g.kafan, 0);")
lo=g(lo,"gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }\n  }","""gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }
    if (g.bulu) { P = K.P.kasar; pakai(P); const n = this.dekatSekali ? 20 : 9, jl = this.jauh; this.jauh = true; for (let i = 1; i <= n; i++) { gl.uniform1f(P.u.uLapis, i / n); gl.uniform1f(P.u.uLuar, g.bulu * i / n); for (const m of [o.kulit, o.baju, o.celana]) gambar(m); } gl.uniform1f(P.u.uLuar, 0); this.jauh = jl; }
  }""")
s=s[:i]+"class Pelukis {\n"+lk[lk.index("  constructor(R) {"):lk.index("  matBayang(c, r) {")]+lk[lk.index("  tex(P, n, unit, t) {"):a]+lo+"""}
Object.assign(Pelukis.prototype, {
  setCahaya(P) { const gl = this.R.gl, u = P.u, C = this.cahaya; const a = (n, f, v) => { if (u[n]) gl[f](u[n], v); }; a('uKam', 'uniform3fv', this.kam.p); a('uLD', 'uniform3fv', C.LD.flat()); a('uLC', 'uniform3fv', C.LC.flat()); a('uSkyA', 'uniform3fv', C.A); a('uSkyB', 'uniform3fv', C.B); a('uSkyT', 'uniform3fv', C.T); if (u.uSM) gl.uniformMatrix4fv(u.uSM, false, this.SM); a('uT', 'uniform1f', this.waktu); a('uHDR', 'uniform1f', this.pasca ? 1 : 0); a('uKilat', 'uniform1f', this.kilat || 0); const S = this.senter; a('uSp', 'uniform3fv', S.p); a('uSd', 'uniform3fv', S.d); a('uSq', 'uniform4fv', S.q); a('uKabut', 'uniform4fv', this.kabut); if (u.tBayang) { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, this.tB); gl.uniform1i(u.tBayang, 7); } },
});
"""+s[j:]
s=s[:s.index("async function muatDokter(K")]
# pose dari gerak.js / adegan.js
def potong(src,a,b): i=src.index(a); return src[i:src.index(b,i)]
s+="""
// ---------------------------------------------------------------------------
// Gerak dan pose (diturunkan dari igd/js/gerak.js dan adegan.js)
// ---------------------------------------------------------------------------
"""+potong(ge,"const SP = Math.PI * 2","const BATUK")+potong(ge,"Object.assign(Orang.prototype, {","const Gerak = {")
b=potong(ge,"  berdiri(o, pos, yaw, P = {}) {","\n};\n"); d=potong(ad,"  dasarPose(o) {","\n"); tm=potong(ad,"  tempelTangan(o, s, g, j, k, d) {","  duduk(o, pos"); du=potong(ad,"  duduk(o, pos, yaw, tinggi, P = {}) {","\n\n  // ---------- pasien"); 
s+="const Pose = {\n  waktu: 0,\n"+d+"\n"+b+"\n"+tm+du+"\n};\n"
s=s.replace("'use strict';\n","'use strict';\nconst jp = (x, a, b) => (x < a ? a : x > b ? b : x), lrp = (a, b, t) => a + (b - a) * t;\n",1)
open(O+'tubuh.js','w').write(s)
# pascaproses: suasana horor
p=g(ps,"abs(p.y) > 0.010 + 0.0015*distance(p, uMata)","abs(p.y - uLantai) > 0.012 + 0.0018*distance(p, uMata)"); p=g(p,"P('pSR', PS_DALAM + PS_BUKA + `out vec4 o; uniform sampler2D tC;","P('pSR', PS_DALAM + PS_BUKA + `out vec4 o; uniform sampler2D tC; uniform float uLantai;"); p=g(p,"if (w.y < 0.012) return;","if (w.y - uLantai < 0.012) return;"); p=g(p,"{ tZ: this.tZ, tC: this.C.t }); if (bk || ao)","{ tZ: this.tZ, tC: this.C.t }, { uLantai: o.lantaiY || 0 }); if (bk || ao)")
p=g(p,"uniform float uFok, uBuka, uMaks, uPendar, uT, uVin, uKilat; void main(){ vec3 c = dasar(u);","""uniform float uFok, uBuka, uMaks, uPendar, uT, uVin, uKilat, uTakut, uPajan, uGoyah, uGelap; void main(){ vec2 mm = (u - uK.xy)/(uK.zw - uK.xy) - 0.5; vec2 uu = kl(u + mm*(dot(mm, mm) - 0.5)*uTakut*0.10 + uGoyah*0.012*vec2(sin(u.y*31.0 + uT*7.0), sin(u.x*23.0 + uT*5.0))); vec3 c = dasar(uu); if (uTakut > 0.02) { vec2 ab = mm*uTakut*0.018; c.r = mix(c.r, dasar(kl(uu + ab)).r, 0.85); c.b = mix(c.b, dasar(kl(uu - ab)).b, 0.85); }""")
p=g(p,"c *= 0.97 + uKilat*0.10;","c *= uPajan;")
i=p.index("vec3 x = max(vec3(0.0), c - 0.004), y ="); j=p.index("o = vec4(y, 1.0); }`);",i)
p=p[:i]+"""vec3 x = max(vec3(0.0), c - 0.0015), y = (x*(6.2*x + 0.5))/(x*(6.2*x + 1.7) + 0.06); float l = dot(y, vec3(0.299, 0.587, 0.114)); y = mix(vec3(l), y, 0.94 - 0.55*uTakut); y = mix(y, y*y*(3.0 - 2.0*y), 0.18); y *= mix(vec3(0.86, 1.0, 1.10), vec3(1.04, 1.0, 0.94), smoothstep(0.04, 0.60, l)); y += (fract(sin(dot(gl_FragCoord.xy + fract(uT)*vec2(61.0, 37.0), vec2(12.9898, 78.233)))*43758.5453) - 0.5)*(0.024 + 0.045*uTakut)*(1.0 - l*0.7); y *= 1.0 - uGelap; """+p[j:]
p=g(p,"uKilat: o.kilat || 0 }","uKilat: o.kilat || 0, uTakut: o.takut || 0, uPajan: o.pajan || 1, uGoyah: o.goyah || 0, uGelap: o.gelap || 0 }")
open(O+'pasca.js','w').write(p); print('tubuh',len(s)//1024,'KB pasca',len(p)//1024)
