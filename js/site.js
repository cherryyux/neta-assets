// Neta Plastik — formlar ve KVKK penceresi.
(function () {
  var dil = document.body.dataset.dil || 'tr';
  var tr = dil === 'tr';
  var anahtar = document.body.dataset.anahtar || '';

  // ---- KVKK penceresi: bağlantı sayfadan çıkmadan açılır, "Okudum" kutuyu işaretler ----
  var acikPencere = null, cagiran = null, hedefKutu = null;
  function ac(id, link) {
    var p = document.getElementById(id);
    if (!p) return false;
    acikPencere = p; cagiran = link;
    var form = link && link.closest('form');
    hedefKutu = form ? form.querySelector('input[name="kvkk"]') : null;
    p.classList.add('acik');
    document.body.style.overflow = 'hidden';
    var k = p.querySelector('[data-kvkk-kapat]');
    if (k) k.focus();
    return true;
  }
  function kapat() {
    if (!acikPencere) return;
    acikPencere.classList.remove('acik');
    document.body.style.overflow = '';
    acikPencere = null;
    if (cagiran) cagiran.focus();
  }
  document.addEventListener('click', function (e) {
    var l = e.target.closest('[data-kvkk]');
    if (l && ac('kvkk-' + l.dataset.kvkk, l)) { e.preventDefault(); return; }
    if (e.target.closest('[data-kvkk-kapat]')) { kapat(); return; }
    if (e.target.closest('[data-kvkk-onay]')) { if (hedefKutu) hedefKutu.checked = true; kapat(); return; }
    if (acikPencere && e.target === acikPencere) kapat();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') kapat();
    if (e.key === 'Tab' && acikPencere) {
      var f = acikPencere.querySelectorAll('button, a[href]');
      if (!f.length) return;
      var ilk = f[0], son = f[f.length - 1];
      if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); }
      else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
    }
  });

  // ---- Formlar: Web3Forms anahtarı varsa e-postaya gönderir ----
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var durum = form.querySelector('.durum');
    var dugme = form.querySelector('button[type=submit]');
    function yaz(m, tip) { durum.textContent = m; durum.className = 'durum ' + (tip || ''); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var kvkk = form.querySelector('input[name="kvkk"]');
      if (kvkk && !kvkk.checked) { yaz(tr ? 'Göndermeden önce aydınlatma metnini onaylayın.' : 'Please confirm the privacy notice before sending.', 'hata'); kvkk.focus(); return; }
      if (!anahtar) {
        yaz(tr ? 'Form henüz bağlanmadı. Şimdilik bize +90 850 377 35 70 numarasından ya da info@netaplastik.com.tr adresinden ulaşabilirsiniz.'
               : 'This form is not connected yet. For now, please reach us on +90 850 377 35 70 or at info@netaplastik.com.tr.', 'hata');
        return;
      }
      var veri = new FormData(form);
      veri.append('access_key', anahtar);
      veri.append('subject', (form.dataset.konu || 'Web sitesi formu') + (veri.get('firma') ? ' · ' + veri.get('firma') : ''));
      veri.append('from_name', 'netaplastik.com');
      veri.delete('kvkk');
      dugme.disabled = true;
      yaz(tr ? 'Gönderiliyor…' : 'Sending…', '');
      fetch('https://api.web3forms.com/submit', { method: 'POST', body: veri, headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.success) {
            form.reset();
            yaz(tr ? 'Teşekkürler, mesajınız bize ulaştı. En kısa sürede dönüş yapacağız.' : 'Thank you, we have received your message and will get back to you soon.', 'ok');
          } else { throw new Error(j && j.message); }
        })
        .catch(function () {
          yaz(tr ? 'Mesaj gönderilemedi. Lütfen +90 850 377 35 70 numarasından ya da info@netaplastik.com.tr adresinden bize ulaşın.'
                 : 'Your message could not be sent. Please reach us on +90 850 377 35 70 or at info@netaplastik.com.tr.', 'hata');
        })
        .finally(function () { dugme.disabled = false; });
    });
  });
})();
