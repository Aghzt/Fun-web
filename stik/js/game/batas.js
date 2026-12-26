'use strict';
// Batas Suara: gas di HP mutlak, dan ikut bergeser kalau otopilot atau papan ketik mengubahnya.
{ let beda = 0; const kini = () => { const u = game.M && game.M.P, L = u && game.D.daftarSenjata(u), it = L && L[u.pil % Math.max(1, L.length)], q = it && SENJATA[it.s]; return q ? `${q.kd} ${it.n}` : ''; };
  Stik.pasang({ game: 'batas', letak: { right: '20px', bottom: '20px' }, main: () => game.hal === 'main' && game.kd.aktif, info: kini, opsi: () => ({ gas: Math.round((game.gasP || 0) * 200) / 200 }), putus: () => game.papan.jeda && game.hal === 'main' && game.kd.baru.push('jeda'),
    tiap: (p, dt) => { if (p.gas === null) return; const v = Math.round((game.gasP || 0) * 200) / 200; beda = Math.abs(v - p.gas) > 0.03 ? beda + dt : 0; if (beda > 0.35) { beda = 0; game.kd.gHp = v; Stik.kirim(p.no, { k: 'gas', v }); } } }); }
