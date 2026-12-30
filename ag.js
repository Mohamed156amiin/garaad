// Uzaktan oynama. Oda = değişmez bir olay listesi; iki telefon da aynı listeden aynı oyunu kurar.
// Bağlantı koparsa hamleler telefonda bekler, bağlanınca kendiliğinden gider.
const AG = (() => {
  const HARF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const base = () => AYAR.veritabani.replace(/\/+$/, '') + '/r/';
  const id = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), v => HARF[v % 32]).join('');
  async function req(path, method, body) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    try {
      const r = await fetch(base() + path + '.json', { method: method || 'GET', body: body && JSON.stringify(body), signal: c.signal });
      if (r.status === 401 || r.status === 403) return { denied: true };
      if (!r.ok) throw Error('http ' + r.status);
      return { v: await r.json() };
    } finally { clearTimeout(t); }
  }
  async function create(g, o, side, me) {
    let red = 0;
    for (let i = 0; i < 5; i++) {
      const kod = id(6), r = await req(kod + '/i', 'PUT', { g, o: JSON.stringify(o), c: side, h: { u: me.u, n: me.n }, z: Date.now() });
      if (!r.denied) return kod; red++;
    }
    throw Error(red > 4 ? 'izin' : 'kod');
  }
  async function join(kod, me) { // {err} ya da {slot}
    const r = await req(kod); if (r.denied || !r.v || !r.v.i || !oyunVar(r.v.i.g)) return { err: 'badcode' };
    if (r.v.i.h.u === me.u) return { slot: 0, room: r.v };
    if (!r.v.j) { await req(kod + '/j', 'PUT', { u: me.u, n: me.n }); const q = await req(kod); r.v = q.v; }
    return r.v.j && r.v.j.u === me.u ? { slot: 1, room: r.v } : { err: 'full' };
  }
  const oyunVar = g => typeof g === 'string' && Object.prototype.hasOwnProperty.call(M.G, g);
  const list = l => { const out = []; if (l) for (let i = 0; l[i]; i++) out.push(l[i]); return out; };
  // Olay listesinden oyunun durumu. k: m hamle, r bırak, u geri alma isteği, a kabul, d ret, n yeni oyun isteği, c mesaj
  function reduce(room, log) {
    let o = {}; try { o = JSON.parse(room.o) || {}; } catch (e) { }
    const E = M.G[room.g], S = { tur: 0, mv: [], over: null, ask: null, chat: null, o }; let host = room.c ? 1 : 0, st, keys;
    const reset = () => { S.pr = [0, 0]; st = [E.init(o.seed === undefined ? o : { ...o, seed: o.seed + S.tur })]; keys = [M.key(st[0])]; S.mv = []; S.over = null; S.ask = null; };
    reset();
    log.forEach((e, n) => {
      if (e.s !== 0 && e.s !== 1) return; const col = e.s ^ host, s = st[st.length - 1];
      if (e.k === 'm' && !S.over && s.t === col) {
        const m = E.parse ? E.parse(s, e.v) : E.moves(s).find(q => M.enc(q) === e.v); if (!m) return;
        const q = E.ap(s, m); st.push(q); keys.push(M.key(q)); S.mv.push(e.v); S.ask = null; S.over = M.result(room.g, q, keys);
      } else if (E.pz && e.k === 'f' && !S.over) { S.over = { w: col, r: 'once' }; S.pr[e.s] = 100; } else if (E.pz && e.k === 'g' && !S.over && /^\d{1,2}$/.test(e.v)) S.pr[e.s] = +e.v;
      else if (e.k === 'r' && !S.over) { S.over = { w: 1 - col, r: 'birak' }; S.ask = null; }
      else if (e.k === 'u' && !S.over && st.slice(0, -1).some(q => q.t === col)) S.ask = { k: 'u', s: e.s, n };
      else if (e.k === 'n' && S.over) { if (S.ask && S.ask.k === 'n' && S.ask.s !== e.s) { host ^= 1; S.tur++; reset(); } else S.ask = { k: 'n', s: e.s, n }; }
      else if (e.k === 'a' && S.ask && S.ask.s !== e.s) {
        if (S.ask.k === 'n') { host ^= 1; S.tur++; reset(); }
        else { const n = M.undoTo(st, S.ask.s ^ host); st.length = n + 1; keys.length = n + 1; S.mv.length = n; S.ask = null; }
      } else if (e.k === 'd' && S.ask && S.ask.s !== e.s) { S.no = n; S.ask = null; }
      else if (e.k === 'c' && /^q[0-7]$/.test(e.v)) S.chat = { s: e.s, v: e.v, n };
    });
    S.host = host; S.o2 = o.seed === undefined ? o : { ...o, seed: o.seed + S.tur }; return S;
  }
  function open(kod, slot, game, change) {
    let es, dead = false, ret = 0, room = game.oda || {}, timer, busy = false, on = false, last = Date.now();
    game.kuyruk = game.kuyruk || [];
    const emit = () => { const l = list(room.l), ids = new Set(l.map(e => e.i)); game.kuyruk = game.kuyruk.filter(e => !ids.has(e.i)); game.oda = room; change(on); };
    const put = (path, d) => {
      const p = path.split('/').filter(Boolean);
      if (!p.length) { room = d || {}; return; }
      let q = room; p.slice(0, -1).forEach(k => { if (!q[k] || typeof q[k] !== 'object') q[k] = {}; q = q[k]; });
      if (d === null) delete q[p[p.length - 1]]; else q[p[p.length - 1]] = d;
    };
    const full = async () => { const r = await req(kod); if (r.v && !dead) { room = r.v; on = true; emit(); } };
    function connect() {
      if (dead) return; clearTimeout(timer); if (es) es.close();
      es = new EventSource(base() + kod + '.json'); last = Date.now();
      const h = (e, patch) => { last = Date.now(); const { path, data } = JSON.parse(e.data); if (patch) for (const k in data) put(path + '/' + k, data[k]); else put(path, data); on = true; emit(); pump(); };
      es.addEventListener('put', e => h(e)); es.addEventListener('patch', e => h(e, true)); es.addEventListener('keep-alive', () => { last = Date.now(); });
      es.onerror = () => { if (on) { on = false; change(on); } es.close(); clearTimeout(timer); timer = setTimeout(connect, 2500); };
    }
    async function pump() {
      if (busy || dead) return; busy = true;
      try {
        while (game.kuyruk.length && !dead) {
          const e = game.kuyruk[0], n = list(room.l).length, r = await req(kod + '/l/' + n, 'PUT', e);
          if (r.denied) { await full(); if (game.kuyruk[0] === e) await new Promise(q => setTimeout(q, Math.min(8000, 300 * 2 ** ret++))); }
          else { put('l/' + n, r.v); ret = 0; emit(); }
        }
      } catch (e) { if (on) { on = false; change(on); } clearTimeout(timer); timer = setTimeout(() => { connect(); }, 2500); }
      busy = false;
    }
    const wake = () => { if (!dead && document.visibilityState !== 'hidden') connect(); };
    const guard = setInterval(() => { if (Date.now() - last > 70000) connect(); else if (game.kuyruk.length) pump(); }, 5000);
    addEventListener('online', wake); document.addEventListener('visibilitychange', wake); connect();
    return {
      send(k, v) { game.kuyruk.push({ k, s: slot, i: id(8), ...(v ? { v } : {}) }); change(on); pump(); },
      log: () => list(room.l).concat(game.kuyruk), room: () => room,
      close() { dead = true; clearInterval(guard); clearTimeout(timer); es && es.close(); removeEventListener('online', wake); document.removeEventListener('visibilitychange', wake); }
    };
  }
  return { create, join, open, reduce, var: () => !!AYAR.veritabani };
})();
