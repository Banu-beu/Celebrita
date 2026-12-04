const { Venues } = require("../modules/venue/venue.model");
const { MenuPackages } = require("../modules/package/package.model");

const photos = [
  { url: "https://images.pexels.com/photos/30311728/pexels-photo-30311728.jpeg", alt: "Luxurious ballroom beautifully arranged for a grand evening event, with chandeliers illuminating the decor." },
  { url: "https://images.pexels.com/photos/17057003/pexels-photo-17057003.jpeg", alt: "Elegant restaurant interior featuring lush indoor trees and sophisticated dining setup, perfect for upscale events." },
  { url: "https://images.pexels.com/photos/38617091/pexels-photo-38617091.jpeg", alt: "Charming outdoor wedding setup at twilight with elegant decorations and a visible moon." },
  { url: "https://images.pexels.com/photos/33852468/pexels-photo-33852468.jpeg", alt: "Opulent wedding banquet hall featuring grand chandeliers and elegant decor." },
];

const venues = [
  { id: "grand", name: "Grand Palace Baku", region: "Bakı", type: "Şadlıq sarayı", price: 85, capacity: 500, rating: 4.9, events: ["Toy", "Nişan", "Ad günü", "Korporativ", "Digər"], images: [photos[0], photos[3], photos[1], photos[2]], description: "Zərif dekorasiya, geniş zal və xüsusi günləriniz üçün yaddaqalan atmosfer." },
  { id: "sahil", name: "Sahil Garden", region: "Abşeron", type: "Açıq hava", price: 70, capacity: 220, rating: 4.8, events: ["Toy", "Nişan", "Ad günü", "Digər"], images: [photos[2], photos[1], photos[0], photos[3]], description: "Açıq havada, işıqlar altında unudulmaz bayram axşamları." },
  { id: "mirvari", name: "Mirvari Restaurant", region: "Bakı", type: "Restoran", price: 55, capacity: 140, rating: 4.7, events: ["Ad günü", "Nişan", "Korporativ", "Digər"], images: [photos[1], photos[3], photos[2], photos[0]], description: "Zövqlü interyer və səmimi atmosferdə xüsusi görüşlər." },
  { id: "royal", name: "Royal Garden Hall", region: "Abşeron", type: "Şadlıq sarayı", price: 95, capacity: 400, rating: 4.9, events: ["Toy", "Nişan", "Korporativ", "Digər"], images: [photos[3], photos[0], photos[2], photos[1]], description: "Böyük mərasimlər üçün təntənəli zal və peşəkar xidmət." },
  { id: "gence", name: "Gəncə Zirvə Sarayı", region: "Bölgə", type: "Şadlıq sarayı", price: 60, capacity: 350, rating: 4.6, events: ["Toy", "Nişan", "Ad günü", "Korporativ", "Digər"], images: [photos[3], photos[0], photos[1], photos[2]], description: "Regionda toy və nişan üçün geniş zal və səmimi xidmət." },

  { id: "atelier-baku", name: "Atelier Baku", region: "Bakı", type: "Restoran", price: 65, capacity: 90, rating: 4.5, events: ["Ad günü", "Nişan", "Korporativ", "Digər"], images: [photos[1], photos[0]], description: "Minimalist interyer, isti işıqlandırma və kiçik tədbirlər üçün rahat masa düzülüşü." },
  { id: "caspian-terrace", name: "Caspian Terrace", region: "Bakı", type: "Terras restoranı", price: 90, capacity: 160, rating: 4.8, events: ["Toy", "Nişan", "Ad günü", "Korporativ"], images: [photos[2], photos[1]], description: "Dəniz mənzərəli terras, açıq hava masaları və axşam tədbirləri üçün zərif dekor." },
  { id: "ivory-hall", name: "Ivory Hall", region: "Bakı", type: "Şadlıq sarayı", price: 110, capacity: 600, rating: 4.9, events: ["Toy", "Nişan", "Korporativ"], images: [photos[3], photos[0]], description: "Kristal çilçıraqlar, geniş rəqs meydançası və klassik banket masaları." },
  { id: "gardenia", name: "Gardenia Event Garden", region: "Abşeron", type: "Açıq hava", price: 75, capacity: 250, rating: 4.6, events: ["Toy", "Nişan", "Ad günü", "Digər"], images: [photos[2], photos[0]], description: "Yaşıllıqlar arasında açıq hava mərasimi, uzun ziyafət masaları və dekorativ işıqlar." },
  { id: "old-town", name: "Old Town Boutique", region: "Bakı", type: "Restoran", price: 80, capacity: 75, rating: 4.7, events: ["Ad günü", "Nişan", "Korporativ"], images: [photos[1], photos[3]], description: "Tarixi üslubdan ilhamlanan butik məkan, sakit atmosfer və rahat oturma guşələri." },
  { id: "pearl-banqu", name: "Pearl Banquet", region: "Bakı", type: "Şadlıq sarayı", price: 100, capacity: 450, rating: 4.4, events: ["Toy", "Nişan", "Korporativ"], images: [photos[0], photos[3]], description: "Açıq rəngli interyer, dairəvi banket masaları və ailə tədbirləri üçün geniş zal." },
  { id: "terracotta", name: "Terracotta Bistro", region: "Bakı", type: "Restoran", price: 50, capacity: 60, rating: 4.2, events: ["Ad günü", "Korporativ", "Digər"], images: [photos[1], photos[2]], description: "Rahat bistro atmosferi, kiçik qruplar üçün ayrıca masa zonaları və isti rənglər." },
  { id: "blue-lagoon", name: "Blue Lagoon", region: "Abşeron", type: "Açıq hava", price: 85, capacity: 180, rating: 4.9, events: ["Toy", "Nişan", "Ad günü"], images: [photos[2], photos[3]], description: "Hovuz kənarında tədbir zonası, açıq hava oturacaqları və zərif axşam işıqlandırması." },
  { id: "sapphire", name: "Sapphire Ballroom", region: "Bakı", type: "Şadlıq sarayı", price: 120, capacity: 700, rating: 4.8, events: ["Toy", "Nişan", "Korporativ"], images: [photos[3], photos[0]], description: "Mavi-qızılı dekor, səhnə və böyük qonaq qrupları üçün geniş banket zalı." },
  { id: "lavender", name: "Lavender House", region: "Bakı", type: "Restoran", price: 58, capacity: 100, rating: 4.3, events: ["Ad günü", "Nişan", "Digər"], images: [photos[1], photos[2]], description: "Pastel tonlarda interyer, yumşaq oturacaqlar və ailəvi tədbirlər üçün sakit məkan." },
  { id: "bamboo", name: "Bamboo Garden", region: "Abşeron", type: "Açıq hava", price: 68, capacity: 130, rating: 4.1, events: ["Ad günü", "Nişan", "Korporativ"], images: [photos[2], photos[1]], description: "Təbii materiallar, yaşıllıq və rahat lounge oturacaqları ilə açıq hava məkanı." },
  { id: "heritage", name: "Heritage Grand", region: "Gəncə", type: "Şadlıq sarayı", price: 72, capacity: 380, rating: 4.6, events: ["Toy", "Nişan", "Ad günü", "Korporativ"], images: [photos[0], photos[3]], description: "Klassik banket zalı, ailə masaları və böyük mərasimlər üçün uyğun planlama." },
  { id: "narin", name: "Narin Kitchen & Events", region: "Bakı", type: "Restoran", price: 62, capacity: 110, rating: 4.0, events: ["Ad günü", "Nişan", "Korporativ"], images: [photos[1], photos[0]], description: "Müasir restoran interyeri, çevik masa düzülüşü və dost məclisləri üçün rahat zona." },
  { id: "moonlight", name: "Moonlight Venue", region: "Sumqayıt", type: "Açıq hava", price: 78, capacity: 200, rating: 4.7, events: ["Toy", "Nişan", "Ad günü"], images: [photos[2], photos[3]], description: "Axşam tədbirləri üçün dekorativ işıqlar, açıq səma altında masa düzülüşü." },
];

