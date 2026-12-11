import { User, Product, Request, Review, Notification } from '../models/index.js';

// Demo accounts — DO NOT use in production / Faqat demo uchun
export const DEMO_PASSWORD = 'demo12345';

const users = [
  { key: 'admin', name: 'Admin', phone: '+998900000000', role: 'admin', region: 'toshkent-sh', password: process.env.ADMIN_PASSWORD || 'admin12345' },
  { key: 'f1', name: 'Rustam Aliyev', phone: '+998901111111', role: 'farmer', region: 'samarqand', organization: '"Zarafshon" fermer xo\'jaligi', bio: "15 yillik tajriba. Pomidor, bodring va uzum yetishtiramiz. Kimyoviy o'g'itlarsiz.", isApproved: true },
  { key: 'f2', name: 'Dilnoza Karimova', phone: '+998902222222', role: 'farmer', region: 'fargona', organization: '"Oltin vodiy" agro', bio: "Farg'ona vodiysining eng shirin meva va sabzavotlari. Restoranlarga muntazam yetkazib beramiz.", isApproved: true },
  { key: 'f3', name: 'Bahodir Toshmatov', phone: '+998903333333', role: 'farmer', region: 'qashqadaryo', organization: 'Toshmatov chorvachilik', bio: "Go'sht va sut mahsulotlari. O'z yaylovimizda boqilgan mollar.", isApproved: true },
  { key: 'f4', name: 'Sardor Yo\'ldoshev', phone: '+998904444444', role: 'farmer', region: 'xorazm', organization: 'Xiva poliz', bio: 'Yangi fermer.', isApproved: false },
  { key: 'b1', name: 'Kamola Rahimova', phone: '+998905555555', role: 'buyer', region: 'toshkent-sh', organization: '"Afsona" restorani' },
  { key: 'b2', name: 'Jasur Nazarov', phone: '+998906666666', role: 'buyer', region: 'toshkent-sh', organization: 'Mahalla do\'koni' },
];

const daysAgo = (n) => new Date(Date.now() - n * 24 * 3600 * 1000);

const products = [
  { f: 'f1', title: 'Pomidor', category: 'sabzavot', price: 9000, quantity: 2500, unit: 'kg', minOrder: 50, region: 'samarqand', district: 'Urgut', delivery: true, description: "Issiqxonada emas, ochiq dalada yetishtirilgan pishgan pomidor. Har kuni yangi uziladi.", age: 10 },
  { f: 'f2', title: 'Pomidor', category: 'sabzavot', price: 8000, quantity: 1200, unit: 'kg', minOrder: 30, region: 'fargona', district: "Qo'qon", delivery: false, description: "Pishiq, go'shtdor pomidor. Salat va sous uchun ideal.", age: 2 },
  { f: 'f1', title: 'Bodring', category: 'sabzavot', price: 7000, quantity: 900, unit: 'kg', minOrder: 20, region: 'samarqand', delivery: true, description: 'Qarsildoq, achchiq emas, yangi uzilgan bodring.', age: 3 },
  { f: 'f2', title: 'Kartoshka', category: 'sabzavot', price: 5500, quantity: 10000, unit: 'kg', minOrder: 100, region: 'fargona', delivery: true, description: "Saralangan, yirik kartoshka. Qopda (50 kg).", age: 9 },
  { f: 'f1', title: 'Kartoshka', category: 'sabzavot', price: 5000, quantity: 6000, unit: 'kg', minOrder: 100, region: 'samarqand', delivery: false, description: 'Mahalliy nav kartoshka, uzoq saqlanadi.', age: 1 },
  { f: 'f2', title: 'Piyoz', category: 'sabzavot', price: 3500, quantity: 8000, unit: 'kg', minOrder: 100, region: 'fargona', delivery: true, description: 'Sariq piyoz, quruq va toza.', age: 4 },
  { f: 'f2', title: 'Sabzi', category: 'sabzavot', price: 4000, quantity: 5000, unit: 'kg', minOrder: 50, region: 'fargona', delivery: true, description: "Osh uchun sariq va qizil sabzi. Mirzao'ng'irchoq navi.", age: 5 },
  { f: 'f2', title: 'Olma', category: 'meva', price: 12000, quantity: 3000, unit: 'kg', minOrder: 20, region: 'fargona', delivery: true, description: "Semerenka va Golden navlari. Bog'dan to'g'ridan-to'g'ri.", age: 12 },
  { f: 'f1', title: 'Olma', category: 'meva', price: 11000, quantity: 1500, unit: 'kg', minOrder: 20, region: 'samarqand', delivery: false, description: 'Shirin qizil olma.', age: 2 },
  { f: 'f1', title: 'Uzum (Husayni)', category: 'meva', price: 18000, quantity: 800, unit: 'kg', minOrder: 10, region: 'samarqand', delivery: true, description: "Mashhur Husayni navi. Shirin, urug'i kam.", age: 3 },
  { f: 'f2', title: 'Anor', category: 'meva', price: 20000, quantity: 600, unit: 'kg', minOrder: 10, region: 'fargona', delivery: true, description: "Qip-qizil, sersuv anor.", age: 6 },
  { f: 'f1', title: 'Qovun (Mirzachul)', category: 'poliz', price: 8000, quantity: 2000, unit: 'kg', minOrder: 50, region: 'samarqand', delivery: true, description: "Xushbo'y, asaldek shirin qovun.", age: 8 },
  { f: 'f2', title: 'Tarvuz', category: 'poliz', price: 3000, quantity: 7000, unit: 'kg', minOrder: 100, region: 'fargona', delivery: false, description: 'Katta, qizil tarvuzlar.', age: 1 },
  { f: 'f3', title: "Bug'doy", category: 'don', price: 3200000, quantity: 50, unit: 'tonna', minOrder: 1, region: 'qashqadaryo', delivery: true, description: "Oziq-ovqat bug'doyi, 1-sinf. Narx 1 tonna uchun.", age: 15 },
  { f: 'f3', title: "Mol go'shti", category: 'gosht', price: 95000, quantity: 400, unit: 'kg', minOrder: 5, region: 'qashqadaryo', delivery: true, description: "Yaylovda boqilgan buqa go'shti. Sanitariya sertifikati bor.", age: 2 },
  { f: 'f3', title: "Qo'y go'shti", category: 'gosht', price: 110000, quantity: 250, unit: 'kg', minOrder: 5, region: 'qashqadaryo', delivery: true, description: "Hisori qo'y go'shti. Osh va kabob uchun.", age: 4 },
  { f: 'f3', title: 'Sigir suti', category: 'sut', price: 9000, quantity: 300, unit: 'litr', minOrder: 10, region: 'qashqadaryo', delivery: true, description: 'Har kuni ertalab sog\'ilgan yangi sut. 3.8% yog\'lilik.', age: 1 },
  { f: 'f3', title: 'Qatiq', category: 'sut', price: 12000, quantity: 150, unit: 'litr', minOrder: 5, region: 'qashqadaryo', delivery: true, description: 'Uy qatig\'i, tabiiy ivitqi bilan.', age: 2 },
  { f: 'f2', title: "Ko'k piyoz", category: 'sabzavot', price: 2000, quantity: 1000, unit: 'bog', minOrder: 20, region: 'fargona', delivery: false, description: "Yangi ko'kat, bog'lab sotiladi.", age: 0 },
];

