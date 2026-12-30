// Garaad: ekranlar, kayıt ve oyun akışı
{
  const $ = i => document.getElementById(i), hd = $('hd'), mn = $('mn'), nv = $('nv'), dlg = $('dlg'), to = $('to');
  const esc = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const OYUN = ['jar', 'shax', 'dokuz', 'satranc', 'dama', 'tdama', 'go', 'mangala', 'reversi', 'dortlu', 'besli'], ZEK = ['hafiza', 'sudoku', 'ikibin', 'kaydir'], HEP = OYUN.concat(ZEK);
  const pz = g => !!M.G[g].pz, WEB = /\.github\.io$/.test(location.hostname);
  if (WEB && navigator.serviceWorker) navigator.serviceWorker.register('sw.js').catch(() => { });
  const COL = ['#1d3a6b', '#123a8c', '#0b2a5b', '#0e4d5a', '#2b687e', '#4a6a86', '#1a7558', '#0f5132', '#5a6f5b', '#43524a', '#7a1f2b', '#a11d1d', '#9a3b22', '#a84200', '#7d4c50', '#5b2a86', '#3f4d63', '#4b4b4b', '#1f2937', '#0f172a'];
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  // ---------- Kayıt ----------
  const KEY = 'garaad1';
  let S = { v: 1, u: rid() + rid(), n: '', dil: '', mod: 'auto', big: 0, ses: 1, col: 0, lv: 1, my: 0, must: 0, diag: 0, gn: 9, best: {}, games: [], hist: [], done: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v) S = { ...S, ...o }; } catch (e) { }
  S.games = S.games.filter(g => g && M.G[g.g]);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  if (!S.dil) { const l = (navigator.language || '').slice(0, 2); S.dil = l === 'tr' || l === 'en' ? l : 'so'; }
  const T = k => { const v = METIN[k]; if (!v) return k; const i = DILLER.findIndex(d => d[0] === S.dil); return v[i] || v[0]; };

  const P = { z: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11.200V15h6v-.800A6 6 0 0 0 12 3z"/>', o: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 3v18M3 12h18"/>', f: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6"/>', t: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM12 15v5M8 20h8"/>', a: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', l: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', p: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>', q: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.500c-.7.4-1 .8-1 1.500M12 17v.1"/>', b: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', c: '<path d="M5 12l5 5 9-10"/>' };
  const ic = k => `<svg class="ic" viewBox="0 0 24 24">${P[k]}</svg>`;
  const LOGO = '<svg class="lg" viewBox="0 0 120 120"><rect width="120" height="120" rx="27" fill="#16307a"/><g fill="none" stroke="#f0b73a" stroke-width="4.5" stroke-linejoin="round"><rect x="24" y="24" width="72" height="72"/><rect x="24" y="24" width="72" height="72" transform="rotate(45 60 60)"/></g><g transform="translate(60 60) scale(.9) translate(-60 -57)"><path d="M60 36a10.5 10.5 0 0 1 6.600 18.700L73 59.500l-5 4c1 9 4.5 14 9.5 19.500h-35C47.5 77.5 51 72.5 52 63.500l-5-4 6.400-4.800A10.5 10.5 0 0 1 60 36z" fill="#fff"/><rect x="39" y="80.500" width="42" height="7.500" rx="3" fill="#fff"/></g></svg>';

  // ---------- Görünüm ----------
  const mq = matchMedia('(prefers-color-scheme:dark)');
  function look() {
    const R = document.documentElement, th = R.dataset.theme, d = S.mod === 'dark' || S.mod === 'auto' && (th ? th === 'dark' : mq.matches);
    R.classList.toggle('D', d); R.classList.toggle('B', !!S.big); R.style.setProperty('--c', COL[S.col] || COL[0]); R.lang = S.dil; R.dir = S.dil === 'ar' ? 'rtl' : 'ltr';
  }
  mq.addEventListener && mq.addEventListener('change', look); new MutationObserver(look).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  let tt; const toast = x => { to.textContent = x; to.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => to.classList.remove('on'), 2600); };
  let ac; const tik = (f, d) => { if (!S.ses) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + d); g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } };

  // ---------- Bilgisayar rakibi arka planda düşünür, ekran donmaz ----------
  let wk = null, wn = 0; const wait = new Map();
  function worker() {
    if (wk !== null) return wk;
    try {
      const src = '(' + (() => { onmessage = e => { const d = e.data; let r = null; try { r = MO.think(...d.a); } catch (x) { } postMessage({ i: d.i, r }); }; }).toString() + ')()';
      wk = new Worker(URL.createObjectURL(new Blob(['const MO=(' + MOTOR.toString() + ')();' + src], { type: 'text/javascript' })));
      wk.onmessage = e => { const f = wait.get(e.data.i); wait.delete(e.data.i); f && f(e.data.r); };
      wk.onerror = () => { wk = false; for (const f of wait.values()) f(undefined); wait.clear(); };
    } catch (e) { wk = false; }
    return wk;
  }
  const think = (...a) => new Promise(ok => {
    const local = () => setTimeout(() => ok(M.think(a[0], a[1], a[2], a[3], 300)), 30);
    const w = worker(); if (!w) return local();
    const i = ++wn, t = setTimeout(() => { if (wait.delete(i)) { w.terminate(); wk = null; local(); } }, 7000);
    wait.set(i, r => { clearTimeout(t); r ? ok(r) : local(); }); w.postMessage({ i, a });
  });

  // ---------- Sayfalar ----------
  let page = ['home'], G = null, L = null; const stack = [];
  const go = (...p) => { stack.push(page); show(p); };
  const back = () => { closeDlg(); show(stack.pop() || ['home']); };
  const root = p => { stack.length = 0; show([p]); };
  function show(p) {
    if (p[0] !== 'game' && p[0] !== 'pz' && p[0] !== 'room') leave(); if (p[0] !== 'learn') L = null;
    page = p; draw(); mn.scrollTop = 0;
  }
  const TABS = { home: 'games', mind: 'mind', friend: 'friend', score: 'score', set: 'settings' };
  function draw() {
    const [p, a] = page, isTab = p in TABS;
    let title = isTab ? (p === 'home' ? 'Garaad' : T(TABS[p])) : p === 'start' || p === 'learn' ? T(a) : p === 'room' ? T('invite') : G ? T(G.g) : '';
    hd.innerHTML = (isTab ? LOGO : `<button class="b" data-a="back" aria-label="${T('back')}">${ic('b')}</button>`) + `<h1>${title}</h1>` + (G && G.m === 'net' ? `<small id="net" class="${G.on ? 'on' : ''}"><i></i></small>` : '');
    nv.hidden = p === 'game' || p === 'pz' || p === 'learn'; nv.style.display = nv.hidden ? 'none' : '';
    nv.innerHTML = [['home', 'o'], ['mind', 'z'], ['friend', 'f'], ['score', 't'], ['set', 'a']].map(([k, i]) => `<button data-a="root" data-v="${k}" class="${p === k || p === 'start' && k === (ZEK.includes(a) ? 'mind' : 'home') || p === 'room' && k === 'friend' ? 'a' : ''}">${ic(i)}${T(TABS[k])}</button>`).join('');
    try { mn.innerHTML = PAGE[p](a); } catch (e) { console.error(e); if (p !== 'home') return root('home'); }
    if (p === 'game') { const h = CIZ.h(G.g); $('bd').setAttribute('viewBox', `0 0 100 ${h}`); $('bd').parentNode.style.setProperty('--o', 100 / h); board(); } if (p === 'pz') zciz(); if (p === 'learn') { const h = CIZ.h(a); $('bd').setAttribute('viewBox', `0 0 100 ${h}`); $('bd').parentNode.style.setProperty('--o', 100 / h); lboard(); }
  }
  const sw = (k, t) => `<button class="i ${S[k] ? 'on' : ''}" data-a="tog" data-v="${k}" role="switch" aria-checked="${!!S[k]}"><span><b>${t}</b></span><i class="s"></i></button>`;
  const seg = (k, a) => `<div class="sg">${a.map(([v, t]) => `<button data-a="seg" data-k="${k}" data-v="${v}" class="${String(S[k]) === String(v) ? 'a' : ''}" aria-pressed="${String(S[k]) === String(v)}">${t}</button>`).join('')}</div>`;
  const row = (a, v, i, t, s) => `<button class="i" data-a="${a}" data-v="${v}"><em>${ic(i)}</em><span><b>${t}</b>${s}</span></button>`;
  const colNames = g => g === 'jar' ? ['stones', 'sticks'] : g === 'go' || g === 'reversi' || g === 'besli' ? ['black', 'white'] : g === 'dortlu' ? ['gold', 'red'] : g === 'mangala' || g === 'hafiza' ? ['player1', 'player2'] : ['white', 'black'];
  const DEMO = {}; for (const g of [...OYUN, 'hafiza']) { // kapak resimleri: gerçek oyundan örnek konum
    let s = M.G[g].init({}), z = 7; const rnd = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < { jar: 0, shax: 13, dokuz: 11, satranc: 8, dama: 5, tdama: 6, go: 22, mangala: 3, reversi: 14, dortlu: 13, besli: 11, hafiza: 5 }[g]; i++) { let m = M.G[g].moves(s); if (g === 'go' || g === 'besli') { const N = g === 'go' ? 9 : 15, q = m.filter(e => Math.abs(e.t % N - (N >> 1)) + Math.abs(((e.t / N) | 0) - (N >> 1)) < 5 && e.t >= 0); if (q.length) m = q; } s = M.G[g].ap(s, m[(rnd() * m.length) | 0]); } DEMO[g] = s;
  }
  const LV = l => T(['easy', 'mid', 'hard'][l]), sure = ms => { const x = Math.floor(ms / 1000); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
  const who = g => g.m === 'solo' ? LV(g.lv) : g.m === 'ai' ? T('computer') + ' · ' + LV(g.lv) : g.m === 'local' ? T('near') : g.vs || T('waiting');
  const turnText = g => { if (g.m === 'solo') return sure(g.ms); if (pz(g.g)) return T('race'); const c = cur(g); return c.over ? '' : g.m === 'local' ? T(colNames(g.g)[c.s.t]) : c.s.t === c.me ? T('yourturn') : T('theirturn'); };
  const ZK = { sudoku: `<rect width="100" height="100" fill="#fff"/><path d="M0 33.300H100M0 66.600H100M33.3 0V100M66.6 0V100" stroke="#1d3a6b" stroke-width="2"/>${[[0, 5], [2, 3], [4, 7], [5, 1], [7, 9], [8, 4]].map(([i, n]) => `<text x="${i % 3 * 33.3 + 16.6}" y="${((i / 3) | 0) * 33.3 + 25}" text-anchor="middle" font-size="24" font-weight="700" fill="${i === 4 ? '#1a8a5a' : '#16233f'}">${n}</text>`).join('')}`,
    ikibin: `<rect width="100" height="100" fill="#b9c5da"/>${[[2, '#eef1f7'], [8, '#b9d3f0'], [64, '#3b78bd'], [512, '#f2b83a']].map(([n, c], i) => `<rect x="${i % 2 * 47 + 5}" y="${(i >> 1) * 47 + 5}" width="43" height="43" rx="7" fill="${c}"/><text x="${i % 2 * 47 + 26.5}" y="${(i >> 1) * 47 + 34}" text-anchor="middle" font-size="${n > 99 ? 19 : 22}" font-weight="700" fill="${n === 64 ? '#fff' : '#16233f'}">${n}</text>`).join('')}`,
    kaydir: `<rect width="100" height="100" fill="#7b4c2a"/>${[1, 2, 3, 4, 0, 6, 7, 5, 8].map((n, i) => n ? `<rect x="${i % 3 * 31 + 5}" y="${((i / 3) | 0) * 31 + 5}" width="28" height="28" rx="5" fill="#f0dcb6"/><text x="${i % 3 * 31 + 19}" y="${((i / 3) | 0) * 31 + 25.5}" text-anchor="middle" font-size="18" font-weight="700" fill="#4a2810">${n}</text>` : '').join('')}` };
  const kapak = l => `<div class="g${l.length < 5 ? ' iki' : ''}">${l.map(k => `<button data-a="start" data-v="${k}"><svg viewBox="0 0 100 100" aria-hidden="true">${ZK[k] || (CIZ.h(k) < 100 ? `<rect width="100" height="100" fill="${{ mangala: '#d9a06a', dortlu: '#2456a8', hafiza: '#e8eef8' }[k]}"/><g transform="translate(0 ${(100 - CIZ.h(k)) / 2})">${CIZ.board(k, DEMO[k])}</g>` : CIZ.board(k, DEMO[k]))}</svg>${T(k)}</button>`).join('')}</div>`;
  const PAGE = {
    mind: () => kapak(ZEK) + Object.keys(S.best).filter(k => M.G[k.split(':')[0]]).map((k, i) => { const [g, l] = k.split(':'); return (i ? '' : `<h2>${T('best')}</h2>`) + `<div class="i"><span><b>${T(g)} · ${LV(l)}</b></span><strong>${sure(S.best[k])}</strong></div>`; }).join(''),
    pz: () => '<div class="gm" id="pz"></div>',
    home() {
      const g = S.games[0];
      return (g ? `<button class="w" data-a="open" data-v="${g.id}"><span><b>${T(g.g)} · ${esc(who(g))}</b>${turnText(g)}</span><em>${T('continue')}</em></button>` : '') +
        kapak(OYUN) +
        (S.games.length > 1 ? `<h2>${T('resume')}</h2>` + S.games.slice(1).map(resume).join('') : '');
    },
    start(g) {
      const n = colNames(g), sv = seg('lv', [[0, T('easy')], [1, T('mid')], [2, T('hard')]]);
      if (pz(g)) return `<h2>${T('solo')}</h2>${sv}<button class="bt" data-a="solo" data-v="${g}">${T('start')}</button><h2>${T('withfriend')}</h2>${row('far', g, 'l', T('race'), T('racesub'))}<h2>${T('rules')}</h2><div class="nt">${T(g + 'w')}</div>`;
      return `<h2>${T('withfriend')}</h2>${row('far', g, 'l', T('far'), T('farsub'))}${row('local', g, 'p', T('near'), T('nearsub'))}
      <h2>${T('withai')}</h2>${seg('lv', [[0, T('easy')], [1, T('mid')], [2, T('hard')]])}<h2>${T('mypieces')}</h2>${seg('my', [[0, T(n[0])], [1, T(n[1])], [2, T('random')]])}
      <button class="bt" data-a="ai" data-v="${g}">${T('start')}</button>${g === 'go' ? `<h2>${T('size')}</h2>${seg('gn', [[9, '9×9'], [13, '13×13'], [19, '19×19']])}` : ''}${g === 'jar' ? `<h2>${T('rules')}</h2>${sw('must', T('must'))}${sw('diag', T('diag'))}` : ''}
      <h2>${T('howto')}</h2>${g === 'hafiza' ? `<div class="nt">${T('hafizaw')}</div>` : row('learn', g, 'q', T('howto'), T('howsub'))}`;
    },
    friend() {
      return `<h2>${T('havecode')}</h2><input class="in cd" id="kod" maxlength="6" autocomplete="off" autocapitalize="characters" aria-label="${T('code')}" value="${esc(kodYaz)}"><button class="bt" data-a="join">${T('join')}</button>
      <h2>${T('invite')}</h2>${HEP.map(k => `<button class="i" data-a="far" data-v="${k}"><em>${pz(k) ? `<svg width="34" height="34" viewBox="0 0 100 100" style="border-radius:7px">${ZK[k]}</svg>` : k === 'mangala' || k === 'hafiza' ? `<svg width="34" height="34" viewBox="${k === 'hafiza' ? '0 0 40 40' : '18 34 26 26'}" style="border-radius:7px">${CIZ.board(k, DEMO[k])}</svg>` : CIZ.mini(k, k === 'satranc' ? 2 : 1).replace('<svg', '<svg width="34" height="34"')}</em><span><b>${T(k)}</b></span></button>`).join('')}`;
    },
    room() {
      const l = link(G);
      return `<div class="code">${T('code')}<b>${G.kod}</b>${T(l ? 'codesub' : 'codeonly')}</div><a class="bt" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent((inv(G) + '\n' + l).trim())}">${T('whatsapp')}</a><button class="bt x" data-a="copy">${T(l ? 'copy' : 'copycode')}</button>
      <div class="pl">${rozet(G.g, G.oda.i.c ? -1 : 1)}<b>${esc(S.n || T('me'))}</b><u>${T('ready')}</u></div><div style="height:9px"></div><div class="pl">${rozet(G.g, G.oda.i.c ? 1 : -1)}<b>${T('waiting')}</b></div>
      ${l ? `<div class="nt" style="margin-top:16px"><b>${T('noapp')}</b><br>${T('noappsub')}</div>` : ''}`;
    },
    score() {
      const c = r => S.hist.filter(h => h.r === r).length;
      return `<div class="t4"><div><b>${S.hist.length}</b>${T('played')}</div><div><b>${c(1)}</b>${T('won')}</div><div><b>${c(0)}</b>${T('lost')}</div><div><b>${c(-1)}</b>${T('drawn')}</div></div>` +
        (S.hist.length ? HEP.map(g => { const h = S.hist.filter(q => q.g === g), n = r => h.filter(q => q.r === r).length; return h.length ? `<div class="i"><span><b>${T(g)}</b>${T('won')} ${n(1)} · ${T('lost')} ${n(0)} · ${T('drawn')} ${n(-1)}</span></div>` : ''; }).join('') +
          `<h2>${T('last')}</h2>` + S.hist.slice(-15).reverse().map(h => `<div class="i"><span><b>${T(h.g)} · ${esc(h.vs === 'ai' ? T('computer') + ' · ' + T(['easy', 'mid', 'hard'][h.lv]) : h.vs)}</b>${new Date(h.z).toLocaleDateString(S.dil === 'tr' ? 'tr-TR' : 'en-GB')}</span><strong>${T(h.r === 1 ? 'won' : h.r === 0 ? 'lost' : 'drawn')}</strong></div>`).join('') : `<div class="nt">${T('noscore')}</div>`);
    },
    set() {
      return `<h2>${T('name')}</h2><input class="in" id="ad" maxlength="24" autocomplete="off" aria-label="${T('name')}" value="${esc(S.n)}"><h2>${T('language')}</h2>${seg('dil', DILLER)}
      <h2>${T('look')}</h2>${seg('mod', [['auto', T('auto')], ['light', T('light')], ['dark', T('dark')]])}${sw('big', T('big'))}${sw('ses', T('sound'))}
      <h2>${T('color')}</h2><div class="co">${COL.map((c, i) => `<button data-a="col" data-v="${i}" style="background:${c}" aria-label="${T('color')} ${i + 1}">${S.col === i ? ic('c') : ''}</button>`).join('')}</div>
      ${WEB && !matchMedia('(display-mode:standalone)').matches ? `<h2></h2><a class="i" href="indir/" style="text-decoration:none"><em>${ic('p')}</em><span><b>${T('install')}</b>${T('installsub')}</span></a>` : ''}
      <h2 style="text-align:center">Garaad · ${T('version')} ${AYAR.surum}</h2><p style="text-align:center;font-size:13px;color:var(--s)">Mohamed Amiin Ali Magan</p>`;
    },
    game() {
      return `<div class="gm"><div class="pl" id="p1"></div><div class="bd"><svg id="bd" viewBox="0 0 100 100" role="img"></svg></div><div class="pl" id="p0"></div><div class="st" id="st" role="status"></div><div class="tb" id="tb"></div></div>`;
    },
    learn(g) { return `<div class="gm"><div class="dts" id="dts"></div><div class="nt" id="lt" style="margin:0"></div><div class="bd"><svg id="bd" viewBox="0 0 100 100" role="img"></svg></div><div class="st h" id="st" role="status"></div><div id="lb"></div></div>`; }
  };
  const rozet = (g, v) => CIZ.mini(pz(g) ? 'hafiza' : g, v);
  const resume = g => `<div class="i"><button data-a="open" data-v="${g.id}" style="flex:1"><span><b>${T(g.g)} · ${esc(who(g))}</b><small style="color:var(--s)">${turnText(g)}</small></span></button><button class="x" data-a="del" data-v="${g.id}" aria-label="${T('delete')}">${ic('x')}</button></div>`;

  // ---------- Oyun ----------
  // Kayıtlı oyun: {id,g,m:'ai'|'local'|'net',o,lv,me,mv:[hamle],over} ; net için ayrıca kod, slot, oda, kuyruk
  const memo = new WeakMap();
  function cur(g) { // {s, st, ok, over, me, ask, chat}
    if (g.m === 'solo') return { mv: [], over: null };
    const log = g.m === 'net' ? netLog(g) : null, tag = g.m === 'net' ? JSON.stringify(log) + (g.oda.j ? 1 : 0) : g.mv.join() + (g.over ? 'o' : ''), c = memo.get(g);
    if (c && c.tag === tag) return c.v;
    let v;
    if (g.m === 'net') { const r = AG.reduce(g.oda.i, log), q = M.replay(g.g, r.o2, r.mv); v = { ...q, over: r.over, pr: r.pr, me: g.slot ^ r.host, ask: r.ask, o2: r.o2, chat: r.chat, no: r.no, tur: r.tur, mv: r.mv, o: r.o }; }
    else { const q = M.replay(g.g, g.o, g.mv); v = { ...q, over: g.over || M.result(g.g, q.s, q.keys), me: g.me, mv: g.mv, o: g.o }; }
    memo.set(g, { tag, v }); return v;
  }
  const netLog = g => { const l = []; if (g.oda.l) for (let i = 0; g.oda.l[i]; i++) l.push(g.oda.l[i]); const ids = new Set(l.map(e => e.i)); return l.concat((g.kuyruk || []).filter(e => !ids.has(e.i))); };
  let conn = null, sel = -1, hint = null, busy = false, shown = null, seen = {}, turn = 0;
  function leave() { turn++; clearInterval(zt); if (conn) { conn.close(); conn = null; } G = null; sel = -1; hint = null; busy = false; shown = null; }
  function begin(g) { S.games.unshift(g); if (S.games.length > 30) { const i = S.games.map(q => q.m !== 'net').lastIndexOf(true); S.games.splice(i > 0 ? i : S.games.length - 1, 1); } save(); open(g); }
  function open(g) {
    if (g.kod && location.hash.slice(1).toUpperCase() === g.kod) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    leave(); G = g; S.games = [g, ...S.games.filter(q => q !== g)]; save(); shown = null; const c = cur(g); seen = { chat: c.chat ? c.chat.n : -1, no: c.no ?? -1, len: c.mv.length, over: false };
    if (g.m === 'net') conn = AG.open(g.kod, g.slot, g, netChange);
    if (g.m === 'net' && !g.oda.j) { if (page[0] !== 'room') go('room'); else draw(); } else { const q = pz(g.g) ? 'pz' : 'game'; if (page[0] === 'room' || page[0] === 'learn') show([q]); else go(q); }
  }
  function netChange(on) {
    if (!G) return; if (G.on !== on && !on) toast(T('offline')); G.on = on; const n = $('net'); if (n) n.className = on ? 'on' : '';
    if (G.oda.i) { const o = G.slot ? G.oda.i.h : G.oda.j; if (o) G.vs = String(o.n || T('friend')).slice(0, 24); }
    save(); if (page[0] === 'room') { if (G.oda.j) { tik(700, .2); show([pz(G.g) ? 'pz' : 'game']); } return; }
    const c = cur(G);
    if (c.chat && c.chat.n > seen.chat) { seen.chat = c.chat.n; if (c.chat.s !== G.slot) { toast(G.vs + ': ' + T(c.chat.v)); tik(900, .12); } }
    if (c.no > seen.no) { seen.no = c.no; toast(T('refused')); }
    if (pz(G.g)) return znet(c); board();
  }
  const flip = () => G.m !== 'local' && cur(G).me === 1;
  const mine = c => !c.over && !busy && (G.m === 'local' || c.s.t === c.me);
  function status(c) {
    const s = c.s, e = M.G[G.g];
    if (c.over) return [c.over.w < 0 ? T('draw') : G.m === 'local' ? T(colNames(G.g)[c.over.w]) + ' ' + T('wins') : T(c.over.w === c.me ? 'youwin' : 'youlose'), 1];
    if (!mine(c)) return [e.check && e.check(s) ? T('check') : G.m === 'ai' ? T('thinking') : T('theirturn'), 0];
    return [e.check && e.check(s) ? T('check') : s.r ? T('remove') : s.free ? T('free') : s.c >= 0 ? T('chain') : s.h && s.h[s.t] ? T('place') : G.g === 'hafiza' ? T('flipcard') : (s.p ? T('passed') + ' · ' : s.pas ? T('nomove') + ' · ' : G.g === 'mangala' && c.st.length > 1 && c.st[c.st.length - 2].t === s.t ? T('againmove') + ' · ' : '') + (G.m === 'local' ? T(colNames(G.g)[s.t]) : T('yourturn')), 1];
  }
  function board() {
    if (!G || page[0] !== 'game') return; const c = cur(G), s = c.s, svg = $('bd'); if (!svg) return;
    const ms = mine(c) ? M.G[G.g].moves(s) : [], f = flip(), last = c.ok[c.ok.length - 1], E = M.G[G.g];
    if (s.c >= 0 && mine(c)) sel = s.c; if (sel >= 0 && !ms.some(m => m.f === sel)) sel = -1;
    const place = ms.length && ms[0].f < 0, x = { flip: f, sel, last: last ? [last.f, last.t].filter(i => i >= 0 && (last.f < 0 || last.f !== last.t)) : [], hint, bad: E.check && E.check(s) ? s.b.indexOf(s.t ? -6 : 6) : -1 };
    if (place) { x.to = s.r || G.g === 'reversi' ? ms.map(m => m.t) : []; if (G.g === 'mangala') x.from = ms.map(m => m.t); } else if (sel >= 0) x.to = ms.filter(m => m.f === sel).map(m => m.t); else if (ms.length && ms.length && ms.some(m => m.x >= 0) && E.must(s)) x.from = [...new Set(ms.map(m => m.f))];
    if (G.g === 'go' && c.over && c.over.r === 'alan') { const q = E.say(s); x.dead = q.dead; x.ter = q.ter; }
    svg.innerHTML = CIZ.board(G.g, s, x); svg.setAttribute('aria-label', T(G.g));
    const tag = c.tur + ':' + c.mv.length;
    if (shown !== null && shown !== tag && c.mv.length === seen.len + 1 && last) {
      if (last.f >= 0) { const a = CIZ.at(G.g, last.f, f, s), b = CIZ.at(G.g, last.t, f, s), p = svg.querySelector(`[data-i="${last.t}"] g`); if (p && p.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) { p.parentNode.parentNode.appendChild(p.parentNode); const k = svg.getBoundingClientRect().width / 100; p.animate([{ transform: `translate(${a[0] - b[0]}px,${a[1] - b[1]}px)` }, { transform: 'translate(0,0)' }], { duration: 190, easing: 'ease-out' }); } }
      if (s.tr && !matchMedia('(prefers-reduced-motion:reduce)').matches) s.tr.forEach((i, k) => { const q = svg.querySelector(`[data-i="${i}"] g`); q && q.animate && q.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 260, delay: k * 85 }); });
      last.x >= 0 || s.al >= 0 ? tik(190, .16) : tik(420, .08);
    }
    shown = tag; seen.len = c.mv.length;
    const nm = t => G.m === 'local' ? T(colNames(G.g)[t]) : t === c.me ? S.n || T('me') : who(G);
    const pn = G.g === 'go' ? (c.over && c.over.r === 'alan' ? E.puan(s) : s.cp.map(q => '● ' + q)) : E.puan ? E.puan(s) : G.g === 'dortlu' || G.g === 'besli' ? ['', ''] : null, sayi = v => typeof v === 'number' ? v.toLocaleString(S.dil === 'en' ? 'en' : 'tr') : v;
    const cell = (el, t) => { const n = pn ? sayi(pn[t]) : s.b.filter(v => t ? v < 0 : v > 0).length + (s.h ? s.h[t] : 0); el.className = 'pl' + (!c.over && s.t === t ? ' on' : ''); el.innerHTML = `${CIZ.mini(G.g, (G.g === 'satranc' ? 6 : 1) * (t ? -1 : 1))}<b>${esc(nm(t))}</b><u>${s.h && s.h[t] ? "+" + s.h[t] : n}</u>`; };
    cell($('p1'), f ? 0 : 1); cell($('p0'), f ? 1 : 0);
    const [q, h] = status(c); $('st').textContent = q; $('st').className = 'st' + (h ? ' h' : '');
    const hz = G.g === 'hafiza', canUndo = c.st.slice(0, -1).some(z => G.m === 'local' || z.t === c.me), b = (a, t, d) => `<button data-a="${a}"${d ? ' disabled' : ''}>${T(t)}</button>`;
    $('tb').innerHTML = c.over ? b('again', 'again') + b('homeb', 'home') : (hz ? '' : b('undo', 'undo', !canUndo || busy && G.m !== 'ai')) + (G.g === 'go' ? b('pass', 'pass', !mine(c)) : '') + (G.m === 'net' ? b('msg', 'message') : hz ? '' : b('hint', 'hint', !mine(c))) + b('how', 'rules') + b('resign', 'resign', G.m === 'local' && !c.mv.length);
    if (c.over) finish(c); else {
      seen.over = false;
      if (c.ask && c.ask.s !== G.slot) { if (seen.ask !== c.ask.n) { seen.ask = c.ask.n; ask(T('askundo'), '', [['yes', () => conn.send('a')], ['no', () => conn.send('d')]]); } } else if (seen.ask >= 0) { seen.ask = -1; closeDlg(); }
      if (G.m === 'ai' && s.t !== c.me && !busy) ai();
    }
  }
  async function ai() {
    const g = G, me = ++turn, t0 = Date.now(); busy = true; board();
    const m = await think(g.g, g.o, g.mv, g.lv); await new Promise(r => setTimeout(r, Math.max(0, ({ hafiza: 1150, mangala: 1000 }[g.g] || 420) - (Date.now() - t0))));
    if (G !== g || me !== turn) return; busy = false; if (m) push(m);
  }
  function push(e) {
    sel = -1; hint = null;
    if (G.m === 'net') conn.send('m', e); else { G.mv = G.mv.concat(e); save(); board(); }
  }
  function record(c) { // her biten oyun skora bir kez yazılır
    const id = G.m === 'net' ? G.kod + ':' + c.tur : G.id; if (G.m === 'local' || S.done.includes(id)) return;
    S.done = S.done.concat(id).slice(-400); S.hist.push({ g: G.g, vs: G.m === 'ai' ? 'ai' : G.vs || '', lv: G.lv, r: c.over.w < 0 ? -1 : c.over.w === c.me ? 1 : 0, z: Date.now() }); S.hist = S.hist.slice(-1000);
  }
  function finish(c) {
    record(c); if (G.m !== 'net') S.games = S.games.filter(g => g !== G); save();
    if (c.ask && c.ask.s !== G.slot && seen.ask !== c.ask.n) { seen.ask = c.ask.n; seen.over = true; return ask(T('askagain'), '', [['yes', () => conn.send('a')], ['no', () => { conn.send('d'); }]]); }
    if (seen.over) return; seen.over = true; const g = G;
    setTimeout(() => { if (G !== g || !cur(g).over) return; tik(c.over.w === c.me || G.m === 'local' ? 880 : 260, .4); const pu = c.over.r !== 'birak' && M.G[g.g].puan ? M.G[g.g].puan(c.s).map(v => v.toLocaleString(S.dil === 'en' ? 'en' : 'tr')) : null, E2 = pu ? ' · ' + T(colNames(g.g)[0]) + ' ' + pu[0] + ', ' + T(colNames(g.g)[1]) + ' ' + pu[1] : ''; ask(status(c)[0], T('r_' + c.over.r) + E2, [['again', again], ['home', () => root('home')], ['back', () => { }]]); }, 650);
  }
  function again() {
    if (G.m === 'net') { conn.send('n'); toast(T('sent')); return; }
    begin({ ...G, id: rid(), o: G.o && G.o.seed !== undefined ? { ...G.o, seed: G.o.seed + 1 } : G.o, mv: [], over: null, me: G.m === 'ai' ? 1 - G.me : 0 });
  }
  function closeDlg() { dlg.hidden = true; dlg.innerHTML = ''; acts = []; }
  let acts = [];
  function ask(h, p, bs, extra) { acts = bs.map(b => b[1]); dlg.innerHTML = `<div role="dialog" aria-modal="true"><h3>${esc(h)}</h3><p>${esc(p)}</p>${extra || ''}${bs.map((b, i) => `<button class="bt ${i ? 'x' : ''}" data-a="act" data-v="${i}">${T(b[0])}</button>`).join('')}</div>`; dlg.hidden = false; const f = dlg.querySelector('button'); f && f.focus({ preventScroll: true }); }
  function tap(i) {
    const c = cur(G); if (i < 0 || !mine(c)) return; const ms = M.G[G.g].moves(c.s); if (G.g === 'dortlu') { const q = ms.find(m => m.t % 7 === i % 7); if (!q) return; i = q.t; } pick(ms, i, c.s, m => push(M.enc(m)), board);
  }
  function pick(ms, i, s, done, redraw) {
    if (ms[0] && ms[0].f < 0) { const m = ms.find(q => q.t === i); if (m) done(m); return; }
    const mv = sel >= 0 ? ms.filter(m => m.f === sel && m.t === i) : [];
    if (mv.length > 1) { const sg = s.t ? -1 : 1; acts = mv.map(m => () => done(m)); dlg.innerHTML = `<div role="dialog"><h3>${T('promote')}</h3><p></p><div class="pr">${mv.map((m, k) => `<button data-a="act" data-v="${k}">${CIZ.mini('satranc', m.p * sg)}</button>`).join('')}</div></div>`; dlg.hidden = false; return; }
    if (mv.length) return done(mv[0]);
    if (s.c >= 0) return; sel = ms.some(m => m.f === i) && sel !== i ? i : -1; hint = null; redraw();
  }

  // ---------- Zekâ oyunları ----------
  let zt = 0, zs = 0;
  function zciz(tam = true) {
    const g = G, c = g.m === 'net' ? cur(g) : null;
    if (g.m === 'net' && (g.ztur !== c.tur || !g.z)) { g.z = ZEKA[g.g].yeni(c.o2.seed, c.o2.lv); g.z.yaris = 1; g.ztur = c.tur; g.ms = 0; g.zp = 0; g.bitti = 0; seen.over = false; save(); }
    if (tam) { clearInterval(zt); zs = Date.now(); zt = setInterval(() => { if (G !== g || document.hidden) { zs = Date.now(); return; } const n = Date.now(); if (!zbit(g)) g.ms += Math.min(n - zs, 2000); zs = n; const e = $('zt'); if (e) e.textContent = sure(g.ms); if ((g.ms / 1000 | 0) % 5 === 0) save(); }, 1000); }
    const el = $('pz'); if (!el) return;
    el.innerHTML = (c ? `<div class="pl"><b>${esc(S.n || T('me'))}</b><u>%${Math.max(0, ZEKA[g.g].pct(g.z))}</u></div><div class="pl"><b>${esc(who(g))}</b><u>%${c.pr[1 - g.slot]}</u></div>` : '') + `<div class="st h">${T('time')} <span id="zt">${sure(g.ms)}</span></div>` + ZEKA[g.g].html(g.z, T) + (c ? `<div class="tb">${c.over ? `<button data-a="again">${T('again')}</button>` : ''}<button data-a="msg">${T('message')}</button>${c.over ? '' : `<button data-a="resign">${T('resign')}</button>`}</div>` : '');
    const tk = $('tk'); if (tk) { let x = 0, y = 0; tk.onpointerdown = e => { x = e.clientX; y = e.clientY; tk.setPointerCapture && tk.setPointerCapture(e.pointerId); }; tk.onpointerup = e => { const a = e.clientX - x, b = e.clientY - y; if (Math.max(Math.abs(a), Math.abs(b)) > 24) zact(Math.abs(a) > Math.abs(b) ? (a > 0 ? '1' : '0') : (b > 0 ? '3' : '2')); }; }
  }
  const zbit = g => g.m === 'net' ? !!cur(g).over || g.bitti : g.bitti;
  function zact(v) {
    const g = G, Z = ZEKA[g.g]; if (!g || !dlg.hidden || zbit(g) || g.z.yaris && v === 'h') return; if (!Z.act(g.z, v)) return;
    tik(v[0] === 'c' ? 600 : 420, .06); const w = Z.won(g.z) && !g.devam, l = !w && Z.lost(g.z);
    if (g.m === 'net') {
      if (w) { g.bitti = 1; conn.send('f', String(Math.round(g.ms / 1000))); }
      else { const p = Math.floor(Z.pct(g.z) / 10) * 10; if (p > g.zp && p < 100) { g.zp = p; conn.send('g', String(p)); } if (l) { toast(T('stuck')); g.z = Z.yeni(g.z.seed + 1, cur(g).o2.lv); g.z.yaris = 1; } }
      save(); return zciz(false);
    }
    if (w) {
      const k = g.g + ':' + g.lv, eski = S.best[k]; if (!g.z.yar && (!eski || g.ms < eski)) S.best[k] = g.ms; g.bitti = 1; tik(880, .4);
      const bs = [['newpz', () => ACT.solo(g.g)], ['home', () => root('mind')]]; if (g.g === 'ikibin') bs.unshift(['goon', () => { if (G !== g) return; g.bitti = 0; g.devam = 1; if (!S.games.includes(g)) S.games.unshift(g); save(); zciz(); }]);
      S.games = S.games.filter(q => q !== g); save(); zciz(false); return ask(T('solved'), T('time') + ' ' + sure(g.ms), bs);
    }
    if (l) { g.bitti = 1; S.games = S.games.filter(q => q !== g); save(); zciz(false); return ask(T('stuck'), T('score') + ' ' + g.z.p, [['newpz', () => ACT.solo(g.g)], ['home', () => root('mind')]]); }
    save(); zciz(false);
  }
  function znet(c) { zciz(false); if (c.over) finish(c); else if (seen.ask >= 0) { seen.ask = -1; closeDlg(); } }

  // ---------- Dokunarak öğrenme ----------
  const rows = (x, f) => [...x.replace(/\s/g, '')].map(c => f[c] || 0), J = { o: 1, x: -1, O: 2, X: -2 };
  const CH = { P: 1, N: 2, B: 3, R: 4, Q: 5, K: 6, p: -1, n: -2, b: -3, r: -4, q: -5, k: -6 };
  const base = (g, b, z) => ({ ...M.G[g].init({}), b, ...(z || {}) });
  const ml = (a, b) => { const q = Array(24).fill(0); a.forEach(i => q[i] = 1); b.forEach(i => q[i] = -1); return q; };
  const DERS = {
    jar: [[() => base('jar', rows('..x.. ..... ..... ..o.. .....', J)), m => true], [() => base('jar', rows('...x. ..... ..x.. ..o.. .....', J)), m => m.x >= 0], [() => base('jar', rows('x...x ..o.. ..... ..... .....', J)), (m, n) => n.b[m.t] === 2]],
    dama: [[() => base('dama', rows('........ ..x..... ........ ........ ........ ..o..... ........ ........', J)), m => true], [() => base('dama', rows('.x...... ........ ........ ...x.... ..o..... ........ ........ ........', J)), m => m.x >= 0], [() => base('dama', rows('........ ..o..... ........ ......x. ........ ........ ........ ........', J)), (m, n) => n.b[m.t] === 2]],
    dokuz: [[() => base('dokuz', ml([0, 1], [8, 13]), { h: [3, 3] }), (m, n) => n.r === 1], [() => base('dokuz', ml([0, 1, 3, 12], [8, 13, 18, 20]), { h: [0, 0] }), (m, n) => n.r === 1], [() => base('dokuz', ml([0, 1, 20], [8, 13, 18, 22]), { h: [0, 0] }), (m, n) => n.r === 1]],
    shax: [[() => base('shax', ml([0, 1], [8, 13]), { h: [6, 6] }), (m, n) => n.fj === 0], [() => base('shax', ml([0, 1, 3, 12], [8, 13, 18, 20]), { h: [0, 0], fj: 0 }), (m, n) => n.r === 1]],
    tdama: [[() => base('tdama', rows('........ ...x.... ........ ........ ........ ..o..... ........ ........', J)), m => true], [() => base('tdama', rows('........ ........ .......x ..x..... ........ ...x.... ...o.... ........', J).map((v, i) => i === 26 ? 0 : i === 34 ? 0 : i === 36 ? 0 : i === 28 ? -1 : v)), (m, n) => n.c < 0 && m.x >= 0], [() => base('tdama', rows('........ ..o..... ........ ........ ......x. ........ ........ ........', J)), (m, n) => n.b[m.t] === 2]],
    reversi: [[() => M.G.reversi.init({}), m => true]],
    dortlu: [[() => base('dortlu', rows('....... ....... ....... ....... xx..... xooo...', J)), (m, n) => n.w === 0]],
    besli: [[() => { const b = Array(225).fill(0);[95, 96, 97, 98].forEach(i => b[i] = 1);[94, 110, 111, 126].forEach(i => b[i] = -1); return base('besli', b); }, (m, n) => n.w === 0]],
    mangala: [[() => base('mangala', [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0]), (m, n) => n.t === 0], [() => base('mangala', [2, 0, 1, 0, 4, 3, 9, 1, 4, 5, 2, 2, 4, 11]), (m, n) => n.al > 6 && n.b[6] > 10 && m.t === 5], [() => base('mangala', [3, 0, 1, 0, 5, 1, 9, 2, 3, 6, 4, 2, 1, 11]), (m, n) => m.t === 2 && n.al === 9]],
    go: [[() => base('go', rows('......... ......... ....o.... ...oxo... ......... ....x.... ......... ......... .........', J)), (m, n) => n.cp[0] > 0], [() => base('go', rows('......... ...oo.... ..oxxo... ..oxo.... ......... ......x.. ......... ......... .........', J)), (m, n) => n.cp[0] > 2]],
    satranc: [[() => base('satranc', rows('k....... ........ ........ ...p.... ....P... ........ ........ ....K...', CH), { k: 0 }), m => m.x >= 0], [() => base('satranc', rows('k....... ........ ....r... ........ ...N.... ........ ........ ....K...', CH), { k: 0 }), m => m.x >= 0 && m.f === 35], [() => base('satranc', rows('......k. .....ppp ........ ........ ........ ........ ........ R...K...', CH), { k: 0 }), (m, n) => M.result('satranc', n, []) && M.result('satranc', n, []).r === 'mat']]
  };
  function lesson(g, i) { L = { g, i, s: i < DERS[g].length ? DERS[g][i][0]() : null, last: [], ok: false }; sel = -1; hint = null; if (page[0] !== 'learn') go('learn', g); else draw(); }
  function lboard() {
    if (!L) return; const E = M.G[L.g], n = DERS[L.g].length, fin = L.i >= n;
    $('dts').innerHTML = DERS[L.g].map((_, i) => `<i class="${i < L.i ? 'd' : i === L.i ? 'c' : ''}"></i>`).join('');
    $('lt').innerHTML = fin ? `<b>${T('learned')}</b><br>${T(L.g + 'w')}` : T(L.g + (L.i + 1));
    const s = fin ? E.init({}) : L.s, ms = fin || L.ok ? [] : E.moves(s); if (sel >= 0 && !ms.some(m => m.f === sel)) sel = -1;
    $('bd').innerHTML = CIZ.board(L.g, s, { sel, last: L.last, from: !fin && !L.ok && sel < 0 && L.g !== 'reversi' ? [...new Set(ms.filter(m => m.t >= 0 && (E.ap(s, m).c >= 0 || DERS[L.g][L.i][1](m, E.ap(s, m)))).map(m => m.f < 0 ? m.t : m.f))] : [], to: L.g === 'reversi' ? ms.map(m => m.t) : sel >= 0 ? ms.filter(m => m.f === sel).map(m => m.t) : [] });
    $('st').textContent = L.ok ? T('right') : L.bad ? T('tryagain') : ''; $('lb').innerHTML = fin ? `<button class="bt" data-a="start2" data-v="${L.g}">${T('start')}</button>` : L.ok ? `<button class="bt" data-a="lnext">${T('nextl')}</button>` : '';
  }
  function ltap(i) {
    if (!L.s || L.ok || i < 0) return; const E = M.G[L.g], ms = E.moves(L.s);
    if (L.g === 'dortlu') { const q = ms.find(m => m.t % 7 === i % 7); if (!q) return; i = q.t; }
    pick(ms, i, L.s, m => { const n = E.ap(L.s, m); sel = -1; if (n.c >= 0 && n.t === L.s.t) { L.s = n; sel = n.c; L.bad = false; tik(500, .1); return lboard(); } if (DERS[L.g][L.i][1](m, n)) { L.s = n; L.ok = true; L.bad = false; L.last = [m.f, m.t].filter(q => q >= 0); tik(700, .15); } else { L.bad = true; L.s = DERS[L.g][L.i][0](); tik(200, .15); } lboard(); }, lboard);
  }

  // ---------- Uzakta ----------
  let kodYaz = '', joining = false;
  const site = () => AYAR.site || (/^https:\/\/appassets\./.test(location.href) ? '' : location.href.split('#')[0].split('?')[0]), link = g => site() ? site() + '#' + g.kod : '', inv = g => T('invitetext').replace('%s', T(g.g)).replace('%c', g.kod);
  const opts = g => g === 'jar' ? { must: +S.must, diag: +S.diag } : g === 'go' ? { n: +S.gn } : pz(g) ? { seed: (Math.random() * 1e9) | 0, lv: +S.lv } : g === 'hafiza' ? { seed: (Math.random() * 1e9) | 0 } : {}, side = () => +S.my === 2 ? (Math.random() * 2) | 0 : +S.my;
  function named(f) { if (S.n) return f(); ask(T('name'), '', [['start', x => { S.n = (x || '').trim().slice(0, 24) || T('me'); save(); f(); }]], `<input class="in" id="ad2" maxlength="24" autocomplete="off" aria-label="${T('name')}">`); }
  const isMe = () => ({ u: S.u, n: S.n });
  function far(g) {
    if (!AG.var()) return toast(T('netoff'));
    named(async () => { if (joining) return; joining = true; try { const o = opts(g), c = side(), kod = await AG.create(g, o, c, isMe()); begin({ id: rid(), g, m: 'net', kod, slot: 0, oda: { i: { g, o: JSON.stringify(o), c, h: isMe(), z: Date.now() } }, kuyruk: [], mv: [] }); } catch (e) { toast(T(e.message === 'izin' ? 'denied' : 'offline')); } joining = false; });
  }
  function join(k) {
    kodYaz = k = k.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (k.length !== 6) return toast(T('badcode')); if (!AG.var()) return toast(T('netoff'));
    const h = S.games.find(g => g.kod === k); if (h) return open(h);
    named(async () => { if (joining) return; joining = true; try { const r = await AG.join(k, isMe()); if (r.err) toast(T(r.err)); else { kodYaz = ''; begin({ id: rid(), g: r.room.i.g, m: 'net', kod: k, slot: r.slot, oda: r.room, kuyruk: [], mv: [], vs: String((r.slot ? r.room.i.h.n : r.room.j && r.room.j.n) || '').slice(0, 24) }); } } catch (e) { toast(T('offline')); } joining = false; });
  }

  // ---------- Dokunuşlar ----------
  const ACT = {
    back, root: v => root(v), homeb: () => root('home'), start: v => go('start', v), start2: v => { stack.pop(); show(['start', v]); },
    open: v => { const g = S.games.find(q => q.id === v); g && open(g); }, del: v => ask(T('delete') + '?', '', [['yes', () => { S.games = S.games.filter(g => g.id !== v); save(); draw(); }], ['no', () => { }]]),
    ai: g => begin({ id: rid(), g, m: 'ai', o: opts(g), lv: +S.lv, me: side(), mv: [] }), local: g => begin({ id: rid(), g, m: 'local', o: opts(g), me: 0, mv: [] }), far, join: () => join($('kod').value),
    solo: g => { const seed = (Math.random() * 1e9) | 0; begin({ id: rid(), g, m: 'solo', lv: +S.lv, seed, z: ZEKA[g].yeni(seed, +S.lv), ms: 0 }); }, pz: v => zact(v), pzhow: () => ask(T(G.g), T(G.g + 'w'), [['back', () => { }]]),
    learn: g => lesson(g, 0), lnext: () => lesson(L.g, L.i + 1), again,
    tog: k => { S[k] = S[k] ? 0 : 1; save(); look(); draw(); }, seg: (v, e) => { S[e.dataset.k] = /^\d+$/.test(v) ? +v : v; save(); look(); const t = mn.scrollTop; draw(); mn.scrollTop = t; }, col: v => { S.col = +v; save(); look(); const t = mn.scrollTop; draw(); mn.scrollTop = t; },
    act: v => { const f = acts[+v], x = $('ad2') ? $('ad2').value : ''; closeDlg(); f && f(x); },
    undo: () => {
      const c = cur(G); if (c.over) return; if (G.m === 'net') { conn.send('u'); return toast(T('sent')); }
      turn++; busy = false; const n = G.m === 'local' ? M.undoTo(c.st, c.st[c.st.length - 2] ? c.st[c.st.length - 2].t : 0) : M.undoTo(c.st, c.me); G.mv = G.mv.slice(0, n); sel = -1; hint = null; save(); board();
    },
    pass: () => { const c = cur(G); if (mine(c)) push('-1.-1'); },
    hint: async () => { const g = G, c = cur(g); if (!mine(c)) return; busy = true; const k = ++turn; board(); const m = await think(g.g, g.o, g.mv, 2, 700); if (G !== g || k !== turn) return; busy = false; if (m) { const [f, t] = m.split('.').map(Number); sel = -1; hint = [f, t].filter(i => i >= 0); if (t < 0) toast(T('pass')); } board(); },
    msg: () => { acts = [0, 1, 2, 3, 4, 5, 6, 7].map(i => () => { conn && conn.send('c', 'q' + i); toast(T('sent')); }); dlg.innerHTML = `<div role="dialog"><div class="ms">${acts.map((_, i) => `<button data-a="act" data-v="${i}">${T('q' + i)}</button>`).join('')}</div><button class="bt x" data-a="act" data-v="99">${T('back')}</button></div>`; dlg.hidden = false; },
    how: () => ask(T(G.g), '', [['back', () => { }]], `<div style="text-align:start;margin-bottom:14px;display:grid;gap:9px">${[1, 2, 3, 'w'].filter(i => METIN[G.g + i]).map(i => `<div>${T(G.g + i)}</div>`).join('')}</div>`),
    resign: () => ask(T('suresign'), '', [['no', () => { }], ['yes', () => { if (!G) return; if (G.m === 'net') return conn.send('r'); const c = cur(G); turn++; busy = false; G.over = { w: G.m === 'local' ? 1 - c.s.t : 1 - c.me, r: 'birak' }; save(); board(); }]]),
    copy: async () => { const l = link(G); try { await navigator.clipboard.writeText(l ? inv(G) + '\n' + l : G.kod); toast(T('copied')); } catch (e) { ask(T(l ? 'copy' : 'copycode'), l || G.kod, [['back', () => { }]]); } }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (b) { const f = ACT[b.dataset.a]; if (f && !b.disabled) f(b.dataset.v, b); return; }
    if (e.target === dlg && acts.length && dlg.querySelector('.ms')) return closeDlg();
    const v = e.target.closest('#bd'); if (v && dlg.hidden) { const r = v.getBoundingClientRect(), g = L ? L.g : G && G.g; if (!g) return; const i = CIZ.hit(g, (e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * CIZ.h(g), G ? flip() : false, L ? L.s : cur(G).s); L ? ltap(i) : tap(i); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'ad') { S.n = e.target.value.trim().slice(0, 24); save(); } if (e.target.id === 'kod') kodYaz = e.target.value; });
  document.addEventListener('keydown', e => { if (page[0] === 'pz' && dlg.hidden) { const k = ZEKA[G.g].key(G.z, e.key); if (k) { e.preventDefault(); return zact(k); } } if (e.key === 'Escape') { if (!dlg.hidden) { if (dlg.querySelector('.x')) closeDlg(); } else if (!(page[0] in TABS)) back(); } });
  const byHash = () => { const k = location.hash.slice(1).toUpperCase(); if (/^[A-HJ-NP-Z2-9]{6}$/.test(k) && !(G && G.kod === k)) { root('friend'); join(k); } };
  addEventListener('hashchange', byHash); addEventListener('pagehide', save);
  window.geri = () => { if (!dlg.hidden) { if (dlg.querySelector('.x')) closeDlg(); return true; } if (page[0] !== 'home') { stack.length ? back() : root('home'); return true; } return false; }; // Android geri tuşu
  look(); save(); draw(); byHash();
  const spl = $('spl'), kapa = () => { if (!spl.isConnected) return; spl.classList.add('git'); setTimeout(() => spl.remove(), 260); }; setTimeout(kapa, 1900); spl.addEventListener('click', kapa);
}