const packages = [
  { name: "Sadə Paket", multiplier: 1, services: "Zal xidməti, servis və standart dekor", menu: "Soyuq qəlyanaltılar, mövsüm salatı, toyuq yeməyi, desert və içkilər" },
  { name: "Klassik Paket", multiplier: 1.35, services: "Zal xidməti, klassik dekor, musiqi avadanlığı", menu: "Qəlyanaltı çeşidləri, iki salat, isti yemək, meyvə, desert və içkilər" },
  { name: "Premium Paket", multiplier: 1.9, services: "Premium dekor, aparıcı, foto guşəsi və servis", menu: "Zəngin qəlyanaltılar, üç salat, kabab və isti yeməklər, tort, meyvə və içkilər" },
  { name: "Zirvə Paket", multiplier: 2.6, services: "Tam dekor konsepti, canlı musiqi, foto guşəsi və VIP servis", menu: "Seçilmiş qəlyanaltılar, dəniz məhsulları, isti yeməklər, xüsusi desertlər və içkilər" },
];

// Server start olanda: cədvəl boşdursa doldurur (mövcud məlumata toxunmur)
const seedIfEmpty = async () => {
  // Hər startda yalnız çatışmayan demo məkanları əlavə edir; mövcud məkanlara və reytinqlərə toxunmur.
  for (const [i, venue] of venues.entries()) {
    const exists = await Venues.findByPk(venue.id);
    if (!exists) await Venues.create({ ...venue, sortOrder: i });
  }
  console.log("Seed: demo məkanları yoxlanıldı");
  if ((await MenuPackages.count()) === 0) {
    await MenuPackages.bulkCreate(packages.map((p, i) => ({ ...p, sortOrder: i })));
    console.log("Seed: menyu paketləri əlavə olundu");
  }
};

// npm run seed: seed məkanlarını sıfırdan yazır (id eyni olanlar yenilənir)
const seedForce = async () => {
  for (const [i, v] of venues.entries()) await Venues.upsert({ ...v, sortOrder: i });
  if ((await MenuPackages.count()) === 0) {
    await MenuPackages.bulkCreate(packages.map((p, i) => ({ ...p, sortOrder: i })));
  }
  console.log("Seed tamamlandı");
};

module.exports = { seedIfEmpty, seedForce };
