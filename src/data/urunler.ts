// Ürün verisi: "Neta Plastik Ürün ve Barkod Tablosu" (Drive), Güç Plast baskı dosyaları (litreler)
// ve ambalajlar. Görsel olmayan ürünlerde gorsel boş kalır, sayfada yer tutucu çıkar.

export type Dil = 'tr' | 'en';
export type Metin = { tr: string; en: string };

export type Grup = { id: string; ad: Metin; kisa: Metin; renk: string; zemin: string; yazi: string };
export const GRUPLAR: Grup[] = [
  { id: 'cop', ad: { tr: 'Çöp torbaları', en: 'Garbage bags' }, kisa: { tr: 'Mini boydan endüstriyel jumboya; mavi, siyah ve kokulu seçeneklerle.', en: 'From mini to industrial jumbo; blue, black and scented options.' }, renk: '#B5D65F', zemin: '#EFF6DA', yazi: '#24245E' },
  { id: 'buzdolabi', ad: { tr: 'Buzdolabı poşeti', en: 'Freezer bags' }, kisa: { tr: 'Kutuda ve rulo hâlinde, küçük, orta ve büyük boy.', en: 'Boxed and on a roll, in small, medium and large.' }, renk: '#EF6840', zemin: '#FDE6DE', yazi: '#24245E' },
  { id: 'mutfak', ad: { tr: 'Mutfak ürünleri', en: 'Kitchen products' }, kisa: { tr: 'Streç film, alüminyum folyo, pişirme kağıdı, fırın ve buz torbası.', en: 'Cling film, aluminium foil, baking paper, roasting and ice cube bags.' }, renk: '#1C4D92', zemin: '#DEE6F1', yazi: '#FFFFFF' },
  { id: 'evcil', ad: { tr: 'Evcil hayvan', en: 'Pet products' }, kisa: { tr: 'Köpek dışkı toplama torbası ve kedi kumu torbası.', en: 'Dog poop bags and cat litter bags.' }, renk: '#3B5A3E', zemin: '#E3EAE3', yazi: '#FFFFFF' }
];

export type Marka = { id: string; ad: string; logo: string; renk: string; zemin: string; baslik: Metin; metin: Metin; logoH: number };
export const MARKALAR: Marka[] = [
  { id: 'guc-plast', ad: 'Güç Plast', logo: 'gucplast.svg', renk: '#B5D65F', zemin: '#EFF6DA', logoH: 38,
    baslik: { tr: 'Mutfakta ve evde her gün, Güç Plast.', en: 'Every day, at home and in the kitchen: Güç Plast.' },
    metin: { tr: "Neta Plastik'in ilk kendi markası. Çöp torbasından buzdolabı poşetine, streç filmden pişirme kağıdına.", en: "Neta Plastik's first own brand. From garbage bags to freezer bags, from cling film to baking paper." } },
  { id: 'kardelen', ad: 'Kardelen', logo: 'kardelen.svg', renk: '#EF6840', zemin: '#FDE6DE', logoH: 54,
    baslik: { tr: 'Beş boyda Kardelen çöp torbası.', en: 'Kardelen garbage bags in five sizes.' },
    metin: { tr: 'Miniden jumboya rulo çöp torbası; jelatin ve kağıt bant ambalaj.', en: 'Garbage bags on a roll from mini to jumbo, in film or paper band packaging.' } },
  { id: 'doggybag', ad: 'DoggyBag', logo: 'doggybag.svg', renk: '#3B5A3E', zemin: '#E3EAE3', logoH: 38,
    baslik: { tr: 'Yürüyüşte yanınızda, DoggyBag.', en: 'DoggyBag, with you on every walk.' },
    metin: { tr: 'Köpek dışkı toplama torbası, kutuda 100 adet.', en: 'Dog poop bags, 100 in a box.' } },
  { id: 'kittybag', ad: 'KittyBag', logo: 'kittybag.svg', renk: '#1C4D92', zemin: '#DEE6F1', logoH: 38,
    baslik: { tr: 'Kum kabı için KittyBag.', en: 'KittyBag for the litter tray.' },
    metin: { tr: 'Kedi kumu torbası, kutuda 10 adet, 82 × 50 cm.', en: 'Cat litter bags, 10 in a box, 82 × 50 cm.' } }
];

