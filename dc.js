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
  const addHelmet = (root, key) => {
    if (helmets.has(key)) return;
    helmets.add(key);
    const h = root.querySelector('helmet');
    if (!h) return;
    for (const n of h.children) document.head.appendChild(document.importNode(n, true));
  };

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
      const frag = document.createDocumentFragment();
      renderChildren(p.root, frag, Object.assign(Object.create(null), inst.renderVals() || {}));
      mount.replaceChildren(frag);
      if (fi >= 0) {
        const f = mount.querySelectorAll('input,textarea,select')[fi];
        if (f) { f.focus(); if (sel) try { f.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text field */ } }
      }
    };
    inst.__render = draw;
    draw();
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
