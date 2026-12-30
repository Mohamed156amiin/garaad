// Zekâ oyunları: Sudoku, 2048, Sayı Kaydırma. Aynı tohum = aynı bulmaca, böylece iki arkadaş yarışabilir.
const ZEKA = (() => {
  const Z = {};
  // ---------- Sudoku ----------
  const ROW = i => (i / 9) | 0, COLU = i => i % 9, BOX = i => ((i / 27) | 0) * 3 + ((i % 9 / 3) | 0);
  function coz(g, rnd, lim) { // çözüm sayısı (lim'e kadar); ilk çözüm coz.s
    const r = Array(9).fill(0), c = Array(9).fill(0), b = Array(9).fill(0), v = g.slice(); let n = 0; coz.s = null;
    for (let i = 0; i < 81; i++) if (v[i]) { const m = 1 << v[i]; if ((r[ROW(i)] | c[COLU(i)] | b[BOX(i)]) & m) return 0; r[ROW(i)] |= m; c[COLU(i)] |= m; b[BOX(i)] |= m; }
    (function go() {
      let k = -1, best = 10, bm = 0; for (let i = 0; i < 81; i++) if (!v[i]) { const u = 1022 & ~(r[ROW(i)] | c[COLU(i)] | b[BOX(i)]); let q = u, z = 0; while (q) { q &= q - 1; z++; } if (z < best) { best = z; k = i; bm = u; if (z < 2) break; } }
      if (k < 0) { if (!n) coz.s = v.slice(); n++; return; } if (!best) return;
      const d = []; for (let x = 1; x < 10; x++) if (bm & 1 << x) d.push(x); if (rnd) M.kar(d, rnd);
      for (const x of d) { const m = 1 << x; v[k] = x; r[ROW(k)] |= m; c[COLU(k)] |= m; b[BOX(k)] |= m; go(); v[k] = 0; r[ROW(k)] ^= m; c[COLU(k)] ^= m; b[BOX(k)] ^= m; if (n >= lim) return; }
    })();
    return n;
  }
  Z.sudoku = {
    yeni(seed, lv) {
      const rnd = M.tohum(seed); coz(Array(81).fill(0), rnd, 1); const s = coz.s, g = s.slice(), hedef = [42, 34, 28][lv]; let n = 81;
      for (const i of M.kar(Array.from({ length: 81 }, (_, i) => i), rnd)) { if (n <= hedef) break; const x = g[i]; g[i] = 0; if (coz(g, null, 2) !== 1) g[i] = x; else n--; }
      return { g, v: g.slice(), s, sel: -1, note: 0, n: {} };
    },
    bad(z, i) { const x = z.v[i]; if (!x) return false; for (let j = 0; j < 81; j++) if (j !== i && z.v[j] === x && (ROW(j) === ROW(i) || COLU(j) === COLU(i) || BOX(j) === BOX(i))) return true; return false; },
    html(z, T) {
      const q = z.sel, x = q >= 0 ? z.v[q] : 0; let h = '<div class="su" dir="ltr">';
      for (let i = 0; i < 81; i++) { const pe = q >= 0 && (ROW(i) === ROW(q) || COLU(i) === COLU(q) || BOX(i) === BOX(q)), n = z.n[i]; h += `<button data-a="pz" data-v="c${i}" aria-label="${ROW(i) + 1}-${COLU(i) + 1}${z.v[i] ? ': ' + z.v[i] : ''}" class="${z.g[i] ? 'gv ' : ''}${i === q ? 'q ' : x && z.v[i] === x ? 'e ' : pe ? 'p ' : ''}${this.bad(z, i) ? 'x ' : ''}${i % 9 === 2 || i % 9 === 5 ? 'r ' : ''}${ROW(i) === 2 || ROW(i) === 5 ? 'd' : ''}">${z.v[i] || (n && n.length ? `<small>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => n.includes(k) ? k : '&nbsp;').join('')}</small>` : '')}</button>`; }
      const cnt = k => z.v.filter(y => y === k).length;
      return h + `</div><div class="np" dir="ltr">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-a="pz" data-v="n${k}"${cnt(k) >= 9 ? ' disabled' : ''}>${k}</button>`).join('')}</div><div class="tb"><button data-a="pz" data-v="e">${T('erase')}</button><button data-a="pz" data-v="t" class="${z.note ? 'on2' : ''}" aria-pressed="${!!z.note}">${T('note')}</button><button data-a="pz" data-v="h">${T('hint')}</button><button data-a="pzhow">${T('rules')}</button></div>`;
    },
    act(z, a) {
      const k = +a.slice(1), q = z.sel;
      if (a[0] === 'c') { z.sel = q === k ? -1 : k; return true; } if (a[0] === 't') { z.note ^= 1; return true; }
      if (a[0] === 'h') { const e = z.v.map((v, i) => i).filter(i => z.v[i] !== z.s[i]); if (!e.length) return false; const i = e.includes(q) ? q : e[(e.length / 2) | 0]; z.v[i] = z.s[i]; z.sel = i; z.yar = (z.yar || 0) + 1; return true; }
      if (q < 0 || z.g[q]) return false;
      if (a[0] === 'e') { z.v[q] = 0; delete z.n[q]; return true; }
      if (a[0] === 'n') { if (z.note && !z.v[q]) { const n = z.n[q] || []; z.n[q] = n.includes(k) ? n.filter(y => y !== k) : n.concat(k); } else { z.v[q] = z.v[q] === k ? 0 : k; delete z.n[q]; if (z.v[q]) for (let j = 0; j < 81; j++) if (z.n[j] && (ROW(j) === ROW(q) || COLU(j) === COLU(q) || BOX(j) === BOX(q))) z.n[j] = z.n[j].filter(y => y !== k); } return true; }
      return false;
    },
    key(z, e) { if (/^[1-9]$/.test(e)) return 'n' + e; if (e === 'Backspace' || e === 'Delete') return 'e'; const d = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e]; if (d) { const n = z.sel < 0 ? 40 : z.sel + d; return n >= 0 && n < 81 ? 'c' + n : ''; } return ''; },
    won: z => z.v.every((x, i) => x === z.s[i]) || z.v.every(x => x) && z.v.every((x, i) => !Z.sudoku.bad(z, i)),
    lost: () => false, pct: z => { let a = 0, b = 0; z.g.forEach((x, i) => { if (!x) { b++; if (z.v[i] === z.s[i]) a++; } }); return Math.floor(100 * a / b); }, coz
  };
  // ---------- 2048 ----------
  const HEDEF = [512, 1024, 2048];
  const ekle = z => { const e = []; z.b.forEach((v, i) => v || e.push(i)); if (!e.length) return; const r = M.tohum(z.seed * 31 + z.n * 7 + 1); z.y = e[(r() * e.length) | 0]; z.b[z.y] = r() < .9 ? 2 : 4; z.n++; };
  const kay = (b, d) => { // d: 0 sol 1 sağ 2 yukarı 3 aşağı
    const n = Array(16).fill(0), at = (l, k) => d < 2 ? l * 4 + (d ? 3 - k : k) : (d === 2 ? k : 3 - k) * 4 + l, mg = []; let p = 0, mv = false;
    for (let l = 0; l < 4; l++) { let w = 0, last = 0; for (let k = 0; k < 4; k++) { const i = at(l, k), v = b[i]; if (!v) continue; if (last === v) { n[at(l, w - 1)] = v * 2; p += v * 2; mg.push(at(l, w - 1)); last = 0; mv = true; } else { n[at(l, w)] = v; if (at(l, w) !== i) mv = true; w++; last = v; } } }
    return { n, p, mv, mg };
  };
  Z.ikibin = {
    yeni(seed, lv) { const z = { b: Array(16).fill(0), n: 0, p: 0, seed, h: HEDEF[lv], once: null, y: -1, mg: [] }; ekle(z); ekle(z); return z; },
    html(z, T) { const C = { 2: '#eef1f7', 4: '#dfe6f2', 8: '#b9d3f0', 16: '#8fb8e6', 32: '#5f98d6', 64: '#3b78bd', 128: '#f6d98a', 256: '#f3c75a', 512: '#f2b83a', 1024: '#e79a2b', 2048: '#1a8a5a' };
      return `<div class="t4 t2"><div><b>${z.p}</b>${T('score')}</div><div><b>${z.h}</b>${T('goal')}</div></div><div class="tk" id="tk" dir="ltr">${z.b.map((v, i) => `<div class="${i === z.y ? 'y' : z.mg.includes(i) ? 'm' : ''}" style="${v ? `background:${C[v] || '#7a1f2b'};color:${v >= 32 && v < 128 || v >= 2048 ? '#fff' : '#16233f'};font-size:${v > 999 ? 25 : v > 99 ? 31 : 37}px` : ''}">${v || ''}</div>`).join('')}</div><div class="ok" dir="ltr"><button data-a="pz" data-v="0" aria-label="←">${ok(180)}</button><button data-a="pz" data-v="2" aria-label="↑">${ok(270)}</button><button data-a="pz" data-v="3" aria-label="↓">${ok(90)}</button><button data-a="pz" data-v="1" aria-label="→">${ok(0)}</button></div><div class="tb"><button data-a="pz" data-v="u"${z.once ? '' : ' disabled'}>${T('undo')}</button><button data-a="pzhow">${T('rules')}</button></div>`; },
    act(z, a) { if (a === 'u') { if (!z.once) return false; const o = z.once; Object.assign(z, { b: o.b, p: o.p, n: o.n, once: null, y: -1, mg: [] }); return true; } if (!/^[0-3]$/.test(a)) return false; const r = kay(z.b, +a); if (!r.mv) return false; z.once = { b: z.b, p: z.p, n: z.n }; z.b = r.n; z.p += r.p; z.mg = r.mg; ekle(z); return true; },
    key: (z, e) => ({ ArrowLeft: '0', ArrowRight: '1', ArrowUp: '2', ArrowDown: '3' }[e] || ''), swipe: true,
    won: z => Math.max(...z.b) >= z.h, lost: z => !z.b.includes(0) && [0, 1, 2, 3].every(d => !kay(z.b, d).mv), pct: z => Math.floor(100 * (Math.log2(Math.max(...z.b)) - 1) / (Math.log2(z.h) - 1))
  };
  const ok = r => `<svg class="ic" viewBox="0 0 24 24" style="transform:rotate(${r}deg)"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;
  // ---------- Sayı Kaydırma ----------
  Z.kaydir = {
    yeni(seed, lv) { const N = 3 + lv, b = Array.from({ length: N * N }, (_, i) => (i + 1) % (N * N)), r = M.tohum(seed + 5); let e = N * N - 1, p = -1; for (let k = 0; k < N * N * 30 || b[N * N - 1]; k++) { const x = e % N, y = (e / N) | 0, o = []; if (x) o.push(e - 1); if (x < N - 1) o.push(e + 1); if (y) o.push(e - N); if (y < N - 1) o.push(e + N); const c = o.filter(i => i !== p), j = c[(r() * c.length) | 0]; b[e] = b[j]; b[j] = 0; p = e; e = j; } return { N, b, m: 0 }; },
    html(z, T) { return `<div class="ky" dir="ltr" style="grid-template-columns:repeat(${z.N},1fr);--f:${[40, 32, 25][z.N - 3]}px">${z.b.map((v, i) => v ? `<button data-a="pz" data-v="${i}" class="${v === i + 1 ? 'k' : ''}">${v}</button>` : '<span></span>').join('')}</div><div class="st">${T('moves')}: ${z.m}</div><div class="tb"><button data-a="pzhow">${T('rules')}</button></div>`; },
    act(z, a) { const i = +a, e = z.b.indexOf(0), N = z.N; if (!(i >= 0) || i === e) return false; const same = ((i / N) | 0) === ((e / N) | 0), col = i % N === e % N; if (!same && !col) return false; const d = (same ? 1 : N) * (i > e ? 1 : -1); for (let k = e; k !== i; k += d) { z.b[k] = z.b[k + d]; z.m++; } z.b[i] = 0; return true; },
    key(z, e) { const i = z.b.indexOf(0), N = z.N, x = i % N; return String({ ArrowLeft: x < N - 1 ? i + 1 : -1, ArrowRight: x ? i - 1 : -1, ArrowUp: i + N < N * N ? i + N : -1, ArrowDown: i - N }[e] ?? -1); },
    won: z => z.b.every((v, i) => v === (i + 1) % z.b.length), lost: () => false, pct: z => Math.floor(100 * z.b.filter((v, i) => v && v === i + 1).length / (z.b.length - 1))
  };
  return Z;
})();
if (typeof module !== 'undefined') module.exports = ZEKA;