export type Varyant = {
  id: string;            // adres çubuğunda #boy- ile
  ad: Metin;             // "Orta boy"
  kisa?: Metin;          // kartta ikinci satır
  hacim?: string;        // "30 L"
  olcu?: string;         // "55 × 60 cm"
  adet?: Metin;          // "20 adet"
  renk?: Metin;          // "Mavi, siyah"
  renkKodu?: string[];   // boy / koku rengi
  barkod?: string;       // paket barkodu
  koli?: Metin;          // "50 paket"
  kod?: string;          // ürün kodu
  gorsel?: string;       // public/img/urun altındaki dosya
  gorsel2?: string;      // kağıt bant ambalaj
  not?: Metin;
};
export type Urun = {
  slug: Metin; grup: string; marka: string;
  ad: Metin; aciklama: Metin;
  varyantlar: Varyant[];
  ambalaj?: Metin;
  uc3?: string;          // 3D görüntüleyicide açılacak ambalaj
};

const T = (tr: string, en: string): Metin => ({ tr, en });
const adet = (n: number | string) => T(`${n} adet`, `${n} pcs`);
const paket = (n: number) => T(`${n} paket`, `${n} packs`);
const MAVI_SIYAH = T('Mavi ya da siyah', 'Blue or black');
const SEFFAF = T('Şeffaf', 'Clear');

// Güç Plast boy renkleri (ambalajdan)
const BOY = { mini: '#F0585C', mini30: '#F7A9A0', orta: '#F4A438', buyuk: '#907CAC', battal: '#78BC84', jumbo: '#EC6430' };

