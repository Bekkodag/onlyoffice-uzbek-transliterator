# O'rnatish bo'yicha batafsil qo'llanma

[← Bosh sahifa](../README.md)

- [1. ONLYOFFICE Desktop Editors (Windows, macOS, Linux)](#1-onlyoffice-desktop-editors)
- [2. Eski versiyalar (7.x – 8.1)](#2-eski-versiyalar)
- [3. ONLYOFFICE Docs (server, brauzerda)](#3-onlyoffice-docs-server)
- [4. Yangilash va o'chirish](#4-yangilash-va-ochirish)
- [5. Muammolar](#5-muammolar)

---

## 1. ONLYOFFICE Desktop Editors

**Kerak:** ONLYOFFICE Desktop Editors **8.2 yoki yangisi** (10.0 da sinovdan o'tgan).
Versiyani bilish: ONLYOFFICE oynasida chap tomondagi **About** (Haqida) bo'limi.
Yuklab olish (bepul): <https://www.onlyoffice.com/download-desktop.aspx>

### 1.1. Plagin faylini yuklab oling

[**uz-transliterator.plugin**](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/releases/latest/download/uz-transliterator.plugin) havolasini bosing.
Fayl odatda **Yuklanmalar** (Downloads) papkasiga tushadi.

> 💡 `.plugin` — bu aslida zip arxiv. Uni ochish yoki nomini o'zgartirish **shart emas**.
> Agar brauzer faylni `.zip` qilib saqlasa, nomini qaytadan `uz-transliterator.plugin` qiling.

### 1.2. ONLYOFFICE'da hujjat oching

Istalgan hujjatni oching yoki **Document** (Hujjat) tugmasi bilan yangi bo'sh hujjat yarating.
(Plaginlar menejeri faqat hujjat ochiq bo'lganda ko'rinadi.)

### 1.3. Plaginni o'rnating

1. Yuqoridagi menyudan **Plugins** (Plaginlar) yorlig'ini bosing.
2. **Plugin Manager** (Plaginlar menejeri) tugmasini bosing.
3. Ochilgan oynaning **pastki chap burchagida** **Install plugin manually →** yozuvini bosing.
4. Fayl tanlash oynasida `uz-transliterator.plugin` faylini topib, **Open** (Ochish) ni bosing.

![Plaginlar menejeri](images/plugin-manager.png)

5. Ro'yxatda **O'zbek transliterator** paydo bo'ladi, asboblar panelida esa **O'zbekcha** yorlig'i.

![O'zbekcha yorlig'i](images/before-cyrillic.png)

> macOS'da fayl tanlash oynasida yo'lni tez yozish uchun **⌘⇧G** ni bosing.

---

## 2. Eski versiyalar

**7.x – 8.1** versiyalarida «Install plugin manually» tugmasi bo'lmasligi mumkin. U holda:

- **Plugins** → **Settings** (⚙ Sozlamalar) → **Add plugin** (Plagin qo'shish) → `uz-transliterator.plugin` faylini tanlang.

Plagin **8.2** dan eski versiyalarda ishlashi kafolatlanmaydi (asboblar paneli API'si 8.1 da qo'shilgan). Iloji bo'lsa ONLYOFFICE'ni yangilang.

**Qo'lda nusxalash** (oxirgi chora). `.plugin` faylini zip sifatida oching va ichidagi fayllarni yangi papkaga joylang:

| Tizim | Papka |
|---|---|
| Windows | `%APPDATA%\ONLYOFFICE\DesktopEditors\data\sdkjs-plugins\{5863D828-2D5A-43A8-930B-AA70FEDE5668}\` |
| macOS | `~/Library/Application Support/asc.onlyoffice.ONLYOFFICE/data/sdkjs-plugins/{5863D828-2D5A-43A8-930B-AA70FEDE5668}/` |
| Linux | `~/.local/share/onlyoffice/desktopeditors/sdkjs-plugins/{5863D828-2D5A-43A8-930B-AA70FEDE5668}/` |

Keyin ONLYOFFICE'ni qayta ishga tushiring.

---

## 3. ONLYOFFICE Docs (server)

ONLYOFFICE Docs (Document Server, Workspace, DocSpace) administratori uchun:

1. Reliz sahifasidan `.plugin` faylini yuklab, zip sifatida oching.
2. Ichidagi fayllarni serverdagi plaginlar papkasiga joylang, masalan:
   `/var/www/onlyoffice/documentserver/sdkjs-plugins/uz-transliterator/`
   (Docker: konteyner ichidagi shu yo'l yoki volume orqali).
3. Document Server'ni qayta ishga tushiring:
   ```bash
   sudo supervisorctl restart all          # Linux paket
   docker restart <konteyner-nomi>          # Docker
   ```

Rasmiy qo'llanma: <https://api.onlyoffice.com/docs/plugins/development-workflow/installing-and-testing/>

> ⚠️ Brauzer versiyasida **tezkor tugmalar** brauzer xavfsizlik qoidalari tufayli ishlamasligi mumkin.
> **O'zbekcha** yorlig'idagi tugmalar va o'ng tugma menyusi ishlaydi.

---

## 4. Yangilash va o'chirish

**Yangilash:** yangi `.plugin` faylini yuklab, [1.3](#13-plaginni-ornating) dagidek qayta o'rnating. Sozlamalaringiz (tezkor tugmalar, lug'at) saqlanadi.

**O'chirish:** Plugins → Plugin Manager → **Installed** → «O'zbek transliterator» → **Remove**.

---

## 5. Muammolar

| Belgi | Yechim |
|---|---|
| «O'zbekcha» yorlig'i chiqmadi | Hujjatni yopib qayta oching; ONLYOFFICE'ni qayta ishga tushiring |
| «Install plugin manually» yo'q | [2-bo'lim](#2-eski-versiyalar) |
| Tezkor tugma hech narsa qilmayapti | Matn belgilanganini tekshiring; **Sozlamalar** oynasida boshqa kombinatsiya tanlang |
| Mac'da ⌥ bilan g'alati belgi yozildi | Tezkor tugmani **Sozlamalar** oynasida qayta yozing (masalan ⌃⇧K) |
| Jadvaldagi katak o'zgarmadi | Formulali (`=`), sonli va mantiqiy (TRUE/FALSE) kataklar ataylab o'zgartirilmaydi |
| Taqdimotda ishlamadi | Matn blokini tanlang yoki kursorni so'z ichiga qo'ying. ONLYOFFICE eski bo'lsa — matnni blok **ichida** belgilang |

Hal bo'lmasa: [Issue oching](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/issues/new?template=bug_report.md) — ONLYOFFICE versiyasi va tizimingizni yozing.
