'use strict';
// Penggambar bersama: satu konteks WebGL2 menggambar adegan sekali (G-buffer), lalu melukisnya dengan 4 gaya
// dan menyalin hasilnya ke kanvas 2D masing-masing kartu. Potret pasukan memakai jalur yang sama.

const MATAHARI = satuan([-0.55, 0.64, 0.5]);
const GAYA = {
  realis: { sunC: [1.3, 1.13, 0.95], ambT: [0.42, 0.5, 0.63], ambB: [0.34, 0.31, 0.26], atas: '#5b8fd2', ufuk: '#d3e2ea', fog: '#cddbe2', fogJarak: 560, malam: 0, emisi: 1.0, kontras: 0.35, lampu: 0.3, awan: 1.0, latar: '#2b3342' },
  catair: { sunC: [1.12, 1.04, 0.92], ambT: [0.52, 0.56, 0.62], ambB: [0.44, 0.4, 0.33], atas: '#7fa8d8', ufuk: '#e6ebe6', fog: '#e2e6e1', fogJarak: 470, malam: 0, emisi: 0.95, kontras: 0.55, lampu: 0.3, awan: 1.0, latar: '#efe8da' },
  neon: { sunC: [0.2, 0.28, 0.55], ambT: [0.07, 0.09, 0.2], ambB: [0.05, 0.04, 0.1], atas: '#060a1d', ufuk: '#2b1f5c', fog: '#141039', fogJarak: 360, malam: 1, emisi: 1.45, kontras: 0.2, lampu: 1.7, awan: 0.55, latar: '#0d0b1e' },
  piksel: { sunC: [1.3, 1.15, 0.98], ambT: [0.46, 0.53, 0.68], ambB: [0.36, 0.31, 0.25], atas: '#4d86d8', ufuk: '#c2e2f2', fog: '#bfd8e6', fogJarak: 600, malam: 0, emisi: 1.1, kontras: 0.85, lampu: 0.35, awan: 1.0, latar: '#3b4a68' },
};
const URUTAN_GAYA = ['realis', 'catair', 'neon', 'piksel'];