export const URUNLER: Urun[] = [
  {
    slug: T('guc-plast-cop-torbasi', 'guc-plast-garbage-bags'), grup: 'cop', marka: 'guc-plast',
    ad: T('Güç Plast çöp torbası', 'Güç Plast garbage bags'),
    aciklama: T('Mutfak, banyo ve ofis kovalarından büyük konteynerlere, altı paket ve beş boyda rulo çöp torbası. Her boyun ambalajı kendi renginde; rafta aradığınızı uzaktan bulursunuz.',
      'Garbage bags on a roll in five sizes and six packs, from kitchen, bathroom and office bins to large containers. Each size has its own packaging colour, so it is easy to spot on the shelf.'),
    ambalaj: T('Jelatin ya da kağıt bant', 'Film or paper band'), uc3: 'guc',
    varyantlar: [
      { id: 'mini', ad: T('Mini boy', 'Mini'), hacim: '10 L', olcu: '40 × 50 cm', adet: adet(40), renk: SEFFAF, renkKodu: [BOY.mini], barkod: '8683529710098', koli: paket(50), kod: '300014', gorsel: 'guc_mini_j.webp', gorsel2: 'guc_mini_k.webp' },
      { id: 'mini-30', ad: T("Mini boy 30'lu", 'Mini, 30 pack'), hacim: '10 L', olcu: '40 × 50 cm', adet: adet(30), renkKodu: [BOY.mini30], barkod: '8683529710913', not: T('Yeni ürün', 'New product') },
      { id: 'orta', ad: T('Orta boy', 'Medium'), hacim: '30 L', olcu: '55 × 60 cm', adet: adet(20), renk: MAVI_SIYAH, renkKodu: [BOY.orta], barkod: '8683529710050', koli: paket(50), kod: '300015 / 300022', gorsel: 'guc_orta_j.webp', gorsel2: 'guc_orta_k.webp' },
      { id: 'buyuk', ad: T('Büyük boy', 'Large'), hacim: '50 L', olcu: '65 × 80 cm', adet: adet(10), renk: MAVI_SIYAH, renkKodu: [BOY.buyuk], barkod: '8683529710067', koli: paket(50), kod: '300016 / 300023', gorsel: 'guc_buyuk_j.webp', gorsel2: 'guc_buyuk_k.webp' },
      { id: 'battal', ad: T('Battal boy', 'Extra large'), hacim: '70 L', olcu: '75 × 90 cm', adet: adet(10), renk: MAVI_SIYAH, renkKodu: [BOY.battal], barkod: '8683529710074', koli: paket(25), kod: '300017 / 300024', gorsel: 'guc_battal_j.webp', gorsel2: 'guc_battal_k.webp' },
      { id: 'jumbo', ad: T('Jumbo boy', 'Jumbo'), hacim: '90 L', olcu: '80 × 110 cm', adet: adet(10), renk: MAVI_SIYAH, renkKodu: [BOY.jumbo], barkod: '8683529710081', koli: paket(25), kod: '300018 / 300025', gorsel: 'guc_jumbo_j.webp' }
    ]
  },
  {
    slug: T('kardelen-cop-torbasi', 'kardelen-garbage-bags'), grup: 'cop', marka: 'kardelen',
    ad: T('Kardelen çöp torbası', 'Kardelen garbage bags'),
    aciklama: T('Miniden jumboya beş boyda rulo çöp torbası. Mini şeffaf; orta, büyük, battal ve jumbo mavi ya da siyah.',
      'Garbage bags on a roll in five sizes from mini to jumbo. Mini is clear; medium, large, extra large and jumbo come in blue or black.'),
    ambalaj: T('Jelatin ya da kağıt bant', 'Film or paper band'), uc3: 'kar',
    varyantlar: [
      { id: 'mini', ad: T('Mini boy', 'Mini'), hacim: '10 L', olcu: '40 × 50 cm', adet: adet(40), renk: SEFFAF, renkKodu: [BOY.mini], barkod: '8683529710326', koli: paket(50), kod: '300056', gorsel: 'kar_mini_j.webp', gorsel2: 'kar_mini_k.webp' },
      { id: 'orta', ad: T('Orta boy', 'Medium'), hacim: '30 L', olcu: '55 × 60 cm', adet: adet(20), renk: MAVI_SIYAH, renkKodu: [BOY.orta], barkod: '8683529710333', koli: paket(50), kod: '300057 / 300058', gorsel: 'kar_orta_j.webp', gorsel2: 'kar_orta_k.webp' },
      { id: 'buyuk', ad: T('Büyük boy', 'Large'), hacim: '50 L', olcu: '65 × 80 cm', adet: adet(10), renk: MAVI_SIYAH, renkKodu: [BOY.buyuk], barkod: '8683529710340', koli: paket(50), kod: '300059 / 300060', gorsel: 'kar_buyuk_j.webp', gorsel2: 'kar_buyuk_k.webp' },
      { id: 'battal', ad: T('Battal boy', 'Extra large'), hacim: '70 L', olcu: '75 × 90 cm', adet: adet(10), renk: MAVI_SIYAH, renkKodu: [BOY.battal], barkod: '8683529710357', koli: paket(25), kod: '300061 / 300062', gorsel: 'kar_battal_j.webp', gorsel2: 'kar_battal_k.webp' },
      { id: 'jumbo', ad: T('Jumbo boy', 'Jumbo'), hacim: '90 L', olcu: '80 × 110 cm', adet: adet(10), renk: MAVI_SIYAH, renkKodu: [BOY.jumbo], barkod: '8683529710364', koli: paket(25), kod: '300063 / 300064', gorsel: 'kar_jumbo_j.webp', gorsel2: 'kar_jumbo_k.webp' }
    ]
  },
  {
    slug: T('buzgulu-cop-torbasi', 'drawstring-garbage-bags'), grup: 'cop', marka: 'guc-plast',
    ad: T('Büzgülü çöp torbası', 'Drawstring garbage bags'),
    aciklama: T('İpini çekip bağlayıp taşıyabileceğiniz büyük boy büzgülü çöp torbası. Üç kokulu ve bir kokusuz seçenek; her kokunun torba rengi farklı.',
      'Large drawstring garbage bags: pull the string, tie and carry. Three scented options and one unscented, each with its own bag colour.'),
    varyantlar: [
      { id: 'lavanta', ad: T('Lavanta', 'Lavender'), hacim: '50 L', olcu: '65 × 70 cm', adet: adet(10), renk: T('Mor', 'Purple'), renkKodu: ['#7A75AD'], barkod: '8683529710753', koli: paket(20), kod: '300036', gorsel: 'buzgulu_lavanta.webp' },
      { id: 'portakal', ad: T('Portakal', 'Orange'), hacim: '50 L', olcu: '65 × 70 cm', adet: adet(10), renk: T('Turuncu', 'Orange'), renkKodu: ['#E39E60'], barkod: '8683529710746', koli: paket(20), kod: '300036', gorsel: 'buzgulu_portakal.webp' },
      { id: 'limon', ad: T('Limon', 'Lemon'), hacim: '50 L', olcu: '65 × 70 cm', adet: adet(10), renk: T('Sarı', 'Yellow'), renkKodu: ['#DDBB64'], barkod: '8683529710739', koli: paket(20), kod: '300036', gorsel: 'buzgulu_limon.webp' },
      { id: 'kokusuz', ad: T('Kokusuz', 'Unscented'), hacim: '50 L', olcu: '65 × 70 cm', adet: adet(10), renk: T('Mavi', 'Blue'), renkKodu: ['#68A7D2'], barkod: '8683529710722', koli: paket(20), kod: '300036', gorsel: 'buzgulu_kokusuz.webp' }
    ]
  },
  {
    slug: T('endustriyel-cop-torbasi', 'industrial-garbage-bags'), grup: 'cop', marka: 'guc-plast',
    ad: T('Endüstriyel çöp torbası', 'Industrial garbage bags'),
    aciklama: T('İşyerleri, fabrikalar ve büyük konteynerler için battal ve jumbo boy endüstriyel çöp torbası. Kağıt bantlı rulo, mavi ya da siyah.',
      'Extra large and jumbo industrial garbage bags for workplaces, factories and large containers. Paper-banded roll, blue or black.'),
    ambalaj: T('Kağıt bant', 'Paper band'),
    varyantlar: [
      { id: 'battal-6', ad: T('Battal 6', 'Extra large 6'), hacim: '70 L', olcu: '75 × 90 cm', adet: adet(10), renk: MAVI_SIYAH, barkod: '8683529710449', koli: paket(20), kod: '300026 / 300027', gorsel: 'guc_end300_k.webp' },
      { id: 'jumbo-6', ad: T('Jumbo 6', 'Jumbo 6'), hacim: '90 L', olcu: '80 × 110 cm', adet: adet(10), renk: MAVI_SIYAH, barkod: '8683529710814', koli: paket(20), kod: '300028 / 300029', gorsel: 'guc_end400_k.webp' },
      { id: 'jumbo-7', ad: T('Jumbo 7', 'Jumbo 7'), hacim: '90 L', olcu: '80 × 110 cm', adet: adet(10), renk: MAVI_SIYAH, barkod: '8683529710838', koli: paket(20), kod: '300030 / 300031', gorsel: 'guc_end400_k.webp' },
      { id: 'jumbo-8', ad: T('Jumbo 8', 'Jumbo 8'), hacim: '90 L', olcu: '80 × 110 cm', adet: adet(10), renk: MAVI_SIYAH, barkod: '8683529710456', koli: paket(20), kod: '300032 / 300033', gorsel: 'guc_end500_k.webp' },
      { id: 'jumbo-10', ad: T('Jumbo 10', 'Jumbo 10'), hacim: '90 L', olcu: '80 × 110 cm', adet: adet(10), renk: MAVI_SIYAH, barkod: '8683529710463', koli: paket(20), kod: '300034 / 300035', gorsel: 'guc_end500_k.webp' }
    ]
  },
  {
    slug: T('buzdolabi-poseti', 'freezer-bags'), grup: 'buzdolabi', marka: 'guc-plast',
    ad: T('Buzdolabı poşeti', 'Freezer bags'),
    aciklama: T('Sebze, meyve ve yiyecekleri buzdolabında ve dondurucuda saklamak için kutulu buzdolabı poşeti. Üç boy ve dört kutu bir arada kampanyalı paket.',
      'Boxed freezer bags for keeping vegetables, fruit and food in the fridge and freezer. Three sizes, plus a value pack of four boxes.'),
    varyantlar: [
      { id: 'kucuk', ad: T('Küçük boy', 'Small'), olcu: '20 × 30 cm', adet: adet(50), renk: SEFFAF, barkod: '8683529710869', koli: paket(48), kod: '300070', gorsel: 'buzd_kucuk.webp' },
      { id: 'orta', ad: T('Orta boy', 'Medium'), olcu: '24 × 38 cm', adet: adet(20), renk: SEFFAF, barkod: '8683529710845', koli: paket(60), kod: '300071', gorsel: 'buzd_orta.webp' },
      { id: 'buyuk', ad: T('Büyük boy', 'Large'), olcu: '30 × 45 cm', adet: adet(20), renk: SEFFAF, barkod: '8683529710883', koli: paket(48), kod: '300072', gorsel: 'buzd_buyuk.webp' },
      { id: '4-al-3-ode', ad: T('4 al 3 öde', 'Buy 4, pay 3'), kisa: T('Orta boy, 4 kutu × 20 adet', 'Medium, 4 boxes × 20 pcs'), olcu: '24 × 38 cm', adet: adet(80), renk: SEFFAF, barkod: '8683529710555', koli: paket(15), kod: '300073', gorsel: 'buzd_4al3.webp' }
    ]
  },
  {
    slug: T('rulo-buzdolabi-poseti', 'freezer-bags-on-a-roll'), grup: 'buzdolabi', marka: 'guc-plast',
    ad: T('Rulo buzdolabı poşeti', 'Freezer bags on a roll'),
    aciklama: T('Rulodan kopararak kullanılan buzdolabı poşeti; 100 ve 70 adetlik rulolar.', 'Freezer bags you tear off the roll, in rolls of 100 and 70.'),
    varyantlar: [
      { id: 'kucuk', ad: T('Küçük boy', 'Small'), olcu: '20 × 30 cm', adet: adet(100), renk: SEFFAF, barkod: '8683529710258', koli: paket(30), kod: '300066' },
      { id: 'orta', ad: T('Orta boy', 'Medium'), olcu: '24 × 38 cm', adet: adet(100), renk: SEFFAF, barkod: '8683529710272', koli: paket(30), kod: '300050' },
      { id: 'buyuk', ad: T('Büyük boy', 'Large'), olcu: '35 × 45 cm', adet: adet(70), renk: SEFFAF, barkod: '8683529710265', koli: paket(30), kod: '300067' }
    ]
  },
  {
    slug: T('pisirme-kagidi', 'baking-paper'), grup: 'mutfak', marka: 'guc-plast',
    ad: T('Pişirme kağıdı', 'Baking paper'),
    aciklama: T('Tepsiye uygun ölçüde hazır kesilmiş pişirme kağıdı, kutuda 10 yaprak.', 'Pre-cut baking paper sized for oven trays, 10 sheets in a box.'),
    varyantlar: [
      { id: '10lu', ad: T("10'lu", '10 sheets'), olcu: '42 × 37 cm', adet: adet(10), barkod: '8683529710586', koli: paket(24), kod: '300076', gorsel: 'pisirme_kagidi_10.webp' }
    ]
  },
  {
    slug: T('firin-torbasi', 'roasting-bags'), grup: 'mutfak', marka: 'guc-plast',
    ad: T('Fırın torbası', 'Roasting bags'),
    aciklama: T('Et, tavuk ve sebzeyi fırında kendi suyuyla pişirmek için fırın torbası, pakette 8 torba.', 'Roasting bags for cooking meat, chicken and vegetables in their own juices, 8 bags in a pack.'),
    varyantlar: [
      { id: '8li', ad: T("8'li", '8 bags'), olcu: '25 × 38 cm', adet: adet(8), barkod: '8683529710616', koli: paket(48), kod: '300079', gorsel: 'firin_paket.webp' }
    ]
  },
  {
    slug: T('strec-film', 'cling-film'), grup: 'mutfak', marka: 'guc-plast',
    ad: T('Streç film', 'Cling film'),
    aciklama: T('Yiyecekleri kaplamak ve saklamak için 30 cm genişliğinde streç film, kutuda 15 ve 33 metre.', '30 cm wide cling film for covering and storing food, 15 and 33 metres in a box.'),
    varyantlar: [
      { id: '15-m', ad: T('15 metre', '15 metres'), olcu: '30 cm × 15 m', barkod: '8683529710562', koli: paket(24), kod: '300074', gorsel: 'strec_film.jpg' },
      { id: '33-m', ad: T('33 metre', '33 metres'), olcu: '30 cm × 33 m', barkod: '8683529710579', koli: paket(24), kod: '300075', gorsel: 'strec_33.webp' }
    ]
  },
  {
    slug: T('aluminyum-folyo', 'aluminium-foil'), grup: 'mutfak', marka: 'guc-plast',
    ad: T('Alüminyum folyo', 'Aluminium foil'),
    aciklama: T('Pişirmek, sarmak ve saklamak için 30 cm genişliğinde alüminyum folyo, kutuda 8 ve 15 metre.', '30 cm wide aluminium foil for cooking, wrapping and storing, 8 and 15 metres in a box.'),
    varyantlar: [
      { id: '8-m', ad: T('8 metre', '8 metres'), olcu: '30 cm × 8 m', barkod: '8683529710593', koli: paket(24), kod: '300077', gorsel: 'aluminyum_folyo.jpg' },
      { id: '15-m', ad: T('15 metre', '15 metres'), olcu: '30 cm × 15 m', barkod: '8683529710609', koli: paket(24), kod: '300078', gorsel: 'folyo_15.webp' }
    ]
  },
  {
    slug: T('buz-torbasi', 'ice-cube-bags'), grup: 'mutfak', marka: 'guc-plast',
    ad: T('Buz torbası', 'Ice cube bags'),
    aciklama: T('Kalıba gerek kalmadan buz yapmak için buz torbası: pakette 7 torba, toplam 196 buz küpü.', 'Ice cube bags for making ice without a tray: 7 bags in a pack, 196 ice cubes in all.'),
    varyantlar: [
      { id: '7li', ad: T("7'li", '7 bags'), kisa: T('196 buz küpü', '196 ice cubes'), olcu: '36 × 17 cm', adet: adet(7), barkod: '8683529710623', koli: paket(24), kod: '300080', gorsel: 'buz_paket.webp' }
    ]
  },
  {
    slug: T('doggybag-kopek-diski-torbasi', 'doggybag-dog-poop-bags'), grup: 'evcil', marka: 'doggybag',
    ad: T('Köpek dışkı toplama torbası', 'Dog poop bags'),
    aciklama: T('Yürüyüşlerde cebinizde taşıyabileceğiniz köpek dışkı toplama torbası, kutuda 100 adet.', 'Dog poop bags to carry in your pocket on walks, 100 in a box.'),
    varyantlar: [
      { id: '100lu', ad: T("100'lü", '100 bags'), olcu: '24 × 38 cm', adet: adet(100), renk: SEFFAF, barkod: '8683529710203', koli: paket(30), kod: '300068', gorsel: 'doggy_kutu.webp' }
    ]
  },
  {
    slug: T('kittybag-kedi-kumu-torbasi', 'kittybag-cat-litter-bags'), grup: 'evcil', marka: 'kittybag',
    ad: T('Kedi kumu torbası', 'Cat litter bags'),
    aciklama: T('Kum kabına geçirilen kedi kumu torbası; kum değiştirmek kolaylaşır. Kutuda 10 adet.', 'Cat litter bags that line the litter tray and make changing the litter easier. 10 in a box.'),
    varyantlar: [
      { id: '10lu', ad: T("10'lu", '10 bags'), olcu: '82 × 50 cm', adet: adet(10), renk: SEFFAF, barkod: '8683529710227', koli: paket(20), kod: '300069', gorsel: 'kitty_kutu.webp' }
    ]
  }
];

export const grup = (id: string) => GRUPLAR.find((g) => g.id === id)!;
export const marka = (id: string) => MARKALAR.find((m) => m.id === id)!;
export const ilkGorsel = (u: Urun) => u.varyantlar.find((v) => v.gorsel)?.gorsel;
export const urunSayisi = (f: (u: Urun) => boolean) => URUNLER.filter(f).reduce((n, u) => n + u.varyantlar.length, 0);
export const barkodYaz = (b?: string) => (b && b.length === 13 ? `${b[0]} ${b.slice(1, 7)} ${b.slice(7)}` : b ?? '');
