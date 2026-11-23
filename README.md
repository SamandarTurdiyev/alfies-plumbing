# Alfie's Plumbing & Drains — sayt

Statik sayt: **Eleventy** (HTML generator) + **Decap CMS** (admin panel). Hosting: **Netlify**.

## Tuzilishi

```
src/
  _data/          ← saytdagi BARCHA matn va rasm yo'llari (admin panel shu fayllarni o'zgartiradi)
    settings.json   telefon, email, kompaniya ma'lumotlari, preview rejimi
    hero.json       yuqori qism va "Book a plumber" formasi
    promises.json   4 ta va'da
    services.json   xizmatlar
    ideas.json      before/after slayderlari
    jobs.json       "Recent jobs" va foto kartochkalar
    pricing.json    narxlar
    signs.json      ogohlantiruvchi belgilar
    steps.json      "How it works"
    faq.json        savol-javoblar
    closing.json    pastki sariq blok, footer, mobil pastki panel
  _includes/      ← shablon qismlari (ikonkalar, legal sahifalar layouti)
  assets/         ← CSS va JS
  images/         ← rasmlar (admin orqali yuklanganlari: images/uploads/)
  admin/          ← admin panel (saytda /admin/ manzilida)
  index.njk, privacy.njk, terms.njk, thanks.njk, 404.njk
```

## Kompyuterda ishga tushirish

```bash
npm install
```

```bash
npm start
```

Sayt: http://localhost:8080

Admin panelni lokal sinash uchun ikkinchi terminalda:

```bash
npm run cms
```

So'ng http://localhost:8080/admin/ oching. Bu rejimda o'zgarishlar to'g'ridan-to'g'ri `src/_data/` fayllariga yoziladi.

## Admin panel qanday ishlaydi

1. `https://SAYT-DOMENI/admin/` ga kiring va GitHub orqali login qiling.
2. Matnni o'zgartiring yoki rasm yuklang, so'ng **Publish → Publish now** tugmasini bosing.
3. O'zgarish GitHub'ga commit bo'ladi, Netlify esa saytni 1–2 daqiqada avtomatik qayta quradi.

## Sayt jonli ishga tushganda

Admin → **1. Business details & settings** bo'limida:
- haqiqiy telefon, kompaniya nomi, raqami va manzilini kiriting;
- **Preview mode** ni o'chiring. Shundan keyin pastdagi "Preview" yozuvi yo'qoladi va forma arizalarni yubora boshlaydi (Netlify → Forms).
