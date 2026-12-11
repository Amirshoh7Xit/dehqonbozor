# 🌱 DehqonBozor — Fermer ↔ Xaridor marketplace

Fermerlar o'z mahsulotini (sabzavot, meva, don, go'sht, sut) **vositachisiz** to'g'ridan-to'g'ri restoran, kafe, do'kon va oilalarga sotadigan platforma.
**Fermerga — ko'proq, xaridorga — arzonroq.**

| Qatlam | Texnologiya |
|---|---|
| Frontend | React 19 (Vite 7) · TailwindCSS v4 · framer-motion · axios · react-router 7 · lucide-react · react-hot-toast |
| Backend | Node.js · Express 5 · MongoDB (Mongoose 8) · JWT · bcrypt (bcryptjs) · multer · express-validator · helmet · rate-limit |

---

## ✨ Imkoniyatlar (MVP)

- **Auth (JWT)**: telefon (+998) + parol, 3 ta rol: `farmer`, `buyer`, `admin`. Brute-force himoyasi (rate limit).
- **Fermer paneli**: e'lon qo'shish (nom, kategoriya, miqdor, narx, o'lchov birligi, min. buyurtma, hudud, tuman, hosil sanasi, 5 tagacha rasm, yetkazib berish), tahrirlash, o'chirish, holatni o'zgartirish (faol / to'xtatilgan / sotilgan), statistika.
- **Katalog**: kategoriya + hudud + narx oralig'i + yetkazib berish bo'yicha filtr, qidiruv, saralash, sahifalash. Filtrlar URL'da saqlanadi, ya'ni havolani ulashish mumkin.
- **Mahsulot sahifasi**: rasm galereyasi, to'liq ma'lumot, fermer kartasi, o'xshash mahsulotlar.
- **So'rov tizimi**: xaridor so'rov yuboradi → fermerga bildirishnoma keladi → fermer qabul qiladi yoki rad etadi → xaridorga bildirishnoma keladi. **Telefon raqamlar faqat so'rov qabul qilingandan keyin ochiladi** (maxfiylik).
- **Reyting va izohlar**: faqat fermer bilan kelishuvga erishgan xaridor baho bera oladi (soxta izohlarga qarshi). Reyting mahsulot va fermer uchun avtomatik hisoblanadi.
- **Bugungi narxlar**: faol e'lonlardan o'rtacha, eng past va eng yuqori narx hamda haftalik trend.
- **Admin panel**: umumiy statistika, fermerlarni tasdiqlash, foydalanuvchini bloklash, e'lonlarni o'chirish.
- **Dizayn**: yashil-oq premium uslub, gradientlar, soft shadow, scroll animatsiyalar, skeleton loading, micro-interactions. To'liq responsive. `prefers-reduced-motion` sozlamasi hurmat qilinadi.

---

## 📁 Struktura

```
dehqonbozor/
├── backend/
│   ├── src/
│   │   ├── config/          env.js, db.js (MongoDB / in-memory)
│   │   ├── models/          User, Product, Request, Review, Notification
│   │   ├── middleware/      auth (JWT, rollar), validate, upload (multer), error
│   │   ├── validators/      express-validator qoidalari
│   │   ├── controllers/     auth, product, request, review, farmer, notification, stats, admin
│   │   ├── routes/          /api/v1/... marshrutlar
│   │   ├── utils/           ApiError, helpers
│   │   ├── seed/            demo ma'lumotlar
│   │   ├── constants.js     kategoriya, hudud, birliklar
│   │   ├── app.js           Express ilova
│   │   └── server.js        ishga tushirish
│   ├── scripts/smoke-test.js   API'ni boshidan oxirigacha tekshiruvchi test (27 ta tekshiruv)
│   └── uploads/             yuklangan rasmlar
└── frontend/
    └── src/
        ├── services/        axios API qatlami
        ├── context/         AuthContext
        ├── hooks/           useDebounce, useUnreadCount
        ├── lib/             constants, format
        ├── components/      layout/ (Navbar, Footer...), ui/ (Modal, Skeleton, Reveal...), product/
        └── pages/           Home, Products, ProductDetail, Prices, FarmerProfile, Login, Register,
                             Requests, Notifications, Profile, dashboard/*, admin/*
```

