# Rasmiy ONLYOFFICE plaginlar katalogiga chiqarish

ONLYOFFICE'ning ichidagi **Plugin Manager** (Plaginlar menejeri) — bu rasmiy katalog (marketplace). U yerga plagin qo'shilsa, foydalanuvchilar uni fayl yuklamasdan, bitta **Install** tugmasi bilan o'rnatadi va yangilanishlarni avtomatik oladi.

Katalog GitHub'dagi ochiq repozitoriyda turadi: **[ONLYOFFICE/onlyoffice.github.io](https://github.com/ONLYOFFICE/onlyoffice.github.io)**. Plagin qo'shish — shu repoga **Pull Request (PR)** yuborish demakdir. To'lov yoki shartnoma kerak emas.

Manbalar:
- [Submit to marketplace](https://api.onlyoffice.com/docs/plugins/development-workflow/publishing/submit-to-marketplace/) — rasmiy qo'llanma
- [How to build and add your own plugin](https://github.com/ONLYOFFICE/onlyoffice.github.io/tree/master/store#how-to-build-and-add-your-own-plugin) — katalog repozitoriysidagi yo'riqnoma
- [Versioning and updates](https://api.onlyoffice.com/docs/plugins/development-workflow/publishing/versioning-and-updates/)
- [Icons and branding](https://api.onlyoffice.com/docs/plugins/configuration/icons-and-branding/)
- [ONLYOFFICE blogi: katalogga plagin chiqarish](https://www.onlyoffice.com/blog/2022/10/how-to-publish-your-own-plugin-in-onlyoffice-marketplace)

---

## Talablar va bizning holat

| Talab | Holat |
|---|---|
| `config.json`, `index.html`, kod fayli, `CHANGELOG.md` | ✅ bor |
| `version` — `x.x.x` ko'rinishida | ✅ `1.1.0` |
| `offered` — muallif nomi | ✅ `Bekzod (Bekkodag)` |
| `store.background` — kartochka foni (light/dark) | ✅ yashil-moviy gradient |
| `store.icons` — `icon.png`, `@1.25x`…`@2x`, `icon.svg` | ✅ `resources/store/icons/` |
| `store.screenshots` — `resources/store/screenshots/screen_N.png` | ✅ 4 ta, 1280×720 |
| `store.categories` | ✅ `work`, `specAbilities` |
| Lokalizatsiya (`nameLocale`, `descriptionLocale`) | ✅ en, ru, uz |
| SDK fayllari `https://onlyoffice.github.io/sdkjs-plugins/v1/` dan ulanadi | ⚙️ `tools/marketplace.sh` avtomatik almashtiradi |
| Yorug' va qorong'i mavzuda chiroyli ko'rinish | ✅ ikonkalar ikkala mavzu uchun |
| API kaliti ishlatsa — aloqa ma'lumoti | ➖ kerak emas (plagin internetsiz) |
| Veb versiyada (Document Server) sinov | ⏳ qilinishi kerak (pastga qarang) |
| Taqdimotlar (PPTX)da jonli sinov | ✅ 2026-12-21, Desktop 10.0 (tezkor tugmalar, yorliq, o'ng tugma menyusi, formatlash; v1.1.0: kursordagi so'z, blokni va bir nechta blokni tashqaridan tanlab o'girish) |

> **E'tibor:** katalogga chiqqan plagin **veb** versiyada ham ishlaydi. U yerda tezkor tugmalar brauzer cheklovi sababli ishlamasligi mumkin — tugmalar va o'ng tugma menyusi ishlaydi. PR tavsifida buni ochiq yozish kerak.

---

## Qadamma-qadam reja

### 1. Katalog repozitoriysini fork qilish

[github.com/ONLYOFFICE/onlyoffice.github.io](https://github.com/ONLYOFFICE/onlyoffice.github.io) → yuqori o'ng burchakdagi **Fork** tugmasi.

```bash
git clone https://github.com/<sizning-login>/onlyoffice.github.io.git
cd onlyoffice.github.io
git checkout -b add-uztransliterator
```

### 2. Plagin papkasini tayyorlash

Shu (transliterator) repozitoriyda:

```bash
npm test
bash tools/marketplace.sh      # → dist/marketplace/uztransliterator/
```

Skript `vendor/` papkasini olib tashlaydi va HTML'dagi SDK yo'llarini rasmiy manzilga almashtiradi:

```html
<script src="https://onlyoffice.github.io/sdkjs-plugins/v1/plugins.js"></script>
<script src="https://onlyoffice.github.io/sdkjs-plugins/v1/plugins-ui.js"></script>
<link rel="stylesheet" href="https://onlyoffice.github.io/sdkjs-plugins/v1/plugins.css">
```

Natijani fork ichiga nusxalang:

```bash
cp -R dist/marketplace/uztransliterator ../onlyoffice.github.io/sdkjs-plugins/content/
```

Papka nomi: **`uztransliterator`** (katalogda bunday nom hali yo'q, kichik harflar, bo'shliqsiz — boshqa plaginlar uslubida).

### 3. Katalog ro'yxatiga qo'shish

`store/config.json` faylining oxiriga (oxirgi elementdan keyin vergul bilan) qo'shing:

```json
	{ "name": "uztransliterator", "discussion": "" }
```

`discussion` maydonini bo'sh qoldiring — ONLYOFFICE jamoasi o'zi to'ldiradi.

### 4. Desktop'da sinash

`dist/marketplace/uztransliterator` ichidagi fayllarni zip qilib, `.plugin` kengaytmasini bering va Plugin Manager → Install plugin manually orqali o'rnating. Matn, jadval va taqdimotda hamma tugmalarni tekshiring, **qorong'i mavzu**da ham.

### 5. Vebda sinash (tavsiya etiladi)

1. Fork'da **GitHub Pages**ni yoqing (Settings → Pages → Branch: `add-uztransliterator`).
2. `store/plugin-dev/extension/inject.js` faylida plagin manzilini ko'rsating (`https://<login>.github.io/onlyoffice.github.io/sdkjs-plugins/content/uztransliterator/config.json`).
3. Chrome → `chrome://extensions` → Developer mode → **Load unpacked** → `store/plugin-dev/extension` papkasi.
4. ONLYOFFICE Docs (masalan, Docker orqali o'rnatilgan o'z serveringiz)da hujjat ochib, Plugin Manager'da plaginni toping va sinang.

### 6. Pull Request yuborish

```bash
git add sdkjs-plugins/content/uztransliterator store/config.json
git commit -m "Add Uzbek Transliterator plugin (Latin/Cyrillic/new Latin alphabet)"
git push origin add-uztransliterator
```

GitHub'da **Compare & pull request** → `ONLYOFFICE/onlyoffice.github.io` ning `master` (yoki ular ko'rsatgan `develop`) tarmog'iga.

PR tavsifi uchun namuna (ingliz tilida):

```
Adds "Uzbek Transliterator" – converts Uzbek text between Cyrillic, the current
Latin alphabet (oʻ gʻ sh ch) and the new Latin alphabet adopted in 2026 (ö ğ ş ç).

- Editors: Document, Spreadsheet, Presentation
- Background plugin: own toolbar tab, context-menu submenu, settings/converter window
- Formatting is preserved (GetSelectedText + ReplaceTextSmart)
- Spreadsheets: formulas, numbers and errors are skipped
- Works fully offline, no API keys, no network requests
- Optional hotkeys (Ctrl+Alt+K/L/Y/T) – tested in Desktop Editors 10.0;
  in the web version they may be unavailable, toolbar and context menu work
- Source, tests and docs: https://github.com/Bekkodag/onlyoffice-uzbek-transliterator
- License: AGPL-3.0
```

Muqobil yo'l: Plugin Manager pastidagi **«Submit your own plugin»** tugmasi ham shu GitHub sahifasiga olib boradi.

### 7. Ko'rib chiqish

ONLYOFFICE jamoasi PR'ni tekshiradi, kerak bo'lsa izoh qoldiradi. Tasdiqlansa, plagin Plugin Manager'da hammaga ko'rinadi. Odatda bu bir necha kundan bir necha haftagacha davom etadi.

---

## Keyingi yangilanishlar

1. Bu repoda versiyani oshiring va reliz chiqaring ([DEVELOPMENT.md](DEVELOPMENT.md#yangi-versiya-chiqarish)).
2. `bash tools/marketplace.sh` → papkani fork'dagi `sdkjs-plugins/content/uztransliterator/` ustiga yozing.
3. Yangi PR yuboring. Katalog `version` va `CHANGELOG.md` asosida foydalanuvchilarga yangilanishni taklif qiladi.

**GUID** (`asc.{5863D828-2D5A-43A8-930B-AA70FEDE5668}`) hech qachon o'zgarmasligi kerak.
