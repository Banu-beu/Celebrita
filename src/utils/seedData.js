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
];

const packages = [
  { name: "Sadə Paket", multiplier: 1, services: "Zal xidməti, servis və standart dekor", menu: "Soyuq qəlyanaltılar, mövsüm salatı, toyuq yeməyi, desert və içkilər" },
  { name: "Klassik Paket", multiplier: 1.35, services: "Zal xidməti, klassik dekor, musiqi avadanlığı", menu: "Qəlyanaltı çeşidləri, iki salat, isti yemək, meyvə, desert və içkilər" },
  { name: "Premium Paket", multiplier: 1.9, services: "Premium dekor, aparıcı, foto guşəsi və servis", menu: "Zəngin qəlyanaltılar, üç salat, kabab və isti yeməklər, tort, meyvə və içkilər" },
  { name: "Zirvə Paket", multiplier: 2.6, services: "Tam dekor konsepti, canlı musiqi, foto guşəsi və VIP servis", menu: "Seçilmiş qəlyanaltılar, dəniz məhsulları, isti yeməklər, xüsusi desertlər və içkilər" },
];

// Server start olanda: cədvəl boşdursa doldurur (mövcud məlumata toxunmur)
const seedIfEmpty = async () => {
  if ((await Venues.count()) === 0) {
    await Venues.bulkCreate(venues.map((v, i) => ({ ...v, sortOrder: i })));
    console.log("Seed: məkanlar əlavə olundu");
  }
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