/**
 * Fill DB with demo data. Clears existing collections first.
 * Bazani tozalab, demo ma'lumot bilan to'ldiradi.
 */
export async function seedDatabase({ quiet = false } = {}) {
  await Promise.all([User, Product, Request, Review, Notification].map((M) => M.deleteMany({})));

  const byKey = {};
  for (const { key, ...data } of users) {
    // save() so the password hook runs / parol xeshlanishi uchun
    byKey[key] = await User.create({ password: DEMO_PASSWORD, ...data });
  }

  const created = [];
  for (const { f, age, ...data } of products) {
    const doc = await Product.create({ ...data, farmer: byKey[f]._id });
    await Product.collection.updateOne({ _id: doc._id }, { $set: { createdAt: daysAgo(age), updatedAt: daysAgo(age) } });
    created.push(doc);
  }

  // A few requests & reviews so the UI isn't empty / UI bo'sh ko'rinmasligi uchun
  const tomato = created[0];
  const potato = created[3];
  const beef = created[14];
  const snap = (p) => ({ title: p.title, price: p.price, unit: p.unit, photo: p.photos[0] });

  await Request.create([
    { product: tomato._id, farmer: tomato.farmer, buyer: byKey.b1._id, productSnapshot: snap(tomato), quantity: 200, message: "Har hafta 200 kg kerak bo'ladi. Yetkazib bera olasizmi?", contactPhone: byKey.b1.phone, deliveryNeeded: true, status: 'completed', farmerReply: 'Albatta, har dushanba olib kelamiz.' },
    { product: beef._id, farmer: beef.farmer, buyer: byKey.b1._id, productSnapshot: snap(beef), quantity: 30, message: 'Restoran uchun, lahm go\'sht.', contactPhone: byKey.b1.phone, status: 'accepted', farmerReply: 'Ertaga tayyor bo\'ladi.' },
    { product: potato._id, farmer: potato.farmer, buyer: byKey.b2._id, productSnapshot: snap(potato), quantity: 500, message: "Do'kon uchun. Narxda kelishamizmi?", contactPhone: byKey.b2.phone, status: 'pending' },
  ]);

  const reviews = [
    { product: tomato, buyer: byKey.b1, rating: 5, comment: "Juda sifatli pomidor, vaqtida yetkazishdi. Bozordan 20% arzon chiqdi!" },
    { product: beef, buyer: byKey.b1, rating: 4, comment: "Go'sht yaxshi, yangi. Keyingi safar ham olamiz." },
  ];
  for (const r of reviews) {
    await Review.create({ product: r.product._id, farmer: r.product.farmer, buyer: r.buyer._id, rating: r.rating, comment: r.comment });
    await Review.recalculate(r.product._id, r.product.farmer);
  }

  await Notification.create([
    { user: potato.farmer, type: 'request_new', title: "Yangi so'rov: Kartoshka", body: "Mahalla do'koni — 500 kg", link: '/requests' },
    { user: byKey.admin._id, type: 'farmer_pending', title: 'Yangi fermer tasdiq kutmoqda', body: "Sardor Yo'ldoshev (Xiva poliz)", link: '/admin?tab=farmers' },
  ]);

  if (!quiet) console.log(`Seeded: ${users.length} users, ${created.length} products`);
}

/**
 * Seed demo data only if the database is empty (used on first start).
 * Baza bo'sh bo'lsagina demo ma'lumot yuklaydi.
 */
export async function seedIfEmpty() {
  if ((await User.estimatedDocumentCount()) > 0) return false;
  if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {
    console.warn('SEED_DEMO skipped: set ADMIN_PASSWORD so the admin account is not guessable');
    return false;
  }
  await seedDatabase({ quiet: true });
  console.log('🌱 Demo data seeded');
  return true;
}
