// Ambalajların gerçek uzun kenarı (cm). Raflarda ürünler bu ölçüye göre, birbirine oranlı dizilir.
// Jelatin: baskı dosyasındaki film genişliği (packs.json filmW); kağıt bant: rulo boyu; kutular: açılım ölçüsü.
export const GERCEK_CM: Record<string, number> = {
  guc_mini_j: 19, guc_orta_j: 23, guc_buyuk_j: 23, guc_battal_j: 26, guc_jumbo_j: 27.5,
  kar_mini_j: 19, kar_orta_j: 23, kar_buyuk_j: 23, kar_battal_j: 26, kar_jumbo_j: 27.5,
  guc_mini_k: 14.6, guc_orta_k: 18.6, guc_buyuk_k: 18.6, guc_battal_k: 21.6,
  buzd_kucuk: 21.2, buzd_orta: 21.2, buzd_buyuk: 21.2,
  kitty_kutu: 31, doggy_kutu: 25
};
// Görselde uzun kenar tüm genişliği kaplıyor; px = cm × ölçek
export const rafGenislik = (ad: string, olcek: number) => Math.round((GERCEK_CM[ad] ?? 22) * olcek);
