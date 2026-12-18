// Small runtime for the design pages: fills {{ }} values, repeats <sc-for>, shows <sc-if>,
// pulls in <dc-import> parts (Header, Footer) and re-renders when a page's state changes.
(function () {
  'use strict';

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch) {
      Object.assign(this.state, typeof patch === 'function' ? patch(this.state) : patch);
      if (this.__render) this.__render();
    }
    renderVals() { return {}; }
  }
  window.DCLogic = DCLogic;

  const docs = {};
  const load = (name) => docs[name] || (docs[name] = fetch(name + '.dc.html')
    .then((r) => { if (!r.ok) throw new Error(name + ': ' + r.status); return r.text(); })
    .then((t) => new DOMParser().parseFromString(t, 'text/html')));

  const parts = (doc) => {
    const tpl = doc.querySelector('template#dc');
    const sc = doc.querySelector('script[data-dc-script]');
    let defaults = {};
    try {
      const meta = JSON.parse((sc && sc.getAttribute('data-props')) || '{}');
      for (const [k, v] of Object.entries(meta)) if (k[0] !== '$' && v && 'default' in v) defaults[k] = v.default;
    } catch (e) { /* no defaults */ }
    return { root: tpl ? tpl.content : doc.body, code: sc ? sc.textContent : '', defaults };
  };

  const logic = (code, props) => {
    if (!/class\s+Component/.test(code)) return new DCLogic(props);
    const Cls = new Function('DCLogic', code + '\nreturn Component;')(DCLogic);
    return new Cls(props);
  };

  const fns = {};
  const evaluate = (expr, scope) => {
    const f = fns[expr] || (fns[expr] = new Function('s', 'with (s) { return (' + expr + '); }'));
    try { return f(scope); } catch (e) { console.warn('dc:', expr, e); return undefined; }
  };
  const ONE = /^\s*\{\{([\s\S]+?)\}\}\s*$/;
  const ANY = /\{\{([\s\S]+?)\}\}/g;
  const text = (s, scope) => s.replace(ANY, (_, e) => { const v = evaluate(e, scope); return v == null ? '' : String(v); });

  const helmets = new Set();
  const styles = [];
  const addHelmet = (root, key) => {
    if (helmets.has(key)) return;
    helmets.add(key);
    const h = root.querySelector('helmet');
    if (!h) return;
    for (const n of h.children) {
      const c = document.importNode(n, true);
      if (c.localName === 'style') styles.push([c, c.textContent]);
      document.head.appendChild(c);
    }
  };

  // ---- Renk denemesi: the design's navy family is swapped for another base colour at render time ----
  const ANA = {
    lacivert: { ad: 'Lacivert', renk: '#24245E', map: {} },
    antrasit: { ad: 'Antrasit', renk: '#383E42', map: {
      '#24245E': '#383E42', '#5B5B70': '#5D6368', '#F3F3F6': '#F2F3F4', '#E6E6EE': '#E4E6E8', '#D9D9E3': '#D5D8DB',
      '#C9C9E0': '#C5CACD', '#E1E1EE': '#DFE2E4', '#3E3E78': '#50575C', '#5A5A8E': '#62696E', '#4A4A60': '#4A4F54',
      '#E4E4EC': '#E2E4E6', '#3A3A5C': '#4E555A', '#C9C9D6': '#C8CCCF', '#8E8EC0': '#8E979C', '#33336E': '#454B50',
      'RGBA(36,36,94,0.12)': 'rgba(56,62,66,0.12)', '#1E1E4E': '#1E2225' } },
    komur: { ad: 'Kömür', renk: '#2B2B2B', map: {
      '#24245E': '#2B2B2B', '#5B5B70': '#5C5C5C', '#F3F3F6': '#F3F3F3', '#E6E6EE': '#E6E6E6', '#D9D9E3': '#D9D9D9',
      '#C9C9E0': '#C9C9C9', '#E1E1EE': '#E1E1E1', '#3E3E78': '#454545', '#5A5A8E': '#666666', '#4A4A60': '#4A4A4A',
      '#E4E4EC': '#E4E4E4', '#3A3A5C': '#3D3D3D', '#C9C9D6': '#CACACA', '#8E8EC0': '#8E8E8E', '#33336E': '#3A3A3A',
      'RGBA(36,36,94,0.12)': 'rgba(43,43,43,0.12)', '#1E1E4E': '#1A1A1A' } },
    siyah: { ad: 'Siyah', renk: '#141414' },
    kart: { ad: 'Personel kartı laciverti', renk: '#2B3876', map: {
      '#24245E': '#2B3876', '#5B5B70': '#4A4F68', '#F3F3F6': '#F2F2F5', '#E6E6EE': '#E9E9EE', '#D9D9E3': '#D6D5E0',
      '#C9C9E0': '#CECDDC', '#E1E1EE': '#E3E1E8', '#3E3E78': '#4A57A0', '#5A5A8E': '#6670AE', '#4A4A60': '#4A4F68',
      '#E4E4EC': '#E3E1E8', '#3A3A5C': '#2A3351', '#C9C9D6': '#B3B1CB', '#8E8EC0': '#9A98BA', '#33336E': '#34428A',
      'RGBA(36,36,94,0.12)': 'rgba(43,56,118,0.12)', '#1E1E4E': '#172039' } },
    kartkoyu: { ad: 'Personel kartı gece mavisi', renk: '#172039', map: {
      '#24245E': '#172039', '#5B5B70': '#4A4F68', '#F3F3F6': '#F2F2F5', '#E6E6EE': '#E9E9EE', '#D9D9E3': '#D6D5E0',
      '#C9C9E0': '#CECDDC', '#E1E1EE': '#E3E1E8', '#3E3E78': '#2F3A5E', '#5A5A8E': '#4A5578', '#4A4A60': '#4A4F68',
      '#E4E4EC': '#E3E1E8', '#3A3A5C': '#2A3351', '#C9C9D6': '#B3B1CB', '#8E8EC0': '#9A98BA', '#33336E': '#222B48',
      'RGBA(36,36,94,0.12)': 'rgba(23,32,57,0.12)', '#1E1E4E': '#10172A' } }
  };
  // Other base colours: every navy-family colour keeps its lightness and takes the new hue; the dark ones
  // used on dark grounds (borders, panels) move with the base so they stay visible on it.
  const hex2hsl = (h) => {
    const n = parseInt(h.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return [0, 0, l];
    const s = d / (1 - Math.abs(2 * l - 1));
    const hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [(hh * 60 + 360) % 360, s, l];
  };
  const hsl2hex = (h, s, l) => {
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return '#' + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const FAMILY = ['#5B5B70', '#F3F3F6', '#E6E6EE', '#D9D9E3', '#C9C9E0', '#E1E1EE', '#3E3E78', '#5A5A8E', '#4A4A60',
    '#E4E4EC', '#3A3A5C', '#C9C9D6', '#8E8EC0', '#33336E', '#1E1E4E'];
  const MOVES = ['#33336E', '#1E1E4E', '#3E3E78', '#3A3A5C', '#5A5A8E'];
  const NAVY = hex2hsl('#24245E');
  for (const o of Object.values(ANA)) {
    if (o.map) continue;
    const [bh, bs, bl] = hex2hsl(o.renk), ratio = bs / NAVY[1], dl = bl - NAVY[2];
    const n = parseInt(o.renk.slice(1), 16);
    o.map = { '#24245E': o.renk, 'RGBA(36,36,94,0.12)': `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},0.12)` };
    for (const c of FAMILY) {
      const [, s, l] = hex2hsl(c);
      const nl = MOVES.includes(c) ? Math.min(0.9, Math.max(0.04, l + dl + (bl < 0.15 ? 0.06 : 0))) : l;
      o.map[c] = hsl2hex(bh, Math.min(1, s * ratio), nl);
    }
  }
  const VURGU = {
    beyaz: { ad: 'Beyaz', renk: '#FFFFFF' },
    yesil: { ad: 'Fıstık yeşili', renk: '#A4CB3F' },
    turuncu: { ad: 'Kardelen turuncusu', renk: '#EF6840' },
    kehribar: { ad: 'Kehribar', renk: '#F4A438' },
    lavanta: { ad: 'Lavanta (personel kartı)', renk: '#B3B1CB' },
    pastel: { ad: 'Pastel turuncu (personel kartı)', renk: '#EB9A7C' }
  };
  // homepage top section: the current one and options A-D (sections marked data-ust in index.html)
  const UST = {
    mevcut: { ad: 'Şimdiki', alt: 'Marka kutuları' },
    A: { ad: 'A', alt: 'Ürün grupları' },
    B: { ad: 'B', alt: 'İki ana ürün sahnesi' },
    C: { ad: 'C', alt: 'Belgeli üretim' },
    D: { ad: 'D', alt: 'Açık yeşil zemin, liste' },
    E: { ad: 'E', alt: 'Koyu sahne' },
    F: { ad: 'F', alt: 'Kayan ürün rafı' },
    G: { ad: 'G', alt: 'Yazının içinde ürünler' },
    H: { ad: 'H', alt: 'Doğa ve belgeler' },
    I: { ad: 'I', alt: 'Gün ışığı, kaide' },
    J: { ad: 'J', alt: 'Dev yaprak' },
    K: { ad: 'K', alt: 'Tepeler ve güneş' }
  };
  const store = {
    get(k) { try { return localStorage.getItem('neta-' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('neta-' + k, v); } catch (e) { /* storage off: links carry it */ } }
  };
  const q = new URLSearchParams(location.search);
  const secim = {
    ana: ANA[q.get('ana')] ? q.get('ana') : (ANA[store.get('ana')] ? store.get('ana') : 'lacivert'),
    vurgu: VURGU[q.get('vurgu')] ? q.get('vurgu') : (VURGU[store.get('vurgu')] ? store.get('vurgu') : 'beyaz'),
    ust: UST[q.get('ust')] ? q.get('ust') : (UST[store.get('ust')] ? store.get('ust') : 'mevcut')
  };
  const swap = (s, map, re) => s.replace(re, (m) => map[m.toUpperCase().replace(/\s+/g, '')] || m);
  function paint(root) {
    const map = ANA[secim.ana].map, keys = Object.keys(map);
    document.documentElement.dataset.vurgu = secim.vurgu;
    document.documentElement.dataset.ust = secim.ust;
    for (const [node, orig] of styles) node.textContent = orig;
    if (keys.length) {
      const re = new RegExp(keys.map((k) => k.startsWith('#') ? k + '(?![0-9a-f])' : k.replace(/[().,]/g, '\\$&').replace(/,/g, ',\\s*')).join('|'), 'gi');
      for (const el of root.querySelectorAll('[style],[fill],[stroke]')) {
        for (const a of ['style', 'fill', 'stroke']) { const v = el.getAttribute(a); if (v) el.setAttribute(a, swap(v, map, re)); }
      }
      for (const [node, orig] of styles) node.textContent = swap(orig, map, re);
    }
    const qs = 'ana=' + secim.ana + '&vurgu=' + secim.vurgu + '&ust=' + secim.ust;
    for (const a of root.querySelectorAll('a[href$=".html"], a[href*=".html?"], a[href*=".html#"]')) {
      const [path, hash] = a.getAttribute('href').split('#');
      a.setAttribute('href', path.split('?')[0] + '?' + qs + (hash ? '#' + hash : ''));
    }
  }

  function panel(redraw) {
    const css = document.createElement('style');
    css.textContent = Object.entries(VURGU).filter(([k]) => k !== 'beyaz').map(([k, o]) => `html[data-vurgu="${k}"] [data-vurgu-yazi]{color:${o.renk} !important}`).join('\n') + `
#renk{position:fixed;left:16px;bottom:16px;z-index:55;font:14px/1.35 'Outfit',system-ui,sans-serif;color:#1d1d1f}
#renk>button{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-radius:22px;border:0;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.18);font:inherit;font-weight:600;cursor:pointer;color:inherit}
#renk .dot{width:16px;height:16px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
#renk .box{position:absolute;left:0;bottom:54px;width:340px;max-height:calc(100vh - 90px);overflow:auto;background:#fff;border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.2);padding:16px;display:none}
#renk.open .box{display:block}
#renk h4{margin:0 0 8px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6b6b72;font-weight:600}
#renk .row{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:14px}
#renk .opt{display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 10px;font-size:13px;line-height:1.2;border-radius:10px;border:1.5px solid #e3e3e8;background:#fff;font:inherit;cursor:pointer;text-align:left;color:inherit}
#renk .opt[aria-pressed="true"]{border-color:#1d1d1f;font-weight:600}
#renk .opt .dot{flex:none}
#renk p{margin:0;font-size:12.5px;color:#6b6b72}
#renk>button{max-width:calc(100vw - 32px)}
#renk .etiket{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
#renk>button .dot{flex:none}
#renk .opt small{display:block;font-size:11.5px;font-weight:400;color:#6b6b72;margin-top:1px}
#renk .harf{flex:none;width:24px;height:24px;border-radius:7px;background:#F3F3F6;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700}
#renk .opt[aria-pressed="true"] .harf{background:#1d1d1f;color:#fff}
` + Object.keys(UST).map((k) => `html:not([data-ust="${k}"]) [data-ust="${k}"]{display:none !important}`).join('\n');
    document.head.appendChild(css);
    const wrap = document.createElement('div');
    wrap.id = 'renk';
    const ustVar = !!document.querySelector('#dc-root [data-ust]');
    const ustOpt = (key, o) => `<button class="opt" data-g="ust" data-k="${key}" aria-pressed="${secim.ust === key}"><span class="harf">${key === 'mevcut' ? '–' : o.ad}</span><span>${key === 'mevcut' ? o.ad : o.alt}${key === 'mevcut' ? `<small>${o.alt}</small>` : ''}</span></button>`;
    const opt = (grp, key, o) => `<button class="opt" data-g="${grp}" data-k="${key}" aria-pressed="${secim[grp] === key}"><span class="dot" style="background:${o.renk}"></span>${o.ad}</button>`;
    const fill = () => {
      wrap.innerHTML = `<div class="box" role="dialog" aria-label="Renk ve üst bölüm denemesi">
${ustVar ? `<h4>Anasayfa üst bölüm</h4><div class="row">${Object.entries(UST).map(([k, o]) => ustOpt(k, o)).join('')}</div>` : ''}
<h4>Ana renk</h4><div class="row">${Object.entries(ANA).map(([k, o]) => opt('ana', k, o)).join('')}</div>
<h4>Koyu zemindeki iletişim yazıları</h4><div class="row">${Object.entries(VURGU).map(([k, o]) => opt('vurgu', k, o)).join('')}</div>
<p>Seçim sayfalar arasında korunur. Kömür + fıstık yeşili, şu anki siteye en yakın hâl.</p></div>
<button class="toggle" aria-expanded="${wrap.classList.contains('open')}"><span class="dot" style="background:${ANA[secim.ana].renk}"></span><span class="dot" style="background:${VURGU[secim.vurgu].renk}"></span><span class="etiket">${ustVar ? `Üst bölüm: ${secim.ust === 'mevcut' ? 'şimdiki' : secim.ust} · ` : ''}Renk: ${ANA[secim.ana].ad} · ${VURGU[secim.vurgu].ad}</span></button>`;
    };
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('toggle')) { wrap.classList.toggle('open'); fill(); return; }
      secim[b.dataset.g] = b.dataset.k;
      store.set(b.dataset.g, b.dataset.k);
      history.replaceState(null, '', location.pathname + '?ana=' + secim.ana + '&vurgu=' + secim.vurgu + '&ust=' + secim.ust + location.hash);
      fill();
      redraw();
      if (b.dataset.g === 'ust') window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.addEventListener('click', (e) => { if (!e.composedPath().includes(wrap) && wrap.classList.contains('open')) { wrap.classList.remove('open'); fill(); } });
    fill();
    document.body.appendChild(wrap);
  }

  function renderChildren(src, out, scope) { for (const n of src.childNodes) renderNode(n, out, scope); }

  function renderNode(n, out, scope) {
    if (n.nodeType === 3) { out.appendChild(document.createTextNode(n.nodeValue.includes('{{') ? text(n.nodeValue, scope) : n.nodeValue)); return; }
    if (n.nodeType !== 1) return;
    const tag = n.localName;
    if (tag === 'helmet') return;
    if (tag === 'sc-for') {
      const m = ONE.exec(n.getAttribute('list') || '');
      const list = m ? evaluate(m[1], scope) : [];
      const as = n.getAttribute('as') || 'item';
      (list || []).forEach((item, i) => { const s = Object.create(scope); s[as] = item; s.index = i; renderChildren(n, out, s); });
      return;
    }
    if (tag === 'sc-if') {
      const m = ONE.exec(n.getAttribute('value') || '');
      if (m && evaluate(m[1], scope)) renderChildren(n, out, scope);
      return;
    }
    if (tag === 'dc-import') { renderImport(n, out, scope); return; }

    const el = n.namespaceURI === 'http://www.w3.org/1999/xhtml' ? document.createElement(tag) : document.createElementNS(n.namespaceURI, n.tagName);
    for (const a of n.attributes) {
      const name = a.name, v = a.value;
      if (name.startsWith('hint-')) continue;
      const m = ONE.exec(v);
      if (name.startsWith('on') && m) {
        const fn = evaluate(m[1], scope);
        let ev = name.slice(2);
        if (ev === 'change' && (tag === 'textarea' || (tag === 'input' && !/^(checkbox|radio|file)$/.test(n.getAttribute('type') || '')))) ev = 'input';
        if (typeof fn === 'function') el.addEventListener(ev, fn);
        continue;
      }
      if (m) {
        const val = evaluate(m[1], scope);
        if (name === 'value' || name === 'checked') el.__bound = true;
        if (name === 'checked') { el.checked = !!val; if (val) el.setAttribute('checked', ''); continue; }
        if (val === false && !name.startsWith('aria-')) continue;
        if (val == null) continue;
        el.setAttribute(name, String(val));
        if (name === 'value' && 'value' in el) el.value = String(val);
        continue;
      }
      el.setAttribute(name, v.includes('{{') ? text(v, scope) : v);
    }
    renderChildren(n, el, scope);
    out.appendChild(el);
  }

  function renderImport(n, out, scope) {
    const name = n.getAttribute('name');
    const doc = docs[name + ':ready'];
    if (!doc) return;
    const p = parts(doc);
    const props = Object.assign({}, p.defaults);
    for (const a of n.attributes) {
      if (a.name === 'name' || a.name.startsWith('hint-')) continue;
      const m = ONE.exec(a.value);
      props[a.name] = m ? evaluate(m[1], scope) : a.value;
    }
    addHelmet(p.root, name);
    const inst = logic(p.code, props);
    const vals = inst.renderVals() || {};
    renderChildren(p.root, out, Object.assign(Object.create(null), vals));
  }

  async function preload(root) {
    const names = new Set([...root.querySelectorAll('dc-import')].map((e) => e.getAttribute('name')));
    for (const name of names) {
      if (docs[name + ':ready']) continue;
      const d = await load(name);
      docs[name + ':ready'] = d;
      await preload(parts(d).root);
    }
  }

  async function start() {
    const p = parts(document);
    addHelmet(p.root, '__page');
    await preload(p.root);
    const mount = document.createElement('div');
    mount.id = 'dc-root';
    document.body.appendChild(mount);
    const inst = logic(p.code, p.defaults);
    const draw = () => {
      const a = document.activeElement, fields = [...mount.querySelectorAll('input,textarea,select')];
      const fi = fields.indexOf(a), sel = fi >= 0 && 'selectionStart' in a ? [a.selectionStart, a.selectionEnd] : null;
      // what people typed is kept across a re-render (e.g. opening the KVKK pop-up); fields tied to state are left to the state
      const sy = window.scrollY;
      const frag = document.createDocumentFragment();
      renderChildren(p.root, frag, Object.assign(Object.create(null), inst.renderVals() || {}));
      mount.replaceChildren(frag);
      mount.querySelectorAll('input,textarea,select').forEach((f, i) => {
        const o = fields[i];   // the field the person was filling in goes back in place, chosen files included
        if (o && !o.__bound && !f.__bound && o.tagName === f.tagName && o.type === f.type) f.replaceWith(o);
      });
      if (window.scrollY !== sy) window.scrollTo(0, sy);
      if (fi >= 0) {
        const f = mount.querySelectorAll('input,textarea,select')[fi];
        if (f) { f.focus(); if (sel) try { f.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text field */ } }
      }
    };
    const redraw = () => { draw(); paint(mount); };
    inst.__render = redraw;
    redraw();
    panel(redraw);
    document.documentElement.classList.remove('dc-loading');
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }

  document.addEventListener('DOMContentLoaded', () => {
    start().catch((e) => {
      console.error(e);
      document.body.insertAdjacentHTML('beforeend', '<p style="font:16px system-ui;padding:24px">Sayfa yüklenemedi. Dosyaları bir web sunucusundan açın (ör. GitHub Pages); çift tıklayarak açınca çalışmaz.</p>');
    });
  });
})();
