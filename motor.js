// Garaad oyun motoru: kurallar ve bilgisayar rakibi. Ekranla ilgili hiçbir şey içermez.
// Taraf 0 altta oynar (+ taşlar), taraf 1 üstte (- taşlar). Aynı kod arka planda (Worker) da çalışır.
function MOTOR() {
  const G = {};
  const has = (b, t) => (t ? v => v < 0 : v => v > 0);

  // ---------- Jar ve Dama: atlayarak taş alma ----------
  function jumper(N, conf) {
    const inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
    const ALL = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
    function from(s, i, onlyJump, out) {
      const v = s.b[i], a = Math.abs(v), t = v > 0 ? 0 : 1, x = i % N, y = (i / N) | 0;
      for (const [dx, dy] of conf.dirs(s, a, t, ALL)) {
        const nx = x + dx, ny = y + dy;
        if (!inb(nx, ny)) continue;
        const j = ny * N + nx, w = s.b[j];
        if (!w) { if (!onlyJump) out.push({ f: i, t: j, x: -1 }); continue; }
        if ((w > 0) === (v > 0)) continue;
        if (conf.safeKing && Math.abs(w) === 2 && a !== 2) continue;
        const jx = nx + dx, jy = ny + dy;
        if (inb(jx, jy) && !s.b[jy * N + jx]) out.push({ f: i, t: jy * N + jx, x: j });
      }
    }
    return {
      N, lim: conf.lim, must: s => conf.must(s),
      init: o => ({ b: conf.setup(), t: 0, n: 0, c: -1, o: o || {} }),
      moves(s) {
        const out = [];
        if (s.c >= 0) { from(s, s.c, true, out); return out; }
        const mine = has(s.b, s.t);
        for (let i = 0; i < N * N; i++) if (mine(s.b[i])) from(s, i, false, out);
        if (conf.must(s) && out.some(m => m.x >= 0)) return out.filter(m => m.x >= 0);
        return out;
      },
      ap(s, m) {
        const b = s.b.slice(), v = b[m.f], man = Math.abs(v) === 1;
        b[m.f] = 0; b[m.t] = v;
        const n = { b, t: s.t, n: m.x >= 0 ? 0 : s.n + 1, c: -1, o: s.o };
        if (m.x >= 0) b[m.x] = 0;
        let crowned = false;
        if (man && ((m.t / N) | 0) === (v > 0 ? 0 : N - 1)) { b[m.t] = v * 2; crowned = true; }
        if (man && conf.manProgress) n.n = 0;
        if (m.x >= 0 && !(crowned && conf.stopOnCrown)) {
          const more = []; from(n, m.t, true, more);
          if (more.length) { n.c = m.t; return n; }
        }
        n.t = 1 - s.t; return n;
      },
      ev(s) {
        let e = 0;
        for (let i = 0; i < N * N; i++) {
          const v = s.b[i]; if (!v) continue;
          const g = v > 0 ? 1 : -1, y = (i / N) | 0, x = i % N;
          const mid = N - 1 - Math.abs(2 * x - N + 1) / 2 - Math.abs(2 * y - N + 1) / 2;
          e += g * (Math.abs(v) === 2 ? conf.king + mid * 3 : 100 + (v > 0 ? N - 1 - y : y) * conf.adv + mid * 2);
        }
        return e;
      }
    };
  }
  G.jar = jumper(5, {
    lim: 60, king: 260, adv: 5, safeKing: true, must: s => !!s.o.must,
    dirs: (s, a, t, A) => s.o.diag ? A : A.slice(0, 4),
    setup: () => [...'----------++0--++++++++++'].map(c => c === '+' ? 1 : c === '-' ? -1 : 0)
  });
  G.dama = jumper(8, {
    lim: 80, king: 170, adv: 4, must: () => true, manProgress: true, stopOnCrown: true,
    dirs: (s, a, t, A) => { const d = A.slice(4); return a === 2 ? d : d.filter(q => q[1] === (t ? 1 : -1)); },
    setup: () => Array.from({ length: 64 }, (_, i) => { const x = i % 8, y = i >> 3; return (x + y) % 2 ? (y < 3 ? -1 : y > 4 ? 1 : 0) : 0; })
  });

  // ---------- Dokuz Taş ve Shax ----------
  const ADJ = [], MILLS = [], OF = [];
  for (let i = 0; i < 24; i++) {
    const r = i >> 3, k = i & 7, a = [r * 8 + (k + 1) % 8, r * 8 + (k + 7) % 8];
    if (k & 1) { if (r > 0) a.push(i - 8); if (r < 2) a.push(i + 8); }
    ADJ.push(a);
  }
  for (let r = 0; r < 3; r++) for (const k of [0, 2, 4, 6]) MILLS.push([r * 8 + k, r * 8 + k + 1, r * 8 + (k + 2) % 8]);
  for (const k of [1, 3, 5, 7]) MILLS.push([k, k + 8, k + 16]);
  for (let i = 0; i < 24; i++) OF.push(MILLS.filter(m => m.includes(i)));
  const inMill = (b, i) => OF[i].some(m => b[m[0]] === b[i] && b[m[1]] === b[i] && b[m[2]] === b[i]);
  const cnt = (b, g) => { let c = 0; for (const v of b) if (v === g) c++; return c; };
  function mill(shax) {
    const g = t => t ? -1 : 1;
    function steps(s) {
      const out = [], v = g(s.t), fly = !shax && cnt(s.b, v) === 3;
      for (let i = 0; i < 24; i++) if (s.b[i] === v) {
        if (fly) { for (let j = 0; j < 24; j++) if (!s.b[j]) out.push({ f: i, t: j, x: -1 }); }
        else for (const j of ADJ[i]) if (!s.b[j]) out.push({ f: i, t: j, x: -1 });
      }
      return out;
    }
    const can = (s, t) => { const v = g(t); for (let i = 0; i < 24; i++) if (s.b[i] === v) for (const j of ADJ[i]) if (!s.b[j]) return true; return false; };
    const settle = s => { // Shax: sıkışan oyuncuya rakibi yol açar
      if (shax && !s.r && !s.q && cnt(s.b, g(s.t)) >= 3 && !can(s, s.t)) { s.t = 1 - s.t; s.free = 1; }
      return s;
    };
    return {
      lim: 100, must: () => false,
      init: o => ({ b: Array(24).fill(0), t: 0, n: 0, h: shax ? [12, 12] : [9, 9], r: 0, q: 0, fj: -1, free: 0, o: o || {} }),
      moves(s) {
        const out = [];
        if (s.r) {
          const v = g(1 - s.t);
          for (let i = 0; i < 24; i++) if (s.b[i] === v) out.push({ f: -1, t: i, x: i });
          if (shax) return out;
          const open = out.filter(m => !inMill(s.b, m.t));
          return open.length ? open : out;
        }
        if (s.h[s.t]) { for (let i = 0; i < 24; i++) if (!s.b[i]) out.push({ f: -1, t: i, x: -1 }); return out; }
        const st = steps(s);
        if (s.free) { const ok = st.filter(m => { const b = s.b.slice(); b[m.t] = b[m.f]; b[m.f] = 0; return can({ b }, 1 - s.t); }); if (ok.length) return ok; }
        return st;
      },
      ap(s, m) {
        const n = { b: s.b.slice(), t: s.t, n: s.n, h: s.h.slice(), r: 0, q: s.q, fj: s.fj, free: 0, o: s.o }, v = g(s.t);
        if (s.r) {
          n.b[m.t] = 0; n.n = 0; n.t = 1 - s.t;
          if (s.q) { n.q = 0; n.t = s.t; }
          return settle(n);
        }
        if (m.f < 0) {
          n.b[m.t] = v; n.h[s.t]--; n.n = 0;
          const ml = inMill(n.b, m.t);
          if (shax) {
            if (ml && n.fj < 0) n.fj = s.t;
            n.t = 1 - s.t;
            if (!n.h[0] && !n.h[1]) { n.q = 1; n.r = 1; n.t = n.fj >= 0 ? n.fj : 1; }
            return n;
          }
          if (ml) n.r = 1; else n.t = 1 - s.t;
          return n;
        }
        n.b[m.f] = 0; n.b[m.t] = v; n.n++;
        if (inMill(n.b, m.t) && !s.free) { n.r = 1; return n; }
        n.t = 1 - s.t; return settle(n);
      },
      end(s) { // kaybeden taraf, yoksa -1
        if (s.h[0] || s.h[1] || s.q || s.r) return -1;
        return cnt(s.b, 1) < 3 ? 0 : cnt(s.b, -1) < 3 ? 1 : -1;
      },
      ev(s) {
        let e = (cnt(s.b, 1) + s.h[0] - cnt(s.b, -1) - s.h[1]) * 100;
        for (const m of MILLS) {
          const q = s.b[m[0]] + s.b[m[1]] + s.b[m[2]], z = !s.b[m[0]] + !s.b[m[1]] + !s.b[m[2]];
          if (z === 0) e += q === 3 ? 22 : q === -3 ? -22 : 0; else if (z === 1) e += q === 2 ? 12 : q === -2 ? -12 : 0;
        }
        for (let i = 0; i < 24; i++) if (s.b[i]) { let f = 0; for (const j of ADJ[i]) if (!s.b[j]) f++; e += s.b[i] * (f * 4 + ADJ[i].length); }
        if (shax && s.fj >= 0 && (s.h[0] || s.h[1])) e += s.fj ? -35 : 35;
        return e;
      }
    };
  }
  G.dokuz = mill(false); G.shax = mill(true);

  // ---------- Satranç: 1 piyon 2 at 3 fil 4 kale 5 vezir 6 şah ----------
  const KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const DI = [[1, 1], [1, -1], [-1, 1], [-1, -1]], OR = [[1, 0], [-1, 0], [0, 1], [0, -1]], KI = DI.concat(OR);
  const RAY = [], STEP = [];
  for (let i = 0; i < 64; i++) {
    const x = i & 7, y = i >> 3, ok = (a, b) => a >= 0 && b >= 0 && a < 8 && b < 8;
    RAY.push(KI.map(([dx, dy]) => { const r = []; for (let a = x + dx, b = y + dy; ok(a, b); a += dx, b += dy) r.push(b * 8 + a); return r; }));
    STEP.push([KN, KI].map(D => D.filter(([dx, dy]) => ok(x + dx, y + dy)).map(([dx, dy]) => (y + dy) * 8 + x + dx)));
  }
  function hit(b, i, by) { // i karesine 'by' tarafı saldırıyor mu
    const g = by ? -1 : 1, x = i & 7, y = i >> 3, py = y + g;
    if (py >= 0 && py < 8) { if (x > 0 && b[py * 8 + x - 1] === g) return true; if (x < 7 && b[py * 8 + x + 1] === g) return true; }
    for (const j of STEP[i][0]) if (b[j] === 2 * g) return true;
    for (const j of STEP[i][1]) if (b[j] === 6 * g) return true;
    for (let d = 0; d < 8; d++) for (const j of RAY[i][d]) { const v = b[j]; if (!v) continue; if (v === 5 * g || v === (d < 4 ? 3 : 4) * g) return true; break; }
    return false;
  }
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  const CEN = i => 3.5 - Math.max(Math.abs((i & 7) - 3.5), Math.abs((i >> 3) - 3.5));
  const PST = [0, 1, 2, 3, 4, 5, 6].map(p => Array.from({ length: 64 }, (_, i) => {
    const y = 7 - (i >> 3), x = i & 7, c = CEN(i);
    if (p === 1) return [0, 0, 4, 10, 20, 40, 75, 0][y] + (x > 2 && x < 5 ? (y === 1 ? -18 : 14) : 0) - (x === 0 || x === 7 ? 4 : 0);
    if (p === 2) return c * 16 - 30; if (p === 3) return c * 8 - 8 - (y === 0 ? 8 : 0);
    if (p === 4) return y === 6 ? 20 : (y === 0 && x > 2 && x < 5 ? 6 : 0); if (p === 5) return c * 3 - 3;
    if (p === 6) return y === 0 ? (x === 6 || x === 2 || x === 1 ? 28 : x === 0 || x === 7 ? 18 : 0) : -22 * Math.min(y, 3);
    return 0;
  }));
  const CR = { 63: 1, 56: 2, 7: 4, 0: 8, 60: 3, 4: 12 };
  G.satranc = {
    lim: 100, must: () => false, stale: true,
    init: o => ({ b: [-4, -2, -3, -5, -6, -3, -2, -4, ...Array(8).fill(-1), ...Array(32).fill(0), ...Array(8).fill(1), 4, 2, 3, 5, 6, 3, 2, 4], t: 0, k: 15, e: -1, n: 0, o: o || {} }),
    pm(s) {
      const b = s.b, out = [], g = s.t ? -1 : 1, en = 1 - s.t;
      const add = (f, t) => out.push({ f, t, x: b[t] ? t : -1 });
      const pawn = (f, t, x) => { if (t < 8 || t > 55) for (const p of [5, 4, 3, 2]) out.push({ f, t, x, p }); else out.push({ f, t, x }); };
      for (let i = 0; i < 64; i++) {
        const v = b[i] * g; if (v <= 0) continue;
        if (v === 1) {
          const u = i - 8 * g, x = i & 7;
          if (!b[u]) { pawn(i, u, -1); if ((i >> 3) === (s.t ? 1 : 6) && !b[u - 8 * g]) out.push({ f: i, t: u - 8 * g, x: -1 }); }
          for (const d of [-1, 1]) { if (x + d < 0 || x + d > 7) continue; const j = u + d; if (b[j] * g < 0) pawn(i, j, j); else if (j === s.e) out.push({ f: i, t: j, x: j + 8 * g }); }
        } else if (v === 2 || v === 6) {
          for (const j of STEP[i][v === 2 ? 0 : 1]) if (b[j] * g <= 0) add(i, j);
          if (v === 6 && (s.k & (s.t ? 12 : 3)) && !hit(b, i, en)) {
            if (s.k & (s.t ? 4 : 1) && !b[i + 1] && !b[i + 2] && !hit(b, i + 1, en)) out.push({ f: i, t: i + 2, x: -1 });
            if (s.k & (s.t ? 8 : 2) && !b[i - 1] && !b[i - 2] && !b[i - 3] && !hit(b, i - 1, en)) out.push({ f: i, t: i - 2, x: -1 });
          }
        } else for (let d = v === 4 ? 4 : 0; d < (v === 3 ? 4 : 8); d++) for (const j of RAY[i][d]) { if (b[j] * g > 0) break; add(i, j); if (b[j]) break; }
      }
      return out;
    },
    ap(s, m) {
      const b = s.b.slice(), v = b[m.f], a = Math.abs(v), g = v > 0 ? 1 : -1;
      if (m.x >= 0) b[m.x] = 0;
      b[m.f] = 0; b[m.t] = m.p ? m.p * g : v;
      if (a === 6 && Math.abs(m.t - m.f) === 2) { const r = m.t > m.f ? m.f + 3 : m.f - 4; b[(m.t + m.f) / 2] = b[r]; b[r] = 0; }
      return { b, t: 1 - s.t, k: s.k & ~(CR[m.f] || 0) & ~(CR[m.t] || 0), e: a === 1 && Math.abs(m.t - m.f) === 16 ? (m.t + m.f) / 2 : -1, n: a === 1 || m.x >= 0 ? 0 : s.n + 1, o: s.o };
    },
    bad: n => hit(n.b, n.b.indexOf(n.t ? 6 : -6), n.t),
    check: s => hit(s.b, s.b.indexOf(s.t ? -6 : 6), 1 - s.t),
    moves(s) { return this.pm(s).filter(m => !this.bad(this.ap(s, m))); },
    dead(s) { // iki tarafta da mat edecek taş yok
      let small = 0; for (const v of s.b) { const a = Math.abs(v); if (a === 1 || a > 3 && a < 6) return false; if (a === 2 || a === 3) small++; } return small < 2;
    },
    ev(s) {
      let e = 0, mat = 0, bw = 0, bb = 0; const ks = [0, 0];
      for (let i = 0; i < 64; i++) {
        const v = s.b[i]; if (!v) continue; const a = Math.abs(v), j = v > 0 ? i : i ^ 56;
        if (a === 6) { ks[v > 0 ? 0 : 1] = i; continue; }
        if (a > 1) mat += VAL[a]; if (a === 3) v > 0 ? bw++ : bb++;
        e += (VAL[a] + PST[a][j]) * (v > 0 ? 1 : -1);
      }
      e += (bw > 1 ? 30 : 0) - (bb > 1 ? 30 : 0);
      if (mat > 2600) e += PST[6][ks[0]] - PST[6][ks[1] ^ 56];
      else { // oyun sonu: şahlar ortaya, üstün taraf rakip şahı kenara iter
        e += CEN(ks[0]) * 12 - CEN(ks[1]) * 12;
        const d = Math.abs((ks[0] & 7) - (ks[1] & 7)) + Math.abs((ks[0] >> 3) - (ks[1] >> 3));
        if (e > 200) e += (14 - d) * 5 - CEN(ks[1]) * 14; else if (e < -200) e -= (14 - d) * 5 - CEN(ks[0]) * 14;
      }
      return e;
    }
  };

  // ---------- Türk daması: düz gider, en çok taş alan yol zorunlu, dama uzaktan uçar ----------
  const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function tcaps(b, i, ld) { // i'deki taşın atlayışları; ld: önceki atlayış yönü (geri dönüş yasak)
    const v = b[i], out = [], x = i & 7, y = i >> 3, king = Math.abs(v) === 2;
    for (let d = 0; d < 4; d++) {
      if (!king && d === (v > 0 ? 2 : 0)) continue; if (king && ld >= 0 && d === (ld + 2) % 4) continue;
      const [dx, dy] = D4[d]; let a = x + dx, c = y + dy; const ok = () => a >= 0 && c >= 0 && a < 8 && c < 8;
      if (king) while (ok() && !b[c * 8 + a]) { a += dx; c += dy; }
      if (!ok() || (b[c * 8 + a] > 0) === (v > 0) || !b[c * 8 + a]) continue;
      const q = c * 8 + a; a += dx; c += dy;
      while (ok() && !b[c * 8 + a]) { out.push({ f: i, t: c * 8 + a, x: q, d }); if (!king) break; a += dx; c += dy; }
    }
    return out;
  }
  const tjump = (b, m) => { const n = b.slice(), v = n[m.f]; n[m.f] = 0; n[m.x] = 0; n[m.t] = Math.abs(v) === 1 && (m.t >> 3) === (v > 0 ? 0 : 7) ? v * 2 : v; return n; };
  const tdeep = (b, i, ld) => { let z = 0; for (const m of tcaps(b, i, ld)) z = Math.max(z, 1 + tdeep(tjump(b, m), m.t, m.d)); return z; };
  G.tdama = {
    lim: 32, must: () => true,
    init: o => ({ b: Array.from({ length: 64 }, (_, i) => { const y = i >> 3; return y === 1 || y === 2 ? -1 : y === 5 || y === 6 ? 1 : 0; }), t: 0, n: 0, c: -1, ld: -1, o: o || {} }),
    moves(s) {
      let caps = [], z = 0; const g = s.t ? -1 : 1, b = s.b;
      for (let i = 0; i < 64; i++) if (b[i] * g > 0 && (s.c < 0 || s.c === i)) for (const m of tcaps(b, i, s.c < 0 ? -1 : s.ld)) { const q = tdeep(tjump(b, m), m.t, m.d); if (q > z) { z = q; caps = []; } if (q === z) caps.push(m); }
      if (caps.length || s.c >= 0) return caps;
      for (let i = 0; i < 64; i++) if (b[i] * g > 0) {
        const x = i & 7, y = i >> 3, k = Math.abs(b[i]) === 2;
        for (let d = 0; d < 4; d++) { if (!k && d === (g > 0 ? 2 : 0)) continue; const [dx, dy] = D4[d]; for (let a = x + dx, c = y + dy; a >= 0 && c >= 0 && a < 8 && c < 8 && !b[c * 8 + a]; a += dx, c += dy) { caps.push({ f: i, t: c * 8 + a, x: -1 }); if (!k) break; } }
      }
      return caps;
    },
    ap(s, m) {
      const v = s.b[m.f], man = Math.abs(v) === 1;
      if (m.x >= 0) { const b = tjump(s.b, m), n = { b, t: s.t, n: 0, c: -1, ld: -1, o: s.o }, d = m.t === m.f ? 0 : (m.t >> 3) < (m.f >> 3) ? 0 : (m.t >> 3) > (m.f >> 3) ? 2 : m.t > m.f ? 1 : 3; if (tcaps(b, m.t, d).length) { n.c = m.t; n.ld = d; } else n.t = 1 - s.t; return n; }
      const b = s.b.slice(); b[m.f] = 0; const up = man && (m.t >> 3) === (v > 0 ? 0 : 7); b[m.t] = up ? v * 2 : v;
      return { b, t: 1 - s.t, n: man ? ((m.t >> 3) !== (m.f >> 3) ? 0 : s.n) : s.n + 1, c: -1, ld: -1, o: s.o };
    },
    dead(s) { let a = 0, c = 0; for (const v of s.b) v > 0 ? a++ : v < 0 && c++; return a === 1 && c === 1 && s.c < 0 && !this.moves(s).some(m => m.x >= 0); },
    ev(s) { let e = 0; for (let i = 0; i < 64; i++) { const v = s.b[i]; if (v) { const y = i >> 3, x = i & 7, a = v > 0 ? 6 - y : y - 1; e += (v > 0 ? 1 : -1) * (Math.abs(v) === 2 ? 520 : 100 + a * a * 2 + (x > 1 && x < 6 ? 3 : 0)); } } return e; }
  };

  // ---------- Reversi ----------
  const RW = [90, -20, 12, 6, -20, -40, -3, -3, 12, -3, 5, 2, 6, -3, 2, 1], RP = Array.from({ length: 64 }, (_, i) => { const x = Math.min(i & 7, 7 - (i & 7)), y = Math.min(i >> 3, 7 - (i >> 3)); return RW[y * 4 + x]; });
  function rflip(b, i, g) { if (b[i]) return null; let out = null; for (let d = 0; d < 8; d++) { const r = RAY[i][d]; let k = 0; while (k < r.length && b[r[k]] === -g) k++; if (k && k < r.length && b[r[k]] === g) { out = out || []; for (let q = 0; q < k; q++) out.push(r[q]); } } return out; }
  const rmov = (b, t) => { const o = [], g = t ? -1 : 1; for (let i = 0; i < 64; i++) if (!b[i] && rflip(b, i, g)) o.push({ f: -1, t: i, x: -1 }); return o; };
  const fark = d => ({ w: d > 0 ? 0 : d < 0 ? 1 : -1, r: 'say' }), topla = b => { let d = 0; for (const v of b) d += v; return d; };
  G.reversi = {
    lim: 999, must: () => false, norep: true, show: true,
    init: o => { const b = Array(64).fill(0); b[28] = b[35] = 1; b[27] = b[36] = -1; return { b, t: 0, n: 0, o: o || {} }; },
    moves: s => rmov(s.b, s.t),
    ap(s, m) { const g = s.t ? -1 : 1, b = s.b.slice(); for (const j of rflip(b, m.t, g)) b[j] = g; b[m.t] = g; const n = { b, t: 1 - s.t, n: 0, o: s.o }; if (!rmov(b, n.t).length && rmov(b, s.t).length) { n.t = s.t; n.pas = 1; } return n; },
    fin(s) { return rmov(s.b, s.t).length ? null : fark(topla(s.b)); },
    puan: s => [s.b.filter(v => v > 0).length, s.b.filter(v => v < 0).length],
    ev(s) { let e = 0, c = 0; for (let i = 0; i < 64; i++) if (s.b[i]) { c++; e += s.b[i] * RP[i]; } if (c > 52) return topla(s.b) * 12 + e; return e + (rmov(s.b, 0).length - rmov(s.b, 1).length) * 7; }
  };

  // ---------- Dörtlü (7x6) ve Beş Taş (15x15) ----------
  function lines(W, H, K) { const L = [], P = Array.from({ length: W * H }, () => []); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const ex = x + dx * (K - 1), ey = y + dy * (K - 1); if (ex < 0 || ex >= W || ey >= H) continue; const l = Array.from({ length: K }, (_, k) => (y + dy * k) * W + x + dx * k); l.forEach(i => P[i].push(l)); L.push(l); } return { L, P }; }
  function row(W, H, K, T, drop) {
    const { L, P } = lines(W, H, K), sum = (b, l) => { let a = 0, c = 0; for (const i of l) { if (b[i] > 0) a++; else if (b[i] < 0) c++; } return a && c ? 0 : a || -c; };
    const E = {
      lim: 999, must: () => false, norep: true, L,
      init: o => ({ b: Array(W * H).fill(0), t: 0, n: 0, w: -1, l: null, o: o || {} }),
      moves(s) { const o = []; if (s.w >= 0) return o; if (drop) { for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) if (!s.b[y * W + x]) { o.push({ f: -1, t: y * W + x, x: -1 }); break; } } else for (let i = 0; i < W * H; i++) if (!s.b[i]) o.push({ f: -1, t: i, x: -1 }); return o; },
      ap(s, m) { const b = s.b.slice(), g = s.t ? -1 : 1; b[m.t] = g; let w = -1, l = null; for (const q of P[m.t]) if (Math.abs(sum(b, q)) === K) { w = s.t; l = q; break; } return { b, t: 1 - s.t, n: 0, w, l, o: s.o }; },
      fin(s) { return s.w >= 0 ? { w: s.w, r: 'sira' } : s.b.includes(0) ? null : { w: -1, r: 'dolu' }; },
      ev(s) {
        let e = 0; const c = [0, 0], d = [0, 0]; for (const l of L) { const q = sum(s.b, l); if (!q) continue; e += q > 0 ? T[q] : -T[-q]; const a = Math.abs(q), i = q > 0 ? 0 : 1; if (a === K - 1) c[i]++; else if (a === K - 2) d[i]++; }
        const g = s.t ? -1 : 1, m = s.t, r = 1 - m; if (drop) return e + g * T[2];
        return e + g * (c[m] ? 20000 : c[r] > 1 ? -9000 : d[m] > 1 && !c[r] ? 3000 : c[r] ? -200 : d[r] > 3 ? -300 : 60);
      }
    };
    if (!drop) E.pm = s => {
      if (s.w >= 0) return []; const b = s.b, near = new Set(), g = s.t ? -1 : 1; let any = false;
      for (let i = 0; i < W * H; i++) if (b[i]) { any = true; const x = i % W, y = (i / W) | 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const a = x + dx, c = y + dy; if (a >= 0 && c >= 0 && a < W && c < H && !b[c * W + a]) near.add(c * W + a); } }
      if (!any) return [{ f: -1, t: (W * H) >> 1, x: -1 }]; if (!near.size) return E.moves(s);
      const S = [1, 12, 90, 900, 1e5], o = []; for (const i of near) { let u = 0, v = 0; for (const l of P[i]) { const q = sum(b, l) * g; let e = 0; for (const j of l) if (b[j]) { e = 1; break; } if (!e) continue; if (q > 0) u += S[q]; else if (q < 0) v += S[-q]; } o.push({ f: -1, t: i, x: -1, z: u * 1.2 + v }); }
      o.sort((p, q) => q.z - p.z); return o[0].z >= 1e5 ? o.filter(m => m.z >= 1e5).slice(0, 3) : o.slice(0, 11);
    };
    return E;
  }
  G.dortlu = row(7, 6, 4, [0, 2, 12, 60, 0], true); G.besli = row(15, 15, 5, [0, 1, 9, 60, 420, 0], false);

  // ---------- Mangala (Türk kuralları, 48 taş) ----------
  G.mangala = {
    lim: 999, must: () => false, norep: true, show: true,
    init: o => ({ b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], t: 0, n: 0, end: 0, tr: [], o: o || {} }),
    moves(s) { const o = []; if (!s.end) for (let i = s.t * 7; i < s.t * 7 + 6; i++) if (s.b[i]) o.push({ f: -1, t: i, x: -1 }); return o; },
    ap(s, m) {
      const b = s.b.slice(), my = s.t * 7 + 6, en = 13 - s.t * 7, tr = []; let k = b[m.t], i = m.t; b[i] = 0;
      if (k > 1) { b[i] = 1; k--; tr.push(i); }
      while (k) { i = (i + 1) % 14; if (i === en) continue; b[i]++; k--; tr.push(i); }
      const n = { b, t: 1 - s.t, n: 0, end: 0, tr, o: s.o, al: -1 };
      if (i === my) n.t = s.t;
      else if (i >= s.t * 7 && i < my) { if (b[i] === 1 && b[12 - i]) { b[my] += b[12 - i] + 1; b[i] = b[12 - i] = 0; n.al = 12 - i; } }
      else if (b[i] % 2 === 0) { b[my] += b[i]; b[i] = 0; n.al = i; }
      const A = b.slice(0, 6).reduce((p, q) => p + q), B = b.slice(7, 13).reduce((p, q) => p + q);
      if (!A || !B) { if (!A) b[6] += B; else b[13] += A; for (let j = 0; j < 14; j++) if (j !== 6 && j !== 13) b[j] = 0; n.end = 1; }
      return n;
    },
    fin: s => s.end ? fark(s.b[6] - s.b[13]) : null, puan: s => [s.b[6], s.b[13]],
    ev(s) { let e = (s.b[6] - s.b[13]) * 20; for (let i = 0; i < 6; i++) e += s.b[i] - s.b[i + 7]; return e; }
  };

  // ---------- Hafıza: 20 kart, eşleri bul ----------
  const tohum = z => () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const kar = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  G.hafiza = {
    lim: 999, must: () => false, norep: true,
    init: o => ({ b: Array(20).fill(0), k: kar(Array.from({ length: 20 }, (_, i) => i >> 1), tohum((o && o.seed) | 0)), t: 0, n: 0, a: -1, ac: [], o: o || {} }),
    moves(s) { const o = []; for (let i = 0; i < 20; i++) if (!s.b[i] && i !== s.a) o.push({ f: -1, t: i, x: -1 }); return o; },
    ap(s, m) { const n = { ...s, b: s.b, a: -1, ac: [m.t] }; if (s.a < 0) { n.a = m.t; return n; } n.ac = [s.a, m.t]; if (s.k[s.a] === s.k[m.t]) { n.b = s.b.slice(); n.b[s.a] = n.b[m.t] = s.t ? -1 : 1; } else n.t = 1 - s.t; return n; },
    fin: s => s.b.includes(0) ? null : fark(topla(s.b)), puan: s => [s.b.filter(v => v > 0).length / 2, s.b.filter(v => v < 0).length / 2],
    think(s, list, level, ms, o) {
      const keep = [.35, .7, 1][level], seen = {}; list.forEach((e, n) => { const i = +e.split('.')[1]; if (tohum(i * 97 + n * 13 + (o.seed | 0))() < keep || n >= list.length - 1) seen[i] = s.k[i]; });
      const free = this.moves(s).map(m => m.t), kn = free.filter(i => i in seen), pick = a => a[(Math.random() * a.length) | 0];
      if (s.a >= 0) { const q = kn.find(i => seen[i] === s.k[s.a]); if (q !== undefined) return '-1.' + q; const u = free.filter(i => !(i in seen)); return '-1.' + pick(u.length ? u : free); }
      for (const i of kn) if (kn.some(j => j !== i && seen[j] === seen[i])) return '-1.' + i;
      const u = free.filter(i => !(i in seen)); return '-1.' + pick(u.length ? u : free);
    }
  };

  // ---------- Go: alan sayımı, komi 7,5, intihar yok, ko ----------
  const GT = {}; function geo(N) { // komşular ve köşegenler
    if (GT[N]) return GT[N]; const nb = [], dg = []; for (let i = 0; i < N * N; i++) { const x = i % N, y = (i / N) | 0, f = D => D.filter(([a, c]) => x + a >= 0 && y + c >= 0 && x + a < N && y + c < N).map(([a, c]) => (y + c) * N + x + a); nb.push(f(OR)); dg.push(f(DI)); }
    return GT[N] = { nb, dg, mk: new Int32Array(N * N), st: 0, q: new Int16Array(N * N) };
  }
  function nefes(g, b, i, max) { // grubun nefes sayısı (max'a kadar); g.q[0..g.len) grubun taşları
    const c = b[i], s = ++g.st, q = g.q; let h = 0, e = 1, l = 0; q[0] = i; g.mk[i] = s; g.lib = -1;
    while (h < e) { const N = g.nb[q[h++]]; for (let k = 0; k < N.length; k++) { const j = N[k]; if (g.mk[j] === s) continue; if (!b[j]) { g.mk[j] = s; g.lib = j; if (++l >= max) return l; } else if (b[j] === c) { g.mk[j] = s; q[e++] = j; } } }
    g.len = e; return l;
  }
  function koy(g, b, i, c, ko) { // taşı koyar; -1 yasak, yoksa alınan taş sayısı. g.ko yeni ko noktası
    if (b[i] || i === ko) return -1; b[i] = c; let cap = 0, son = -1; const N = g.nb[i];
    for (let k = 0; k < N.length; k++) if (b[N[k]] === -c && nefes(g, b, N[k], 1) === 0) { for (let e = 0; e < g.len; e++) b[g.q[e]] = 0; cap += g.len; son = N[k]; }
    if (!cap && nefes(g, b, i, 1) === 0) { b[i] = 0; return -1; }
    g.ko = cap === 1 && nefes(g, b, i, 2) === 1 && g.len === 1 ? son : -1; return cap;
  }
  function goz(g, b, i, c) { const N = g.nb[i], D = g.dg[i]; for (let k = 0; k < N.length; k++) if (b[N[k]] !== c) return false; let e = 0; for (let k = 0; k < D.length; k++) if (b[D[k]] === -c) e++; return e < (D.length < 4 ? 1 : 2); }
  function oyna(g, N, b, c, ko, last, rnd, rec) { // rastgele oyunu bitirir
    const emp = []; for (let i = 0; i < N * N; i++) if (!b[i]) emp.push(i); let pass = 0, z = N * N * 2;
    while (pass < 2 && z-- > 0) {
      let mv = -1;
      if (last >= 0) { const A = g.nb[last]; if (b[last] === -c && nefes(g, b, last, 2) === 1) mv = g.lib; else for (let k = 0; k < A.length; k++) if (b[A[k]] === c && nefes(g, b, A[k], 2) === 1) { mv = g.lib; break; } if (mv >= 0) { if (goz(g, b, mv, c) || koy(g, b, mv, c, ko) < 0) mv = -1; else if (nefes(g, b, mv, 2) < 2 && rnd() < .5) { /* kaçış yetmedi, yine de oynandı */ } } }
      if (mv < 0) { let n = emp.length; while (n > 0) { const r = (rnd() * n) | 0, i = emp[r]; n--; emp[r] = emp[n]; emp[n] = i; if (b[i] || goz(g, b, i, c)) continue; if (koy(g, b, i, c, ko) >= 0) { mv = i; break; } } }
      if (mv < 0) { pass++; ko = -1; last = -1; } else { pass = 0; ko = g.ko; last = mv; if (rec) rec(mv, c); if (z % 24 === 0) { emp.length = 0; for (let i = 0; i < N * N; i++) if (!b[i]) emp.push(i); } }
      c = -c;
    }
  }
  const sahip = (g, b, i) => { if (b[i]) return b[i]; const N = g.nb[i]; let c = 0; for (let k = 0; k < N.length; k++) { if (!b[N[k]]) return 0; if (c && b[N[k]] !== c) return 0; c = b[N[k]]; } return c; };
  let son = {};
  function say(s) { // iki pastan sonra: açıkça ölü taşlar kaldırılır, alanlar sayılır (iki telefonda da aynı sonuç)
    const N = s.N, kk = N + s.b.join(''); if (son.k === kk) return son.v; const g = geo(N), rnd = tohum(s.n * 7919 + N), own = new Float32Array(N * N), T = N > 13 ? 80 : 160;
    for (let r = 0; r < T; r++) { const b = Int8Array.from(s.b); oyna(g, N, b, r & 1 ? 1 : -1, -1, -1, rnd); for (let i = 0; i < N * N; i++) own[i] += sahip(g, b, i); }
    const b = s.b.slice(), done = new Set(), dead = []; for (let i = 0; i < N * N; i++) if (s.b[i] && !done.has(i)) { nefes(g, s.b, i, 1e9); const grp = Array.from(g.q.slice(0, g.len)); let o = 0; grp.forEach(j => { done.add(j); o += own[j] * s.b[j]; }); const pay = o / grp.length / T; let olu = pay < 0;
      if (!olu && pay < .5) { // rakibin çevirdiği geniş alanda kalmış birkaç taş: tek başına yaşayamaz
        const c = s.b[i], q = [i], g2 = new Set(q); let n = 0; for (let h = 0; h < q.length; h++) { if (s.b[q[h]] === c) n++; for (const j of g.nb[q[h]]) if (s.b[j] !== -c && !g2.has(j)) { g2.add(j); q.push(j); } }
        olu = n <= 5 && q.length < N * N * .75 && q.length >= n * 3;
      }
      if (olu) grp.forEach(j => { dead.push(j); }); }
    dead.forEach(j => b[j] = 0); let A = 0, B = 0; const see = new Set(), ter = Array(N * N).fill(0);
    for (let i = 0; i < N * N; i++) { if (b[i] > 0) A++; else if (b[i] < 0) B++; else if (!see.has(i)) { const q = [i]; see.add(i); let c = 0; for (let h = 0; h < q.length; h++) for (const j of g.nb[q[h]]) { if (b[j]) c |= b[j] > 0 ? 1 : 2; else if (!see.has(j)) { see.add(j); q.push(j); } } if (c === 1) A += q.length; if (c === 2) B += q.length; if (c === 1 || c === 2) q.forEach(j => ter[j] = c === 1 ? 1 : -1); } }
    son = { k: kk, v: { a: A, b: B + 7.5, dead, ter } }; return son.v;
  }
  G.go = {
    lim: 1e9, must: () => false, norep: true,
    init: o => { const N = [9, 13, 19].includes(o && +o.n) ? +o.n : 9; return { N, b: Array(N * N).fill(0), t: 0, n: 0, ko: -1, p: 0, cp: [0, 0], o: o || {} }; },
    moves(s) { if (s.p > 1) return []; const o = []; for (let i = 0; i < s.N * s.N; i++) if (this.ok(s, i)) o.push({ f: -1, t: i, x: -1 }); o.push({ f: -1, t: -1, x: -1 }); return o; },
    ok(s, i) { if (s.b[i] || i === s.ko) return false; const g = geo(s.N); for (const j of g.nb[i]) if (!s.b[j]) return true; return koy(g, s.b.slice(), i, s.t ? -1 : 1, s.ko) >= 0; },
    parse(s, e) { if (s.p > 1) return null; const m = /^-1\.(-1|\d{1,3})$/.exec(e); if (!m) return null; const t = +m[1]; return t < 0 || t < s.N * s.N && this.ok(s, t) ? { f: -1, t, x: -1 } : null; },
    ap(s, m) { const n = { N: s.N, b: s.b, t: 1 - s.t, n: s.n + 1, ko: -1, p: s.p + 1, cp: s.cp, o: s.o }; if (m.t < 0) return n; n.b = s.b.slice(); n.p = 0; const g = geo(s.N), c = koy(g, n.b, m.t, s.t ? -1 : 1, s.ko); n.ko = g.ko; if (c > 0) { n.cp = s.cp.slice(); n.cp[s.t] += c; } return n; },
    fin(s) { if (s.p < 2 && s.n < s.N * s.N * 3) return null; const q = say(s); return { w: q.a > q.b ? 0 : 1, r: 'alan' }; },
    puan: s => { const q = say(s); return [q.a, q.b]; }, say,
    think(s, list, level, ms) {
      const N = s.N, g = geo(N), rnd = Math.random, me = s.t ? -1 : 1, end = Date.now() + (ms || [300, 900, 2600][level]), cap = [90, 700, 1e9][level], own = new Float32Array(N * N);
      const mk = (b, c, ko, last) => { // düğüm ve ön bilgiler
        const d = { m: [], n: [], w: [], rn: [], rw: [], k: [], N: 0 }; let any = 0; for (let i = 0; i < N * N; i++) if (b[i]) any++;
        for (let i = 0; i < N * N; i++) { if (b[i] || i === ko || goz(g, b, i, c)) continue; const x = i % N, y = (i / N) | 0, h = Math.min(x, y, N - 1 - x, N - 1 - y); let p = h === 0 ? .3 : h === 1 ? .43 : h === 2 || h === 3 ? .55 : .5; if (h === 0 && any < N) p = .12; let near = 0; for (const j of g.nb[i]) { if (b[j]) near = 1; if (b[j] && nefes(g, b, j, 2) === 1) p = Math.max(p, b[j] === c ? .72 : .85); } if (last >= 0) { const q = Math.abs(last % N - x) + Math.abs(((last / N) | 0) - y); if (q <= 3) p += .07; } if (!near && any > N * 1.5 && h > 1) p += .02; d.m.push(i); d.n.push(0); d.w.push(0); d.rn.push(12); d.rw.push(12 * Math.min(p, .95)); d.k.push(null); }
        return d;
      };
      const base = Int8Array.from(s.b), lastE = list.length ? +list[list.length - 1].split('.')[1] : -1, root = mk(base, me, s.ko, lastE); let sims = 0;
      const pos = new Int32Array(N * N);
      while (sims < cap && ((sims & 7) || Date.now() < end)) {
        const b = base.slice(); let d = root, c = me, ko = s.ko, last = lastE; const path = [], who = new Int8Array(N * N), stamp = ++sims;
        for (; ;) {
          let bi = -1, bv = -1; for (let i = 0; i < d.m.length; i++) { const n = d.n[i], be = Math.sqrt(500 / (3 * n + 500)), v = (1 - be) * (n ? d.w[i] / n : 0) + be * d.rw[i] / d.rn[i] + (n ? .0 : .02); if (v > bv) { bv = v; bi = i; } }
          if (bi < 0) { path.push([d, -1, c]); break; }
          const m = d.m[bi]; if (koy(g, b, m, c, ko) < 0) { d.m.splice(bi, 1); d.n.splice(bi, 1); d.w.splice(bi, 1); d.rn.splice(bi, 1); d.rw.splice(bi, 1); d.k.splice(bi, 1); continue; }
          ko = g.ko; last = m; path.push([d, bi, c]); if (!who[m]) who[m] = c; c = -c;
          if (!d.k[bi]) { if (d.n[bi] < 2) break; d.k[bi] = mk(b, c, ko, last); break; } d = d.k[bi];
        }
        oyna(g, N, b, c, ko, last, rnd, (m, q) => { if (!who[m]) who[m] = q; });
        let sc = -7.5; for (let i = 0; i < N * N; i++) { const o = sahip(g, b, i); sc += o; own[i] += o; } const w = sc > 0 ? 1 : -1;
        for (const [q, i, c2] of path) { const r = w === c2 ? 1 : 0; if (i >= 0) { q.n[i]++; q.w[i] += r; } for (let j = 0; j < q.m.length; j++) if (who[q.m[j]] === c2) { q.rn[j]++; q.rw[j] += r; } }
      }
      if (!root.m.length) return '-1.-1';
      let bi = 0; for (let i = 1; i < root.m.length; i++) if (root.n[i] > root.n[bi]) bi = i;
      const wr = root.n[bi] ? root.w[bi] / root.n[bi] : .5; let open = 0; for (let i = 0; i < N * N; i++) if (Math.abs(own[i]) < sims * .75) open++;
      if (s.p === 1) { const q = say(s); if ((q.a > q.b ? 1 : -1) === me || wr < .04) return '-1.-1'; }
      if (s.n > N * N * .45 && open <= 1) return '-1.-1';
      return '-1.' + root.m[bi];
    }
  };

  // Tek kişilik bulmacalar (arkadaşla yarış): kuralları zeka.js içinde
  for (const k of ['sudoku', 'ikibin', 'kaydir']) G[k] = { pz: true, lim: 1, must: () => false, init: o => ({ b: [], t: 0, n: 0, o: o || {} }), moves: () => [] };

  // ---------- Ortak ----------
  const enc = m => m.f + '.' + m.t + (m.p ? '.' + m.p : '');
  const key = s => s.b.join('') + '|' + s.t + (s.k ?? '') + '|' + (s.e ?? '') + (s.c ?? '') + (s.r ? 'r' : '') + (s.h ? s.h : '') + (s.free || '');
  function result(g, s, keys) { // {w: kazanan 0/1 ya da -1 berabere, r: neden}
    const E = G[g];
    if (E.fin) return E.fin(s);
    if (E.end) { const l = E.end(s); if (l >= 0) return { w: 1 - l, r: 'az' }; }
    if (!E.moves(s).length) {
      if (E.stale && !E.check(s)) return { w: -1, r: 'pat' };
      return { w: 1 - s.t, r: E.stale ? 'mat' : 'yok' };
    }
    if (E.dead && E.dead(s)) return { w: -1, r: 'az' };
    if (s.n >= E.lim) return { w: -1, r: 'uzun' };
    const k = keys && key(s);
    if (keys && keys.filter(q => q === k).length >= 3) return { w: -1, r: 'tekrar' };
    return null;
  }
  function replay(g, o, list) { // hamle listesinden konumu kurar; geçersiz hamlede durur
    const E = G[g]; let s = E.init(o); const keys = [key(s)], st = [s], ok = [];
    for (const e of list) { const m = E.parse ? E.parse(s, e) : E.moves(s).find(q => enc(q) === e); if (!m) break; s = E.ap(s, m); keys.push(key(s)); st.push(s); ok.push(m); }
    return { s, keys, st, ok };
  }
  // Geri alma: c tarafının bir önceki karar anına döner, kalan hamle sayısını verir
  function undoTo(st, c) {
    let n = st.length - 1;
    while (n > 0) { n--; const q = st[n]; if (q.t === c && !(q.c >= 0) && !q.r) break; }
    return n;
  }
  const MATE = 1e6; let nodes = 0, stop = 0;
  function ab(E, s, d, a, b, ply) {
    if ((++nodes & 511) === 0 && Date.now() > stop) throw 0;
    if (E.fin) { const f = E.fin(s); if (f) return f.w < 0 ? 0 : f.w === s.t ? MATE - ply : ply - MATE; }
    if (E.end) { const l = E.end(s); if (l >= 0) return l === s.t ? ply - MATE : MATE - ply; }
    if (s.n >= E.lim) return 0;
    let ms = E.pm ? E.pm(s) : E.moves(s);
    const q = d <= 0;
    if (q) {
      const e = E.ev(s) * (s.t ? -1 : 1);
      if (d < -9) return e;
      if (!ms.length) return ply - MATE;
      if (!(E.must(s) && ms[0].x >= 0) && !s.r && !(s.c >= 0)) { if (e >= b) return e; if (e > a) a = e; ms = ms.filter(m => m.x >= 0 || m.p === 5); if (!ms.length) return e; }
    }
    if (ms.length > 1) { for (const m of ms) m.o = (m.x >= 0 ? 1000 + Math.abs(s.b[m.x]) * 16 - (m.f >= 0 ? Math.abs(s.b[m.f]) : 0) : (m.f >= 0 ? HI[m.f * 64 + m.t] : m.z || HI[m.t]) || 0) + (m.p || 0) * 50; ms.sort((p, r) => r.o - p.o); }
    let any = false, best = q ? a : -Infinity;
    for (const m of ms) {
      const n = E.ap(s, m); if (E.bad && E.bad(n)) continue; any = true;
      const same = n.t === s.t, nd = same && (n.r || n.c >= 0) ? d : d - 1;
      const v = same ? ab(E, n, nd, a, b, ply + 1) : -ab(E, n, nd, -b, -a, ply + 1);
      if (v > best) best = v; if (v > a) a = v;
      if (a >= b) { if (m.x < 0 && d > 0) { const h = m.f >= 0 ? m.f * 64 + m.t : m.t; HI[h] = Math.min(900, (HI[h] || 0) + d * d); } break; }
    }
    if (!any) return q ? a : E.stale && !E.check(s) ? 0 : ply - MATE;
    return best;
  }
  let HI = [];
  // seviye: 0 kolay, 1 orta, 2 zor
  function think(g, o, list, level, ms) {
    const E = G[g], { s, keys } = replay(g, o, list);
    if (E.think) return result(g, s) ? null : E.think(s, list, level, ms, o);
    const root = E.pm && !E.bad ? E.pm(s) : E.moves(s);
    if (!root.length) return null;
    if (root.length === 1) return enc(root[0]);
    const rnd = Math.random;
    if (level === 0 && rnd() < .3) return enc(root[(rnd() * root.length) | 0]);
    stop = Date.now() + (ms || [250, 700, 1800][level]); nodes = 0; HI = [];
    const maxd = [1, 3, 40][level], noise = [60, 14, 0][level];
    const L = root.map(m => ({ m, n: E.ap(s, m), v: 0, z: rnd() * noise, y: rnd() })).sort((a, b) => a.y - b.y);
    for (const r of L) r.seen = keys.includes(key(r.n));
    try {
      for (let d = 1; d <= maxd; d++) {
        let a = -Infinity; const nv = [];
        for (const r of L) {
          const same = r.n.t === s.t, lo = noise ? -Infinity : a;
          let v = r.seen ? 0 : same ? ab(E, r.n, d - 1, lo, Infinity, 1) : -ab(E, r.n, d - 1, -Infinity, -lo, 1);
          nv.push(v); if (v > a) { a = v; if (!noise && nv.length > 1) { /* yarım kalan derinlikte de en iyisi öne */ r.best = d; } }
        }
        L.forEach((r, i) => r.v = nv[i]);
        L.sort((p, q) => q.v + q.z - p.v - p.z);
        if (Math.abs(a) > MATE - 500) break;
      }
    } catch (e) { if (e !== 0) throw e; }
    return enc(L[0].m);
  }
  return { G, enc, key, result, replay, undoTo, think, tohum, kar, ADJ, MILLS };
}
if (typeof module !== 'undefined') module.exports = MOTOR;
