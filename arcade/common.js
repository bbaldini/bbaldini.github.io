// Parti comuni alle pagine arcade: lingua, schermata CV, progetti, about con la mappa.
(function () {
  const S = {
    start: { it: 'PREMI START', en: 'PRESS START' }, dl: { it: 'Scarica CV (PDF)', en: 'Download CV (PDF)' },
    levels: { it: 'LIVELLI SUPERATI', en: 'LEVELS CLEARED' }, stats: { it: 'STATISTICHE', en: 'STATS' },
    lvl: { it: 'LIV', en: 'LVL' }, bonus: { it: 'BONUS', en: 'BONUS' }, player: { it: '1 GIOCATRICE', en: 'PLAYER 1' },
    all: { it: 'Tutti', en: 'All' }, priv: { it: 'privato', en: 'private' },
    tour: { it: '▶ Gioca il percorso', en: '▶ Play the path' }, stop: { it: '■ Ferma', en: '■ Stop' },
    fileurl: { it: 'La mappa non si carica da un file aperto con doppio clic: apri il sito da un server', en: 'The map cannot load from a file opened by double-click: open the site from a server' },
    tiny: { it: '▶ Apri TinyBologna, la mappa completa', en: '▶ Open TinyBologna, the full map' },
    altri: { it: 'tutte le fonti', en: 'all sources' },
    mapcred: { it: 'Dati della mappa', en: 'Map data' },
    pdfnote: { it: 'Il PDF è in inglese.', en: '' },
  };
  const I = {
    lang: localStorage.getItem('lang') || ((navigator.language || '').startsWith('it') ? 'it' : 'en'),
    hooks: [],
    t(o) { return o == null ? '' : typeof o === 'string' ? o : (o[I.lang] ?? o.en ?? o.it); },
    s(k) { return I.t(S[k]); },
    set(l) { I.lang = l; localStorage.setItem('lang', l); document.documentElement.lang = l; I.hooks.forEach(f => f()); },
    on(f) { I.hooks.push(f); f(); },
    toggle() {
      const w = document.createElement('span'); w.className = 'lang';
      const draw = () => { w.innerHTML = ['it', 'en'].map(l => `<button type="button" data-l="${l}" aria-pressed="${I.lang === l}">${l.toUpperCase()}</button>`).join(''); };
      w.onclick = e => { const b = e.target.closest('button'); if (b) I.set(b.dataset.l); };
      I.hooks.push(draw); draw(); return w;
    },
  };
  document.documentElement.lang = I.lang;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const year = d => (d || '').slice(0, 7).replace('-', '/');

  // ---------- link con le icone del sito attuale ----------
  function links(cls = 'ico') {
    return window.CV.links.map(l => `<a class="${cls}" href="${l.href}"${l.href.startsWith('mailto') ? '' : ' target="_blank" rel="noopener"'} aria-label="${l.k}"><span class="i">${(window.ICONS || {})[l.icon] || ''}</span>${l.k}</a>`).join('');
  }

  // ---------- schermata CV ----------
  function cv(el, { onStart, hiscore = '2027' } = {}) {
    I.on(() => {
      const C = window.CV, t = I.t;
      el.innerHTML = `<div class="cv-box">
        <div class="cv-top"><span>${I.s('player')}</span><span class="hs">HI-SCORE ${hiscore}</span><span class="lang-slot"></span></div>
        <div class="cv-hero"><div class="ph" style="background-image:url(assets/photo.png)" role="img" aria-label="Benedetta Baldini"></div>
          <div><h1>${C.name}</h1><p class="role">${esc(t(C.role))}</p></div></div>
        <div class="cv-actions">
          <a class="btn" href="${C.pdf}" download>⬇ ${I.s('dl')}</a>
          <button class="btn ghost start-btn" type="button"><span class="blink">${I.s('start')}</span> ▶</button>
          <small style="color:var(--dim)">${I.s('pdfnote')}</small>
        </div>
        <div class="cv-links">${links()}</div></div>`;
      el.querySelector('.lang-slot').append(I.toggle());
      el.querySelector('.start-btn').onclick = () => onStart && onStart();
    });
  }

  // ---------- progetti ----------
  function projects(el) {
    let filt = 'all';
    I.on(draw);
    function draw() {
      const P = window.PROJECTS, kinds = [...new Set(P.map(p => p.kind[1]))];
      el.innerHTML = `<div class="chips">${['all', ...kinds].map(k => `<button type="button" data-k="${k}" aria-pressed="${filt === k}">${k === 'all' ? I.s('all') : esc(I.t({ it: P.find(p => p.kind[1] === k).kind[0], en: k }))}</button>`).join('')}</div>
        <div class="carts">${P.filter(p => filt === 'all' || p.kind[1] === filt).map(p => `
          <a class="cart" href="progetto.html?p=${p.slug}">
            ${p.gif ? `<img src="assets/${p.gif}" alt="" loading="lazy">` : ''}
            <div class="b"><span class="tag">${esc(I.t({ it: p.kind[0], en: p.kind[1] }))} · ${esc(I.t(p.area))}</span><h3>${esc(p.title)}</h3><p>${esc(I.t(p.text))}</p></div></a>`).join('')}</div>`;
      el.querySelector('.chips').onclick = e => { const b = e.target.closest('button'); if (b) { filt = b.dataset.k; draw(); } };
    }
  }


  // ---------- about: Bologna isometrica che segue il CV ----------
  function about(el) {
    let cur = 0, timer = null, frame;
    I.on(draw);
    function draw() {
      const C = window.CV;
      el.innerHTML = `<div class="about"><div class="stops">${C.stages.map((s, i) => `<button type="button" data-i="${i}" aria-current="${i === cur}">
          <span class="yr">${s.lvl === 'bonus' ? I.s('bonus') : I.s('lvl') + ' ' + s.lvl} · ${s.years}</span><span class="pl">${esc(s.place)}</span><span class="ad">${esc(s.addr)}</span></button>`).join('')}</div>
        <div class="stage"><div class="bubble"></div><iframe title="Bologna isometrica"></iframe>
        <button class="btn tour" type="button"></button>${location.protocol === 'file:' ? `<div class="bubble" style="top:auto;bottom:80px;border-color:var(--pink)"><span class="px" style="color:var(--pink)">${I.s('fileurl')}</span></div>` : ''}</div></div>
        <p style="margin:22px 0 14px"><a class="btn" href="https://tiny.bologna.it/" target="_blank" rel="noopener">${I.s('tiny')}</a></p>
        <p style="color:var(--dim);font-size:17px;margin:10px 0 0">${I.s('mapcred')}: <a href="https://opendata.comune.bologna.it/" target="_blank" rel="noopener">Comune di Bologna</a> · <a href="https://www.tper.it/" target="_blank" rel="noopener">TPER</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · Regione Emilia-Romagna · Copernicus · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> · <a href="https://tiny.bologna.it/" target="_blank" rel="noopener">${I.s('altri')}</a></p>`;
      frame = el.querySelector('iframe');
      frame.src = 'mappa/index.html?embed';
      el.querySelector('.stops').onclick = e => { const b = e.target.closest('button'); if (b) { stopTour(); go(+b.dataset.i); } };
      el.querySelector('.tour').onclick = () => timer ? stopTour() : startTour();
      frame.addEventListener('load', () => go(cur));
      go(cur, true);
    }
    function go(i, noFly) {
      const C = window.CV, s = C.stages[i]; cur = i;
      el.querySelectorAll('.stops button').forEach((b, j) => b.setAttribute('aria-current', j === i));
      el.querySelector('.bubble').innerHTML = `<span class="px">${s.lvl === 'bonus' ? I.s('bonus') : I.s('lvl') + ' ' + s.lvl} · ${esc(s.place)}</span><p>${esc(I.t(s.title))}. ${esc(I.t(s.text))}</p>`;
      el.querySelector('.tour').textContent = timer ? I.s('stop') : I.s('tour');
      if (!noFly && frame && frame.contentWindow) frame.contentWindow.postMessage({ t: 'fly', lon: s.lon, lat: s.lat, swiss: !!s.train }, '*');
    }
    function startTour() { go(0); timer = setInterval(() => go((cur + 1) % window.CV.stages.length), 6000); go(cur); }
    function stopTour() { clearInterval(timer); timer = null; go(cur, true); }
    return { go };
  }

  window.SITE = { I, esc, links, cv, projects, about };
})();