---

## 🚀 Ishga tushirish

**Talab:** Node.js 20+ (MongoDB ixtiyoriy, pastga qarang)

```bash
# 1. Paketlarni o'rnatish
npm run setup

# 2. Sozlamalar
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Ikkalasini birga ishga tushirish
npm run dev         # API: http://localhost:5050/api/v1 · Sayt: http://localhost:5173
# (yoki alohida: npm run dev:api va npm run dev:web)
```

### MongoDB haqida
- `MONGO_URI=memory` (standart): MongoDB o'rnatmasdan, xotirada ishlaydi. Birinchi ishga tushishda ~100 MB `mongod` binary yuklanadi. Server har safar **demo ma'lumot bilan** ochiladi, restart qilinganda ma'lumot o'chadi. Demo va test uchun qulay.
- **Real baza**: `MONGO_URI=mongodb://127.0.0.1:27017/dehqonbozor` yoki MongoDB Atlas URI. Keyin demo ma'lumot yuklash uchun: `npm --prefix backend run seed` (⚠️ bazadagi eski ma'lumotlar o'chadi).

### Demo akkauntlar (seed)
| Rol | Telefon | Parol |
|---|---|---|
| 🛡️ Admin | +998 90 000 00 00 | `admin12345` |
| 🧑‍🌾 Fermer (Samarqand) | +998 90 111 11 11 | `demo12345` |
| 🧑‍🌾 Fermer (Farg'ona) | +998 90 222 22 22 | `demo12345` |
| 🧑‍🌾 Fermer (go'sht/sut) | +998 90 333 33 33 | `demo12345` |
| ⏳ Tasdiqlanmagan fermer | +998 90 444 44 44 | `demo12345` |
| 🛒 Xaridor (restoran) | +998 90 555 55 55 | `demo12345` |
| 🛒 Xaridor (do'kon) | +998 90 666 66 66 | `demo12345` |

Login sahifasida bir bosishda kirish uchun demo tugmalar bor (`VITE_SHOW_DEMO=true`). **Production'da bu sozlamani o'chiring.**

---

## 🔌 API (asosiy endpointlar) — `/api/v1`

| Metod | Yo'l | Kim | Tavsif |
|---|---|---|---|
| POST | `/auth/register` · `/auth/login` | hamma | Ro'yxatdan o'tish / kirish → `{ token, user }` |
| GET/PATCH | `/auth/me` | login | Joriy foydalanuvchi / profilni yangilash |
| GET | `/products?q&category&region&minPrice&maxPrice&delivery&sort&page` | hamma | Katalog |
| GET | `/products/:id` | hamma | Mahsulot + izohlar + o'xshashlar |
| GET | `/products/mine` | fermer | O'z e'lonlari |
| POST / PATCH / DELETE | `/products[/:id]` | fermer (tasdiqlangan) | `multipart/form-data`, `photos[]` ≤5, `keepPhotos` (JSON) |
| GET / POST | `/requests` | xaridor/fermer | So'rovlar ro'yxati / yangi so'rov |
| PATCH | `/requests/:id/status` | fermer | `accepted` / `rejected` / `completed` |
| PATCH | `/requests/:id/cancel` | xaridor | Kutilayotgan so'rovni bekor qilish |
| POST | `/reviews` · GET `/reviews/can-review/:productId` | xaridor | Baho berish |
| GET | `/notifications` · `/notifications/unread-count` | login | Bildirishnomalar |
| PATCH | `/notifications/:id/read` · `/notifications/read-all` | login | O'qilgan qilish |
| GET | `/prices/today` · `/stats` · `/farmers/:id` · `/meta` | hamma | Narxlar, statistika, fermer profili |
| GET/PATCH/DELETE | `/admin/stats` · `/admin/users` · `/admin/users/:id/approve` · `/admin/users/:id/block` · `/admin/products[/:id]` | admin | Boshqaruv |

Xatolar har doim bir xil formatda qaytadi: `{ success: false, message, details?: [{ field, message }] }`.

---

## 🧪 Test qilish

### Avtomatik (API smoke test)
```bash
npm run dev:api      # 1-terminal
npm run test:api     # 2-terminal → "All 27 checks passed"
```
Nimalar tekshiriladi: auth va validatsiya, filtr/qidiruv/saralash, rasm yuklash va uni berish, rol huquqlari (403), tasdiqlanmagan fermer, so'rov oqimi, takroriy so'rov (409), bildirishnoma, raqam yashirilishi va ochilishi, kelishuvsiz izoh (403), reyting qayta hisoblanishi, bugungi narxlar, admin moderatsiyasi, 404.

### Qo'lda tekshirish (brauzerda)
1. **Bosh sahifa**: hero animatsiyasi, statistika sanab chiqishi, kategoriyalar, scroll'da paydo bo'luvchi bo'limlar.
2. **Katalog** `/products`: kategoriya, hudud, narx va yetkazish filtrlari, qidiruv (masalan "pomid"), saralash. Telefonda "Filtr" tugmasi drawer ochadi.
3. **Xaridor** (+998 90 555 55 55): mahsulot → "So'rov yuborish" → miqdor kiritiladi → summa avtomatik hisoblanadi → yuboriladi.
4. **Fermer** (+998 90 111 11 11): qo'ng'iroqda yangi bildirishnoma → `/requests` → "Qabul qilish" → xaridor raqami ochiladi.
5. Yana **xaridor**: so'rov "Qabul qilingan" → "Baho berish" → yulduzcha va izoh → reyting yangilanadi.
6. **Fermer**: `/dashboard` → "Yangi e'lon" → rasm (drag & drop) → joylash → tahrirlash va holatni o'zgartirish.
7. **Yangi fermer** sifatida ro'yxatdan o'ting → "tekshirilmoqda" banneri chiqadi → **admin** (+998 90 000 00 00) → "Fermer tasdig'i" → tasdiqlash → fermerga bildirishnoma keladi.
8. Telefon o'lchamida tekshirish (DevTools → 375px).

---

## 🏭 Production'ga chiqarish

```bash
# backend/.env
NODE_ENV=production
MONGO_URI=mongodb+srv://...           # Atlas yoki o'z serveringiz
JWT_SECRET=<kamida 32 belgili tasodifiy qator>   # node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
CLIENT_URL=https://dehqonbozor.uz
SERVE_CLIENT=true                     # frontend'ni ham backend beradi (bitta server)

# frontend/.env
VITE_SHOW_DEMO=false

npm run setup && npm run build && npm start   # yoki pm2: pm2 start backend/src/server.js --name dehqonbozor
```
- Production rejimida server zaif `JWT_SECRET` yoki `MONGO_URI=memory` bilan **ishga tushmaydi** (himoya).
- Frontend va backend alohida domenda bo'lsa, frontend'da `VITE_API_URL=https://api.domen.uz` qo'ying va backend'da `CLIENT_URL`ni shunga moslang.
- Nginx orqasida ishlatsangiz HTTPS yoqing. `trust proxy` allaqachon sozlangan.
- `backend/uploads` papkasini doimiy diskda saqlang. Ko'p serverli muhit uchun Cloudinary yoki S3 tavsiya etiladi.

## 🔐 Xavfsizlik
helmet headerlari, CORS whitelist, rate limit (umumiy + auth), bcrypt (12 round), JWT, rol asosidagi ruxsatlar, express-validator, regex injection'dan himoya (escape), rasm turi va hajmi cheklovi, tasodifiy fayl nomlari, xato bo'lsa yuklangan fayllarni tozalash, production'da stack trace yashirilgan.

> Token `localStorage`da saqlanadi (oddiy va mobil ilovaga mos). Yuqoriroq xavfsizlik kerak bo'lsa, httpOnly cookie + refresh token'ga o'tish mumkin.

## 🗺️ Keyingi qadamlar
- Real-time bildirishnomalar (Socket.io) — hozir 30 soniyalik polling ishlatiladi
- SMS orqali telefonni tasdiqlash (OTP — Eskiz.uz / Playmobile)
- Rasmlarni Cloudinary/S3'ga ko'chirish va avtomatik siqish
- Fermer va xaridor o'rtasida chat
- Telegram bot orqali bildirishnomalar
- Narxlar tarixi grafigi
