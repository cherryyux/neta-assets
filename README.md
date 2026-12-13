# Neta Plastik web sitesi — tasarım önizlemesi

Yeni sitenin tasarım sayfaları, tarayıcıda gezilebilir hâlde. Gerçek site değil; metinlerde [eklenecek] yazan yerler ve KVKK metni geçici.

## Sayfalar
- index.html — Anasayfa
- urunler.html — Ürünler (kategori, marka filtresi ve arama çalışıyor)
- urun.html — Ürün sayfası örneği (Güç Plast Mini; Jelatin / Kağıt bant geçişi)
- marka.html — Marka sayfası örneği (Güç Plast)
- ozel-uretim.html, kurumsal.html, iletisim.html, kariyer.html, kvkk.html
- anasayfa-gri.html — anasayfanın koyu gri renk denemesi (menüde yok)
- mokap/ — çöp torbası ambalajlarının dönen 3D mokapları

Header.dc.html ve Footer.dc.html ortak üst menü ve altbilgi; dc.js sayfaları bunlarla birleştiriyor.

## GitHub Pages'e koymak
1. GitHub'da yeni bir repo aç (ör. netaplastik-site).
2. Bu klasördeki her şeyi reponun köküne yükle (.nojekyll dosyası dahil).
3. Settings › Pages › Branch: main, klasör: / (root) › Save.
4. Bir dakika sonra adres: https://KULLANICI.github.io/netaplastik-site/

Dosyaları çift tıklayıp bilgisayarda açınca sayfalar boş görünür; bir web sunucusundan (GitHub Pages ya da `python3 -m http.server`) açılmaları gerekiyor.
