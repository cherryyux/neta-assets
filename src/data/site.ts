export type UstSecenek = 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K';
// Şirket bilgileri ve site ayarları. Yayına alırken yalnızca bu dosyadaki değerler değişir.
export const SITE = {
  firma: 'Neta Plastik Üretim ve Pazarlama A.Ş.',
  kisaAd: 'Neta Plastik',
  telefon: '+90 850 377 35 70',
  telefonHref: 'tel:+908503773570',
  eposta: 'info@netaplastik.com.tr',
  adres1: 'Kemalpaşa OSB Mah. 509 Sk. No:11',
  adres2: '35730 Kemalpaşa / İzmir',
  haritaHref: 'https://www.google.com/maps/search/?api=1&query=Kemalpa%C5%9Fa+OSB+509+Sokak+No%3A11+Kemalpa%C5%9Fa+%C4%B0zmir',
  haritaEmbed: 'https://www.google.com/maps?q=Kemalpa%C5%9Fa+OSB+509+Sokak+No:11+Kemalpa%C5%9Fa+%C4%B0zmir&output=embed',
  instagram: 'https://www.instagram.com/netaplastik/',
  linkedin: '', // şirket sayfası açılınca adresi buraya
  googleYorum: 'https://www.google.com/maps/search/?api=1&query=Neta+Plastik+Kemalpa%C5%9Fa',
  // Web3Forms erişim anahtarı (info@ adresine bağlı). Boşken formlar gönderilmez, ziyaretçiye
  // telefon ve e-posta gösterilir.
  formAnahtari: '',
  // Tasarım denemesi paneli (renk + anasayfa üst bölümü). Karar verilince false yapılır.
  onizlemePaneli: true,
  ustBolumVarsayilan: 'H'
};
