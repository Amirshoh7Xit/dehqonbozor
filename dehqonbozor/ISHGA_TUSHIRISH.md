# 🚀 DehqonBozor — ishga tushirish yo'riqnomasi (Windows)

## 1. Nimalarni o'rnatish kerak

| Dastur | Majburiymi? | Qayerdan |
|---|---|---|
| **Node.js 20 yoki yangiroq (LTS)** | ✅ Ha | https://nodejs.org → "LTS" tugmasi → o'rnatishda hamma joyda "Next" |
| **VS Code** (kod muharriri) | Tavsiya | https://code.visualstudio.com |
| **MongoDB** | ❌ Yo'q | Kerak emas: loyiha xotirada ishlaydigan MongoDB bilan keladi |

O'rnatgandan keyin **yangi** PowerShell oynasini oching va tekshiring:

```powershell
node -v
npm -v
```

`v20...` yoki undan katta raqam chiqsa, hammasi joyida.

> ⚠️ Birinchi ishga tushirishda internet kerak: npm paketlari (~150 MB) va MongoDB fayli (~100 MB) yuklanadi. Keyingi safarlarda tezroq ishlaydi.

## 2. Loyihani ochish

1. `dehqonbozor.zip` faylini o'ng tugma bilan bosing → **Extract All / Barchasini chiqarish**.
2. Chiqqan `dehqonbozor` papkasini VS Code'da oching (`File → Open Folder`).
3. VS Code ichida terminal oching: `Terminal → New Terminal`.

## 3. Paketlarni o'rnatish (faqat 1 marta)

Terminalda `dehqonbozor` papkasi ichida turganingizga ishonch hosil qiling va bajaring:

```powershell
npm run setup
```

```powershell
Copy-Item backend\.env.example backend\.env
```

```powershell
Copy-Item frontend\.env.example frontend\.env
```

## 4. Ishga tushirish (har safar)

Bitta buyruq — server va sayt birga ishga tushadi:

```powershell
npm run dev
```

`[api] 🚀 DehqonBozor API: http://localhost:5050/api/v1` yozuvi chiqishini kuting (birinchi safar 1–2 daqiqa).

Keyin brauzerda oching: **http://localhost:5173**

> Xohlasangiz alohida ham ishga tushirsa bo'ladi: 1-terminalda `npm run dev:api`, 2-terminalda `npm run dev:web`.

## 5. Oxirida: tekshirib ko'rish

Login sahifasida **"Demo akkauntlar"** tugmalari bor, bir bosishda kirasiz:

| Rol | Telefon | Parol |
|---|---|---|
| 🛡️ Admin | 90 000 00 00 | `admin12345` |
| 🧑‍🌾 Fermer | 90 111 11 11 | `demo12345` |
| 🛒 Xaridor | 90 555 55 55 | `demo12345` |

Sinab ko'rish tartibi:
1. **Xaridor** bo'lib kiring → biror mahsulotni oching → "So'rov yuborish".
2. Chiqib, **Fermer** bo'lib kiring → qo'ng'iroqchada bildirishnoma → "So'rovlar" → "Qabul qilish".
3. Yana **Xaridor** → "So'rovlar" → "Baho berish".
4. **Fermer** → "Yangi e'lon" → rasm bilan mahsulot qo'shing.
5. **Admin** → "Fermer tasdig'i" → yangi fermerni tasdiqlang.

Avtomatik API test (server ishlab turganda, 3-terminalda):

```powershell
npm run test:api
```

`🎉 All 27 checks passed` chiqishi kerak.

## 6. To'xtatish
Terminalda `Ctrl + C` bosing.

> ℹ️ Hozir ma'lumotlar xotirada saqlanadi: server qayta ishga tushganda hammasi demo holatga qaytadi. Doimiy saqlash uchun MongoDB Atlas'dan (bepul) ulanish manzilini oling va `backend\.env` faylidagi `MONGO_URI=memory` qatorini shu manzilga almashtiring. Keyin bir marta `npm --prefix backend run seed` buyrug'ini bajaring.

## Muammolar bo'lsa

| Xato | Yechim |
|---|---|
| `node` topilmadi | Node.js o'rnatilgandan keyin terminalni yopib, qayta oching |
| `running scripts is disabled` | PowerShell'da bir marta bajaring: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `EADDRINUSE :5050` | Port band: `backend\.env` faylida `PORT=5060` qiling va `frontend\vite.config.js` faylida ham `5050` ni `5060` ga o'zgartiring |
| Sayt ochiladi, lekin mahsulotlar yo'q | 1-terminalda backend ishlab turganini tekshiring |
| MongoDB yuklanmayapti | Internetni tekshiring; antivirus/firewall `mongod.exe` faylini bloklamasligi kerak |

Batafsil texnik ma'lumot (API, deploy, xavfsizlik) `README.md` faylida.