function buatRenderer() {
  const kanvas = document.createElement('canvas');
  kanvas.width = 4; kanvas.height = 4;
  const gl = kanvas.getContext('webgl2', { antialias: false, alpha: false, depth: true, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL2 tidak tersedia');
  const P = {
    geo: buatProgram(gl, VS_GEO, FS_GEO), air: buatProgram(gl, VS_AIR, FS_AIR), bayang: buatProgram(gl, VS_BAYANG, FS_BAYANG),
    cahaya: buatProgram(gl, VS_LAYAR, FS_CAHAYA),
    realis: buatProgram(gl, VS_LAYAR, FS_REALIS), hari: buatProgram(gl, VS_LAYAR, FS_HARI), catair: buatProgram(gl, VS_LAYAR, FS_CATAIR), neon: buatProgram(gl, VS_LAYAR, FS_NEON), piksel: buatProgram(gl, VS_LAYAR, FS_PIKSEL),
  };
  const kosong = gl.createVertexArray();

  // peta bayangan
  const UB = 2048, bayang = { tex: gl.createTexture(), fbo: gl.createFramebuffer() };
  gl.bindTexture(gl.TEXTURE_2D, bayang.tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, UB, UB);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, bayang.fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, bayang.tex, 0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);

  const teks = (w, h, fmt, f = gl.LINEAR) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  function buatTarget(w, h) {
    const T = { w, h, g0: teks(w, h, gl.RGBA8, gl.NEAREST), g1: teks(w, h, gl.RGBA8, gl.NEAREST), z: teks(w, h, gl.DEPTH_COMPONENT24, gl.NEAREST), lit: teks(w, h, gl.RGBA8), fbo: gl.createFramebuffer(), fboL: gl.createFramebuffer() };
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.g0, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, T.g1, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, T.z, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('G-buffer tidak lengkap');
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fboL);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.lit, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return T;
  }
  function hapusTarget(T) { for (const k of ['g0', 'g1', 'z', 'lit']) gl.deleteTexture(T[k]); gl.deleteFramebuffer(T.fbo); gl.deleteFramebuffer(T.fboL); }

  // bidang air
  const vaoAir = gl.createVertexArray(); gl.bindVertexArray(vaoAir);
  const bAir = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bAir);
  const A = PETA_UK; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-A, -A, A, -A, A, A, -A, -A, A, A, -A, A]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

  const I = m4();
  const set = (p, nama, fn, ...v) => { const l = p.u[nama]; if (l !== undefined && l !== null) gl[fn](l, ...v); };

  // dunia = { statis:[vao], obj:[{vao,M,tint,emis,gerak,fase,tanpaBayang}], petir, air, peta, pusatBayang, HB, hit }
  function gambarGeometri(T, dunia, kam, t) {
    // 1. bayangan
    const pb = dunia.pusatBayang || [0, 0, 0], HB = dunia.HB || 150;
    const texel = HB * 2 / UB;
    const mata = tambah(pb, kali(dunia.matahari || MATAHARI, HB * 2.2));
    let V = m4lihat(mata, pb);
    const pc = m4titik(V, pb); V[12] -= pc[0] - Math.round(pc[0] / texel) * texel; V[13] -= pc[1] - Math.round(pc[1] / texel) * texel;
    const luz = m4kali(m4orto(-HB, HB, -HB, HB, 1, HB * 4.4), V);
    gl.bindFramebuffer(gl.FRAMEBUFFER, bayang.fbo); gl.viewport(0, 0, UB, UB);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 4);
    const pB = P.bayang; gl.useProgram(pB.p);
    gl.uniformMatrix4fv(pB.u.uLuz, false, luz); set(pB, 'uT', 'uniform1f', t);
    const gambar = (p, o) => {
      gl.uniformMatrix4fv(p.u.uM, false, o.M || I);
      set(p, 'uGerak', 'uniform1f', o.gerak || 0); set(p, 'uFase', 'uniform1f', o.fase || 0);
      if (p === P.geo) { gl.uniform3fv(p.u.uTint, o.tint || [1, 1, 1]); gl.uniform1f(p.u.uEmis, o.emis || 0); }
      gambarVAO(gl, o.vao);
    };
    for (const v of dunia.statis) gambar(pB, { vao: v });
    for (const o of dunia.obj) if (!o.tanpaBayang && !o.emis) gambar(pB, o);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // 2. G-buffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fbo); gl.viewport(0, 0, T.w, T.h);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0.5, 1, 0.5, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
    const pG = P.geo; gl.useProgram(pG.p);
    gl.uniformMatrix4fv(pG.u.uVP, false, kam.VP); gl.uniform3fv(pG.u.uCam, kam.mata); set(pG, 'uT', 'uniform1f', t);
    set(pG, 'uHit', 'uniform4fv', dunia.hit || [0, -999, 0, 99]);
    for (const v of dunia.statis) gambar(pG, { vao: v });
    for (const o of dunia.obj) gambar(pG, o);
    if (dunia.petir && dunia.petir.n) gambar(pG, { vao: { vao: dunia.petir.vao, count: dunia.petir.n, tipe: 0 } });
    if (dunia.air) {
      const pA = P.air; gl.useProgram(pA.p);
      gl.uniformMatrix4fv(pA.u.uVP, false, kam.VP); set(pA, 'uT', 'uniform1f', t); set(pA, 'uPetaUk', 'uniform1f', PETA_UK);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dunia.peta); set(pA, 'uPeta', 'uniform1i', 0);
      gl.bindVertexArray(vaoAir); gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    return luz;
  }

  function lukis(T, gayaId, kam, luz, dunia, t, opsi = {}) {
    const g = opsi.param || GAYA[gayaId], W3 = v => (typeof v === 'string' ? warna(v) : v);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    gl.bindVertexArray(kosong);
    // pencahayaan
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fboL); gl.viewport(0, 0, T.w, T.h);
    const pC = P.cahaya; gl.useProgram(pC.p);
    const tx = (unit, tex, nama, p) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); set(p, nama, 'uniform1i', unit); };
    tx(0, T.g0, 'tG0', pC); tx(1, T.g1, 'tG1', pC); tx(2, T.z, 'tZ', pC); tx(3, bayang.tex, 'uShadow', pC);
    gl.uniformMatrix4fv(pC.u.uInvVP, false, kam.invVP); gl.uniformMatrix4fv(pC.u.uLuz, false, luz);
    set(pC, 'uCam', 'uniform3fv', kam.mata); set(pC, 'uSun', 'uniform3fv', dunia.matahari || MATAHARI); set(pC, 'uCakram', 'uniform3fv', g.cakram || [0, 0, 0]); set(pC, 'uHangat', 'uniform1f', g.hangat || 0); set(pC, 'uSunC', 'uniform3fv', g.sunC);
    set(pC, 'uAmbT', 'uniform3fv', g.ambT); set(pC, 'uAmbB', 'uniform3fv', g.ambB);
    set(pC, 'uLangitAtas', 'uniform3fv', W3(g.atas)); set(pC, 'uLangitUfuk', 'uniform3fv', W3(g.ufuk)); set(pC, 'uFog', 'uniform3fv', W3(g.fog));
    set(pC, 'uFogJarak', 'uniform1f', g.fogJarak * (opsi.fogSkala || 1)); set(pC, 'uMalam', 'uniform1f', g.malam); set(pC, 'uT', 'uniform1f', t);
    set(pC, 'uEmisi', 'uniform1f', g.emisi); set(pC, 'uKontras', 'uniform1f', g.kontras); set(pC, 'uLampuKuat', 'uniform1f', g.lampu); set(pC, 'uAwan', 'uniform1f', g.awan);
    set(pC, 'uPakaiBayang', 'uniform1f', 1);
    const L = dunia.lampu || [], lp = new Float32Array(64), lc = new Float32Array(64), n = Math.min(16, L.length);
    for (let i = 0; i < n; i++) { lp.set([...L[i].p, L[i].r], i * 4); lc.set([...L[i].c, L[i].k], i * 4); }
    set(pC, 'uLampuP', 'uniform4fv', lp); set(pC, 'uLampuC', 'uniform4fv', lc); set(pC, 'uNLampu', 'uniform1i', n);
    const lat = opsi.latar ? [...warna(opsi.latar), 1] : [0, 0, 0, 0];
    set(pC, 'uLatar', 'uniform4fv', lat);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // sentuhan akhir ke layar
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, T.w, T.h);
    const pp = P[gayaId]; gl.useProgram(pp.p);
    tx(0, T.lit, 'tL', pp); tx(1, T.g1, 'tG1', pp); tx(2, T.z, 'tZ', pp);
    set(pp, 'uRes', 'uniform2f', T.w, T.h); set(pp, 'uNear', 'uniform1f', kam.near); set(pp, 'uFar', 'uniform1f', kam.far);
    set(pp, 'uSkala', 'uniform1f', opsi.skala || 1); set(pp, 'uT', 'uniform1f', t);
    set(pp, 'uFokus', 'uniform1f', kam.dist); set(pp, 'uTilt', 'uniform1f', opsi.tilt ?? 1); set(pp, 'uProj', 'uniform1f', 1 / Math.tan(kam.fov / 2));
    set(pp, 'uKuat', 'uniform1f', opsi.kuat ?? 1); set(pp, 'uMalam', 'uniform1f', g.malam || 0); set(pp, 'uHangat', 'uniform1f', g.hangat || 0); set(pp, 'uAO', 'uniform1f', opsi.ao ?? 1);
    set(pp, 'uBlok', 'uniform1f', opsi.blok || Math.max(2, Math.round(T.h / 190)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function siapkanUkuran(w, h) { if (kanvas.width !== w || kanvas.height !== h) { kanvas.width = w; kanvas.height = h; } }

  return { gl, kanvas, buatTarget, hapusTarget, gambarGeometri, lukis, siapkanUkuran };
}

function hitungKamera(k, asp) {
  const cp = Math.cos(k.pitch);
  const mata = tambah(k.target, [cp * Math.sin(k.yaw) * k.dist, Math.sin(k.pitch) * k.dist, cp * Math.cos(k.yaw) * k.dist]);
  const near = Math.max(0.3, k.dist * 0.02), far = k.far || 900;
  const fov = asp < 1.2 ? Math.min(1.3, 2 * Math.atan(Math.tan(k.fov / 2) * 1.2 / asp)) : k.fov;
  const V = m4lihat(mata, k.target), Pm = m4perspektif(fov, asp, near, far), VP = m4kali(Pm, V);
  return { mata, VP, invVP: m4balik(VP), near, far, fov, dist: k.dist };
}
