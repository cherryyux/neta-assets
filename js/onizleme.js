// Tasarım denemesi paneli: ana renk, koyu zemindeki iletişim yazısının rengi ve anasayfa üst bölümü.
// Karar verilince src/data/site.ts içinde onizlemePaneli: false yapılır ve bu dosya yüklenmez.
(function () {
  var root = document.documentElement;
  var DEG = ['--ana', '--metin2', '--zemin', '--cizgi', '--cizgi2', '--soluk', '--zemin2', '--ana-a1', '--ana-a2', '--metin3', '--zemin3', '--koyu2', '--soluk3', '--ana-a3', '--ana-k1', '--ana-k2'];
  var HEX = ['#24245E', '#5B5B70', '#F3F3F6', '#E6E6EE', '#D9D9E3', '#C9C9E0', '#E1E1EE', '#3E3E78', '#5A5A8E', '#4A4A60', '#E4E4EC', '#3A3A5C', '#C9C9D6', '#8E8EC0', '#33336E', '#1E1E4E'];
  var ANA = {
    lacivert: { ad: 'Lacivert', renk: '#24245E', d: HEX },
    antrasit: { ad: 'Antrasit', renk: '#383E42', d: ['#383E42', '#5D6368', '#F2F3F4', '#E4E6E8', '#D5D8DB', '#C5CACD', '#DFE2E4', '#50575C', '#62696E', '#4A4F54', '#E2E4E6', '#4E555A', '#C8CCCF', '#8E979C', '#454B50', '#1E2225'] },
    komur: { ad: 'Kömür', renk: '#2B2B2B', d: ['#2B2B2B', '#5C5C5C', '#F3F3F3', '#E6E6E6', '#D9D9D9', '#C9C9C9', '#E1E1E1', '#454545', '#666666', '#4A4A4A', '#E4E4E4', '#3D3D3D', '#CACACA', '#8E8E8E', '#3A3A3A', '#1A1A1A'] },
    siyah: { ad: 'Siyah', renk: '#141414', d: ['#141414', '#5C5C5C', '#F3F3F3', '#E6E6E6', '#D9D9D9', '#C9C9C9', '#E1E1E1', '#3A3A3A', '#5A5A5A', '#4A4A4A', '#E4E4E4', '#333333', '#CACACA', '#8E8E8E', '#2A2A2A', '#0A0A0A'] },
    kart: { ad: 'Personel kartı laciverti', renk: '#2B3876', d: ['#2B3876', '#4A4F68', '#F2F2F5', '#E9E9EE', '#D6D5E0', '#CECDDC', '#E3E1E8', '#4A57A0', '#6670AE', '#4A4F68', '#E3E1E8', '#2A3351', '#B3B1CB', '#9A98BA', '#34428A', '#172039'] },
    kartkoyu: { ad: 'Personel kartı gece mavisi', renk: '#172039', d: ['#172039', '#4A4F68', '#F2F2F5', '#E9E9EE', '#D6D5E0', '#CECDDC', '#E3E1E8', '#2F3A5E', '#4A5578', '#4A4F68', '#E3E1E8', '#2A3351', '#B3B1CB', '#9A98BA', '#222B48', '#10172A'] }
  };
  var VURGU = {
    beyaz: { ad: 'Beyaz', renk: '#FFFFFF' }, yesil: { ad: 'Fıstık yeşili', renk: '#A4CB3F' }, turuncu: { ad: 'Kardelen turuncusu', renk: '#EF6840' },
    kehribar: { ad: 'Kehribar', renk: '#F4A438' }, lavanta: { ad: 'Lavanta', renk: '#B3B1CB' }, pastel: { ad: 'Pastel turuncu', renk: '#EB9A7C' }
  };
  var UST = { C: 'Belgeli üretim', D: 'Açık yeşil zemin, liste', E: 'Koyu sahne', G: 'Yazının içinde ürünler', H: 'Doğa ve belgeler', I: 'Gün ışığı, kaide', J: 'Dev yaprak', K: 'Tepeler ve güneş' };
  var HZEMIN = {
    orman: { ad: 'Orman yeşili', renk: '#1F3B2B' }, lacivert: { ad: 'Lacivert', renk: '#24245E' }, antrasit: { ad: 'Antrasit', renk: '#383E42' },
    gece: { ad: 'Gece mavisi', renk: '#172039' }, petrol: { ad: 'Petrol', renk: '#174245' }, acik: { ad: 'Açık', renk: '#EEF2E6' }
  };
  var depo = { get: function (k) { try { return localStorage.getItem('neta-' + k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem('neta-' + k, v); } catch (e) {} } };
  var q = new URLSearchParams(location.search);
  var vars = document.body.dataset.ustVarsayilan || 'H';
  function al(k, liste, v) { var x = q.get(k); if (liste[x]) return x; x = depo.get(k); return liste[x] ? x : v; }
  var secim = { ana: al('ana', ANA, 'lacivert'), vurgu: al('vurgu', VURGU, 'beyaz'), ust: al('ust', UST, vars), hzemin: al('hzemin', HZEMIN, 'orman') };

  function uygula() {
    var a = ANA[secim.ana];
    DEG.forEach(function (d, i) { root.style.setProperty(d, a.d[i]); });
    var n = parseInt(a.renk.slice(1), 16);
    root.style.setProperty('--ana-12', 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',0.12)');
    root.style.setProperty('--vurgu', VURGU[secim.vurgu].renk);
    root.dataset.ust = secim.ust;
    root.dataset.hzemin = secim.hzemin;
    if (secim.vurgu === 'beyaz') delete root.dataset.vurgu; else root.dataset.vurgu = secim.vurgu;
    var meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = a.renk;
  }
  uygula();

  var ustVar = !!document.querySelector('[data-ust]');
  var css = document.createElement('style');
  css.textContent = '#onizleme{position:fixed;left:16px;bottom:16px;z-index:55;font:14px/1.35 Outfit,system-ui,sans-serif;color:#1d1d1f}' +
    '#onizleme>button{display:flex;align-items:center;gap:8px;height:44px;max-width:calc(100vw - 32px);padding:0 16px;border-radius:22px;border:0;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.18);font:inherit;font-weight:600;cursor:pointer;color:inherit}' +
    '#onizleme .dot{flex:none;width:16px;height:16px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}' +
    '#onizleme .etiket{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}' +
    '#onizleme .box{position:absolute;left:0;bottom:54px;width:340px;max-width:calc(100vw - 32px);max-height:calc(100vh - 90px);overflow:auto;background:#fff;border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.2);padding:16px;display:none}' +
    '#onizleme.open .box{display:block}' +
    '#onizleme .kapat{position:sticky;top:0;float:right;margin:-6px -6px 0 0;width:36px;height:36px;border-radius:50%;border:0;background:#F3F3F6;font-size:22px;line-height:1;cursor:pointer;color:#1d1d1f;z-index:1}' +
    '@media (max-width:600px){#onizleme>button{padding:0 14px;height:40px;font-size:13px}#onizleme .box{max-height:52vh}}' +
    '#onizleme h4{margin:0 0 8px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6b6b72;font-weight:600}' +
    '#onizleme .row{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:14px}' +
    '#onizleme .opt{display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 10px;line-height:1.2;border-radius:10px;border:1.5px solid #e3e3e8;background:#fff;font:inherit;font-size:13px;cursor:pointer;text-align:left;color:inherit}' +
    '#onizleme .opt[aria-pressed="true"]{border-color:#1d1d1f;font-weight:600}' +
    '#onizleme .harf{flex:none;width:24px;height:24px;border-radius:7px;background:#F3F3F6;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700}' +
    '#onizleme .opt[aria-pressed="true"] .harf{background:#1d1d1f;color:#fff}' +
    '#onizleme p{margin:0;font-size:12.5px;color:#6b6b72}' +
    Object.keys(UST).map(function (k) { return 'html:not([data-ust="' + k + '"]) [data-ust="' + k + '"]{display:none !important}'; }).join('');
  document.head.appendChild(css);

  var wrap = document.createElement('div');
  wrap.id = 'onizleme';
  function dugme(g, k, icerik) { return '<button class="opt" data-g="' + g + '" data-k="' + k + '" aria-pressed="' + (secim[g] === k) + '">' + icerik + '</button>'; }
  function doldur() {
    var html = '<div class="box" role="dialog" aria-label="Tasarım denemesi"><button class="kapat" type="button" aria-label="Paneli kapat">×</button>';
    if (ustVar) html += '<h4>Anasayfa üst bölüm</h4><div class="row">' + Object.keys(UST).map(function (k) { return dugme('ust', k, '<span class="harf">' + k + '</span><span>' + UST[k] + '</span>'); }).join('') + '</div>';
    if (document.querySelector('[data-ust="H"]')) html += '<h4>H: Doğa ve belgeler zemini</h4><div class="row">' + Object.keys(HZEMIN).map(function (k) { return dugme('hzemin', k, '<span class="dot" style="background:' + HZEMIN[k].renk + '"></span>' + HZEMIN[k].ad); }).join('') + '</div>';
    html += '<h4>Ana renk</h4><div class="row">' + Object.keys(ANA).map(function (k) { return dugme('ana', k, '<span class="dot" style="background:' + ANA[k].renk + '"></span>' + ANA[k].ad); }).join('') + '</div>';
    html += '<h4>Koyu zemindeki iletişim yazıları</h4><div class="row">' + Object.keys(VURGU).map(function (k) { return dugme('vurgu', k, '<span class="dot" style="background:' + VURGU[k].renk + '"></span>' + VURGU[k].ad); }).join('') + '</div>';
    html += '<p>Bu panel yalnızca önizlemede. Seçim sayfalar arasında korunur.</p></div>';
    html += '<button class="toggle" aria-expanded="' + wrap.classList.contains('open') + '"><span class="dot" style="background:' + ANA[secim.ana].renk + '"></span><span class="dot" style="background:' + VURGU[secim.vurgu].renk + '"></span><span class="etiket">Seçenekler · ' + (ustVar ? 'Üst bölüm: ' + secim.ust + ' · ' : '') + 'Renk: ' + ANA[secim.ana].ad + '</span></button>';
    wrap.innerHTML = html;
  }
  wrap.addEventListener('click', function (e) {
    e.stopPropagation(); // panel yeniden çizilince tıklanan düğme sayfadan kopuyor; dışarı tıklandı sanılıp kapanmasın
    var b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('kapat')) { wrap.classList.remove('open'); doldur(); wrap.querySelector('.toggle').focus(); return; }
    if (b.classList.contains('toggle')) { wrap.classList.toggle('open'); doldur(); wrap.querySelector('.toggle').focus(); return; }
    secim[b.dataset.g] = b.dataset.k;
    depo.set(b.dataset.g, b.dataset.k);
    if (b.dataset.g === 'hzemin') { secim.ust = 'H'; depo.set('ust', 'H'); }
    uygula(); doldur();
    var y = wrap.querySelector('[data-g="' + b.dataset.g + '"][data-k="' + b.dataset.k + '"]'); if (y) y.focus();
    if (b.dataset.g === 'ust' || b.dataset.g === 'hzemin') window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  document.addEventListener('click', function (e) { if (e.target.isConnected && !wrap.contains(e.target) && wrap.classList.contains('open')) { wrap.classList.remove('open'); doldur(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wrap.classList.contains('open')) { wrap.classList.remove('open'); doldur(); wrap.querySelector('.toggle').focus(); } });
  doldur();
  document.body.appendChild(wrap);
})();
