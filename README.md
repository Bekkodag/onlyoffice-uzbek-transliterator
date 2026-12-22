<div align="center">

<img src="plugin/resources/store/icons/icon@2x.png" width="80" alt="">

# O'zbek transliterator — ONLYOFFICE uchun plagin

**O'zbekcha matnni bitta tugma yoki tezkor tugma bilan o'giradi:<br>Kirill ⇄ Lotin ⇄ Yangi lotin alifbosi (Ö Ğ Ş Ç)**

[**⬇️ Yuklab olish**](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/releases/latest/download/uz-transliterator.plugin) ·
[O'rnatish](#-ornatish-3-daqiqa) ·
[Ishlatish](#-ishlatish) ·
[Savollar](#-kop-beriladigan-savollar) ·
[Кирилл](README.uz-Cyrl.md) ·
[English](README.en.md)

![Kirill matn bir tugma bilan lotinga o'girildi](docs/images/after-latin.png)

</div>

---

## ✨ Nimalar qila oladi

| | |
|---|---|
| 🔤 **3 yo'nalish** | Kirillga · Lotinga (amaldagi alifbo: **oʻ gʻ sh ch**) · Yangi alifboga (**ö ğ ş ç**, 2026-yilgi qonun) |
| ⌨️ **Tezkor tugmalar** | Mac: **⌃⌥K** / **⌃⌥L** / **⌃⌥Y** / **⌃⌥T** · Windows/Linux: **Ctrl+Alt+K** / **L** / **Y** / **T** |
| 🎨 **Formatlash saqlanadi** | Shrift, qalin, kursiv, rang, tagiga chizish, havolalar, jadvallar — hammasi joyida qoladi |
| 📄 **Hamma joyda** | Matn hujjatlari (DOCX), jadvallar (XLSX), taqdimotlar (PPTX) |
| 🧠 **To'g'ri imlo** | е → ye/e, ц → s/ts, ъ → ʼ, сҳ → sʼh va rus tilidan kirgan so'zlar lug'ati (октябрь, акция, компьютер…) |
| 🛡️ **Ehtiyotkor** | URL, e-pochta, rim raqamlari (XXI), Microsoft/Windows kabi chet so'zlar, jadvaldagi formula va sonlarga tegmaydi |
| ⚙️ **Sozlanadi** | Konvertor oynasi, tezkor tugmalarni o'zgartirish, apostrof turi (ʻ / ' / ‘), shaxsiy lug'at |
| 📴 **Internetsiz** | Hamma narsa kompyuteringizda ishlaydi, matn hech qayerga yuborilmaydi |

## 📥 O'rnatish (3 daqiqa)

> Kerak: **ONLYOFFICE Desktop Editors 8.2** yoki yangisi (Windows, macOS, Linux). Bepul yuklab olish: [onlyoffice.com/download-desktop](https://www.onlyoffice.com/download-desktop.aspx).

**1-qadam. Plagin faylini yuklab oling.**
👉 [**uz-transliterator.plugin**](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/releases/latest/download/uz-transliterator.plugin) — bosing, fayl "Yuklanmalar" (Downloads) papkasiga tushadi.

> ⚠️ Faylni ochishga urinmang va nomini o'zgartirmang. U ONLYOFFICE orqali o'rnatiladi.

**2-qadam. ONLYOFFICE'da istalgan hujjatni oching** (yoki yangi bo'sh hujjat yarating).

**3-qadam. Plaginlar menejerini oching:** yuqoridagi **Plugins** (Plaginlar) yorlig'i → **Plugin Manager** (Plaginlar menejeri).

**4-qadam. Pastki chap burchakdagi «Install plugin manually →»** (Plaginni qo'lda o'rnatish) tugmasini bosing va 1-qadamda yuklangan `uz-transliterator.plugin` faylini tanlang.

![Plaginlar menejeri: pastda «Install plugin manually»](docs/images/plugin-manager.png)

**5-qadam. Tayyor!** Asboblar panelida yangi **O'zbekcha** yorlig'i paydo bo'ladi.

Batafsil (rasmlar bilan, eski versiyalar va ONLYOFFICE Docs serveri uchun): [docs/INSTALL.md](docs/INSTALL.md)

## 🚀 Ishlatish

1. Matnni belgilang (butun hujjat uchun **⌘A** / **Ctrl+A**).
2. Quyidagilardan birini bosing:

| Amal | Tugma (O'zbekcha yorlig'i) | Mac | Windows / Linux |
|---|---|---|---|
| Kirillga | **Ки** Kirillga | ⌃⌥K | Ctrl+Alt+K |
| Lotinga (oʻ gʻ sh ch) | **La** Lotinga | ⌃⌥L | Ctrl+Alt+L |
| Yangi alifboga (ö ğ ş ç) | **Ş** Yangi alifbo | ⌃⌥Y | Ctrl+Alt+Y |
| Avto: yozuvni o'zi aniqlaydi | **⇄** Avto | ⌃⌥T | Ctrl+Alt+T |

> Mac'da **⌃** — Control, **⌥** — Option tugmasi.

**Foydali:**
- **Hech narsa belgilanmagan bo'lsa** — kursor turgan bitta so'z o'giriladi (matn hujjatlarida ham, taqdimotlarda ham). Yozayotganda juda qulay.
- **Taqdimotlarda** matn blokini bir marta bosib (ichiga kirmasdan, ramkasi tanlansin) tugmani bosing — blokdagi hamma matn o'giriladi. Bir nechta blokni (⇧/⌘ bilan bosib) tanlasangiz, hammasi birdaniga o'giriladi.
- **Butun hujjat:** tugma tagidagi **▾** belgisi → «Butun hujjatni …».
- **O'ng tugma menyusi:** belgilangan matn ustida sichqonchaning o'ng tugmasi → **O'zbekcha yozuv**.
- **Bekor qilish:** odatdagidek **⌘Z** / **Ctrl+Z**.

![O'ng tugma menyusi](docs/images/context-menu.png)

### Yangi alifbo (2026)

![Yangi alifbo: Ö Ğ Ş Ç](docs/images/after-new-alphabet.png)

### Sozlamalar oynasi

**O'zbekcha → Sozlamalar** tugmasi oynani ochadi:

| Konvertor | Sozlamalar |
|---|---|
| ![Konvertor](docs/images/settings-converter.png) | ![Tezkor tugmalar va apostrof](docs/images/settings-hotkeys.png) |

- **Konvertor** — matnni yozing yoki joylang, natijani nusxalang yoki hujjatga qo'ying.
- **Sozlamalar** — tezkor tugmalarni o'zgartirish (maydonni bosing va yangi kombinatsiyani bosing), apostrof turi, avto rejim.
- **Lug'at** — o'zgartirilmasin degan so'zlar (brendlar, qisqartmalar) va o'zingizning `lotin = kirill` juftliklaringiz.

## 📖 Qoidalar

| Kirill | Lotin (amaldagi) | Yangi alifbo | Izoh |
|---|---|---|---|
| Ў ў | Oʻ oʻ | Ö ö | |
| Ғ ғ | Gʻ gʻ | Ğ ğ | |
| Ш ш | Sh sh | Ş ş | |
| Ч ч | Ch ch | Ç ç | |
| Е е | Ye ye / E e | Ye ye / E e | so'z boshida va unlidan keyin — **ye** (Ер → Yer, поезд → poyezd) |
| Ц ц | S s / Ts ts | S s / Ts ts | unlidan keyin — **ts** (цирк → sirk, милиция → militsiya) |
| Ъ ъ | ʼ | ʼ | tutuq belgisi (маъно → maʼno); е/ё/ю/я oldidan tushadi (объект → obyekt) |
| Ь ь | — | — | tushib qoladi (компьютер → kompyuter) |
| Ё Ю Я | Yo Yu Ya | Yo Yu Ya | |
| Ҳ Х Қ Ж Й | H X Q J Y | H X Q J Y | |

To'liq qoidalar va misollar: [docs/RULES.md](docs/RULES.md)

## ❓ Ko'p beriladigan savollar

<details>
<summary><b>Tezkor tugma ishlamayapti</b></summary>

- Avval matn belgilanganini tekshiring.
- Boshqa dastur shu kombinatsiyani band qilgan bo'lishi mumkin (masalan, klaviatura almashtirgich). **O'zbekcha → Sozlamalar** oynasida boshqa kombinatsiya tanlang.
- ONLYOFFICE Docs (veb/server) versiyasida tezkor tugmalar brauzer xavfsizlik qoidalari sababli ishlamasligi mumkin — tugmalar va o'ng tugma menyusi doim ishlaydi.
</details>

<details>
<summary><b>«O'zbekcha» yorlig'i ko'rinmayapti</b></summary>

Hujjatni yopib, qayta oching. Plugins → Plugin Manager → **Installed** ro'yxatida «O'zbek transliterator» borligini tekshiring.
</details>

<details>
<summary><b>Biror so'z noto'g'ri o'girildi</b></summary>

1. Darhol tuzatish: **Sozlamalar → Lug'at** bo'limiga `lotin = kirill` ko'rinishida qo'shing (masalan `sentr = центр`).
2. Hammaga foydali bo'lishi uchun: [shu yerda xabar bering](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/issues/new?template=word_rule.md) — keyingi versiyada umumiy lug'atga qo'shamiz.
</details>

<details>
<summary><b>Inglizcha so'zlar ham o'girilib ketdi</b></summary>

`c` yoki `w` harfi bor so'zlar (Microsoft, Windows…) avtomatik himoyalangan. Qolganlarini (masalan, Google) **Sozlamalar → Lug'at → O'zgartirilmaydigan so'zlar** ro'yxatiga qo'shing.
</details>

<details>
<summary><b>Yangi versiyaga qanday yangilayman?</b></summary>

Yangi `.plugin` faylini yuklab, xuddi shu usulda qayta o'rnating — eski versiya almashtiriladi, sozlamalaringiz saqlanib qoladi.
</details>

<details>
<summary><b>Qanday o'chiraman?</b></summary>

Plugins → Plugin Manager → Installed → «O'zbek transliterator» → **Remove**.
</details>

<details>
<summary><b>Matnim internetga yuboriladimi?</b></summary>

Yo'q. Plagin to'liq kompyuteringizda ishlaydi, hech qanday tarmoq so'rovi yubormaydi.
</details>

## 🛠 Dasturchilar uchun

```bash
git clone https://github.com/Bekkodag/onlyoffice-uzbek-transliterator.git
cd onlyoffice-uzbek-transliterator
npm test          # transliteratsiya testlari (Node.js 18+)
npm run build     # dist/uz-transliterator.plugin
```

Tuzilma, arxitektura va hissa qo'shish: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) · [CONTRIBUTING.md](CONTRIBUTING.md)
Rasmiy ONLYOFFICE plaginlar katalogiga chiqarish rejasi: [docs/MARKETPLACE.md](docs/MARKETPLACE.md)

## 🧩 Qo'shimcha: AI Chat uchun tuzatish

ONLYOFFICE'ning o'z AI plagini lokal model bilan suhbatlashsa-yu, hujjat yoki taqdimotga yoza olmasa, [`extras/ai-chat-fix`](extras/ai-chat-fix/README.md) papkasidagi skript yordam berishi mumkin. U transliteratordan mustaqil, plagin bilan birga o'rnatilmaydi.

## 📜 Litsenziya

[GNU AGPL v3](LICENSE). `plugin/vendor/` papkasidagi ONLYOFFICE plagin SDK fayllari © Ascensio System SIA, AGPL v3.
ONLYOFFICE — Ascensio System SIA'ning savdo belgisi; bu loyiha ular bilan rasman bog'liq emas.
