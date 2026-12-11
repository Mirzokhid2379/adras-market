# Adras Market

AQSh uchun onlayn do'kon: React (Vite + TypeScript) frontend, Node.js (Express + SQLite) backend.
Uch tilda ishlaydi (O'zbekcha, English, Русский), narxlar **AQSh dollarida (USD)**.
Mijoz ro'yxatdan o'tadi, mahsulotni savatga soladi, AQSh manzili (ko'cha, shahar, shtat, ZIP), telefon va lokatsiyani kiritadi. Buyurtma bazaga yoziladi va Telegram botga xabar bo'lib tushadi. Onlayn to'lov yo'q.

## Tillar

Sahifa tepasidagi **UZ | EN | RU** tugmalari tilni almashtiradi, tanlov brauzerda saqlanadi. Birinchi kirishda til brauzer tiliga qarab tanlanadi (rus va o'zbek bo'lmasa, inglizcha).

- Interfeys matnlari: `client/src/i18n/en.ts`, `uz.ts`, `ru.ts`. Yangi matn qo'shsangiz, `en.ts` ga qo'shing, boshqa ikki faylda ham xuddi shu kalit bo'lishi shart (aks holda `npm run build` xato beradi).
- Mahsulot nomlari uch tilda `server/src/seed.js` da turadi.
- Telegram xabari tili: `NOTIFY_LANG` (uz, en yoki ru).

## Sahifalar

| Manzil | Nima | Kirish kerakmi |
|---|---|---|
| `/` | Bosh sahifa | yo'q |
| `/shop` | Katalog: qidiruv, kategoriya, saralash | yo'q |
| `/cart` | Savat | yo'q |
| `/info` | Yetkazish shartlari | yo'q |
| `/login`, `/register` | Kirish, ro'yxatdan o'tish (login + parol) | yo'q |
| `/checkout` | Buyurtma: ism, telefon, manzil, lokatsiya | ha |
| `/orders`, `/orders/:id` | Buyurtmalar tarixi va chek | ha |

## Narxlar va yetkazish (AQSh)

Barcha summalar bazada **sentda** saqlanadi (`4999` = $49.99). Qoidalar `server/src/pricing.js` da:

- $75.00 dan yuqori buyurtmada yetkazish bepul.
- Undan kam bo'lsa: shimoli-sharqiy shtatlar (NY, NJ, CT, PA, MA, RI, VT, NH, ME, DE, MD, DC) $4.99, Alyaska va Gavayi $14.99, qolgan shtatlar $7.99.
- Mahsulotlar summasiga 2% xizmat haqi qo'shiladi.
- **Soliq (sales tax) hisoblanmaydi.** Haqiqiy savdoda shtat va shahar bo'yicha soliq qo'shish kerak bo'ladi.

Telefon AQSh formatida (10 xonali, `(212) 555-0123`), ZIP kod 5 xonali yoki ZIP+4.

## Lokal ishga tushirish

Node.js 22.13 yoki yangisi kerak (24 ham ishlaydi). Bazaga Node ichidagi SQLite ishlatiladi, shuning uchun Visual Studio yoki C++ kerak emas.

```bash
npm install            # root (concurrently)
npm run install:all    # server va client paketlari
cp server/.env.example server/.env   # Windows: copy server\.env.example server\.env
npm run dev
```

`server/.env` ichida `JWT_SECRET=` ga uzun tasodifiy qator yozing:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

- Frontend: http://localhost:5173 (API so'rovlari avtomatik 3000-portdagi backendga boradi)
- Backend: http://localhost:3000, tekshirish: http://localhost:3000/api/health

Baza fayli `server/data/adras-usd.db`. Eski versiyadagi `adras.db` (so'mli) endi ishlatilmaydi, uni o'chirib tashlashingiz mumkin.

## Telegram botni ulash

1. Telegramda `@BotFather` ga `/newbot` yozing, bot yarating va **token** oling.
2. Yangi botga o'zingiz (yoki buyurtmalar keladigan guruh) `/start` yozing. Guruh bo'lsa, botni guruhga qo'shing.
3. **Chat ID** ni toping: botga biror xabar yozib, brauzerda `https://api.telegram.org/bot<TOKEN>/getUpdates` ni oching, javobdagi `"chat":{"id": ...}` raqami kerak. Guruh ID si manfiy bo'ladi.
4. `server/.env` ga yozing:
   ```
   TELEGRAM_BOT_TOKEN=123456:ABC...
   TELEGRAM_CHAT_ID=123456789
   NOTIFY_LANG=uz
   ```
   Bir nechta chatga yuborish uchun vergul bilan yozing: `111,222`.

Yangi buyurtma kelganda bot mijoz ma'lumoti, manzil, mahsulotlar, jami summa (USD) va xaritadagi pin (agar mijoz joylashuvini aniqlagan bo'lsa) yuboradi. Telegram xato bersa ham buyurtma saqlanadi, xato server logiga yoziladi. `/api/health` javobidagi `telegram: true` bot sozlanganini ko'rsatadi.

## Bepul serverga joylash (Render, test uchun)

1. Loyihani GitHub'ga yuklang.
2. render.com da **New > Blueprint** ni tanlab, repo'ni ulang. `render.yaml` hamma narsani o'zi sozlaydi (bitta servis: backend frontendni ham beradi).
3. Render so'raganda `TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` ni kiriting. `JWT_SECRET` o'zi yaratiladi.
4. Deploy tugagach, servis manzilidan sayt ochiladi.

Bepul tarifda ikki narsani bilib qo'ying:

- **Ma'lumotlar vaqtincha.** Disk doimiy emas: server qayta ishga tushsa yoki uyqudan uyg'onsa, SQLite bazasi (foydalanuvchilar, buyurtmalar tarixi) tozalanadi. Mahsulotlar har safar qayta yoziladi. Buyurtmalar esa Telegramda qoladi. Haqiqiy ishga tushirishda doimiy baza kerak (Postgres, Turso va shunga o'xshash). Baza bilan ishlash faqat `server/src/db.js`, `auth.js` va `orders.js` da.
- **Uyqu.** Bir muddat so'rov kelmasa, server uxlaydi va birinchi so'rov 30-60 soniya olishi mumkin. Frontend shunda "server uyg'onmoqda" yozuvini ko'rsatadi.

## Netlify'ga joylash (netlify.app)

Netlify faqat frontend'ni (statik fayllar) joylaydi. Backend baribir Render'da turadi, Netlify esa `/api` so'rovlarini unga yo'naltiradi (`client/public/_redirects`). Shunda brauzer uchun hammasi bitta domen bo'ladi va login cookie ishlaydi.

1. Avval yuqoridagi **Render** qadamlarini bajaring va servis manzilini oling (masalan `https://adras-market.onrender.com`).
2. `client/public/_redirects` faylidagi birinchi qatorda `https://adras-market.onrender.com` o'rniga o'zingizning Render manzilingizni yozing.
3. Netlify'da **Add new site > Import an existing project** ni tanlab, GitHub repo'ni ulang. Sozlamalarni `netlify.toml` o'zi oladi. Keyin **Site configuration > Change site name** orqali `nomingiz.netlify.app` ni tanlang.
4. Render servisida `TRUST_PROXY=2` bo'lishi kerak (`render.yaml` buni o'zi qo'yadi). Aks holda login urinishlari cheklovi hamma foydalanuvchiga umumiy bo'lib qoladi.

Git'siz usul: `npm run build --prefix client`, so'ng `client\dist` papkasini app.netlify.com/drop sahifasiga sudrab tashlang. Render manzili 2-qadamda yozilgan bo'lishi kerak.

Render uxlab qolgan bo'lsa, Netlify birinchi so'rovga 504 qaytarishi mumkin. Frontend shunda o'zi har 3 soniyada qayta urinadi va "server uyg'onmoqda" yozuvini ko'rsatadi.

## Mahsulotlarni o'zgartirish

`server/src/seed.js` dagi ro'yxatni tahrirlang:

- `price` sentda (`4999` = $49.99).
- `name` uch tilda: `{ uz, en, ru }`.
- `cat` kategoriya kaliti (`tech`, `clothing`, `home`, `food`). Yangi kategoriya qo'shsangiz, uning nomini `cat.<kalit>` ko'rinishida uch til faylida ham yozing.
- `tag`: `popular`, `new` yoki bo'sh.

Ro'yxat faqat baza **bo'sh** bo'lganda yoziladi, shuning uchun lokalda o'zgartirgach `server/data/adras-usd.db` ni o'chirib, serverni qayta ishga tushiring.

Haqiqiy rasm uchun mahsulotga `img: "https://..."` qo'shing, emoji o'rniga rasm chiqadi (rasm yuklanmasa, emoji qoladi).

## Xavfsizlik haqida

- Parollar `bcrypt` bilan xeshlanadi, sessiya `httpOnly` cookie ichidagi JWT (7 kun). Productionda cookie `Secure`.
- Mijoz yuborgan narx hisobga olinmaydi: server mahsulot narxini bazadan olib, jami summani qayta hisoblaydi.
- Login va ro'yxatdan o'tishda urinishlar soni cheklangan. Buyurtmani faqat egasi ko'ra oladi.
- Admin panel yo'q: buyurtmalarni Telegramdan kuzatasiz.

## API

Xatolar `{ "error": "<kod>" }` ko'rinishida keladi (masalan `bad_credentials`), matnini frontend tanlangan tilda ko'rsatadi.

```
GET  /api/health
GET  /api/config          valyuta, bepul yetkazish chegarasi, shtatlar va narxlari, vaqt oraliqlari
GET  /api/products        nomlar {uz, en, ru}, narx sentda
POST /api/auth/register   { login, name, password }
POST /api/auth/login      { login, password }
POST /api/auth/logout
GET  /api/auth/me
POST /api/orders          (kirgan foydalanuvchi) street, apt, city, state, zip, phone, locationText, slot, ...
GET  /api/orders          (kirgan foydalanuvchi)
GET  /api/orders/:id      (kirgan foydalanuvchi, faqat o'zining)
```
