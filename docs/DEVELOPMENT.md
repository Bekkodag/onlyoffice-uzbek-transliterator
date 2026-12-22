# Dasturchilar uchun qo'llanma

Bu hujjat plagin kodini o'zgartirmoqchi, sinamoqchi yoki yangi versiya chiqarmoqchi bo'lganlar uchun.

## Kerakli dasturlar

- **Node.js 18+** — testlar va yig'ish skripti uchun
- **zip** — `.plugin` faylini yig'ish uchun (macOS va Linux'da odatda bor)
- **ONLYOFFICE Desktop Editors 8.2+** — jonli sinov uchun

## Papkalar tuzilmasi

```
plugin/                     ← ONLYOFFICE'ga o'rnatiladigan plaginning o'zi
├── config.json             ← plagin pasporti: GUID, versiya, nom, tugmalar, hodisalar
├── index.html              ← fon (background) plagin sahifasi
├── settings.html           ← Sozlamalar / Konvertor oynasi
├── scripts/
│   ├── translit.js         ← transliteratsiya dvigateli (ONLYOFFICE'ga bog'liq emas)
│   ├── store.js            ← sozlamalarni localStorage'da saqlash, tezkor tugmalar
│   ├── code.js             ← ONLYOFFICE bilan ishlash: yorliq, menyu, tezkor tugmalar
│   └── settings.js         ← sozlamalar oynasi mantiqi
├── styles/settings.css
├── vendor/                 ← ONLYOFFICE plagin SDK (plugins.js, plugins-ui.js, plugins.css)
├── resources/              ← ikonkalar (light/dark, 5 masshtab) va katalog rasmlari
└── CHANGELOG.md
tests/test.js               ← dvigatel testlari
tools/build.sh              ← dist/uz-transliterator.plugin yig'adi
tools/marketplace.sh        ← rasmiy katalog uchun papka tayyorlaydi (docs/MARKETPLACE.md)
tools/ai-plugin-fix/        ← ONLYOFFICE AI plagini uchun alohida tuzatish skripti
docs/                       ← hujjatlar va rasmlar
.github/workflows/          ← avtomatik test va reliz
```

## Arxitektura

### 1. Dvigatel — `scripts/translit.js`

Toza JavaScript (UMD), brauzerda ham, Node.js'da ham ishlaydi. Asosiy funksiya:

```js
UzTranslit.convert(text, target, options)
// target: "cyr" | "lat" | "new"
// options: { apostrophe: "standard" | "ascii" | "typographic",
//            normalizeApostrophes: true,
//            exclusions: ["Google", ...],
//            customDict: [{ lat: "sentr", cyr: "центр" }] }

UzTranslit.detectScript(text)        // "cyr" | "lat" | "mixed" | "none"
UzTranslit.autoTarget(text, "lat")   // avto rejimda qaysi tomonga o'girish
```

Ishlash tartibi:
1. **Tokenizatsiya** — matn so'zlar va boshqa bo'laklarga ajratiladi. `oʻ`, `gʻ` va so'z ichidagi apostroflar so'zning bir qismi hisoblanadi. URL, e-pochta va rim raqamlari alohida himoyalangan bo'lak.
2. **Himoya** — `exclusions` ro'yxatidagi so'zlar, chet so'zlar (`w`, `h`siz `c`, `ph`, `chr` bilan boshlanadigan, o'zbekchada yo'q harflar) o'zgarmaydi.
3. **Lug'at** — `customDict`, keyin ichki `LOAN_WORDS` (rus tilidan kirgan so'zlar: октябрь, акция, компьютер…). Yozuvlar so'z o'zagi bo'yicha ham ishlaydi (сентябрда → sentabrda).
4. **Qoidalar** — harfma-harf, kontekstga qarab: е (so'z boshi/unlidan keyin → ye), ц (unlidan keyin → ts), ъ, ь, сҳ → sʼh va h.k.
5. **Registr** — `TOSHKENT`, `Toshkent`, `toshkent` uchala ko'rinish ham saqlanadi (`SH` / `Sh` farqi bilan).

### 2. Saqlash — `scripts/store.js`

Sozlamalar `localStorage` (`uzTranslit.settings.v1` kaliti)da. ONLYOFFICE Desktop'da u plagin manbasi (origin) bo'yicha umumiy, shuning uchun fon plagin va sozlamalar oynasi bir xil qiymatlarni ko'radi; o'zgarish `storage` hodisasi orqali darhol qo'llanadi.

### 3. ONLYOFFICE bilan ishlash — `scripts/code.js`

Bu fon (`"type": "background"`) plagin: hujjat ochilganda ishga tushadi va ko'rinmaydi.

- **Yorliq va tugmalar:** `AddToolbarMenuItem` bilan «O'zbekcha» yorlig'i (`uzt_tab`), `attachToolbarMenuClickEvent` bilan bosishlar.
- **O'ng tugma menyusi:** `onContextMenuShow` hodisasida `AddContextMenuItem`.
- **Formatlashni saqlab almashtirish:**
  1. `GetSelectedText` (`ParaSeparator: "\n"`, `NewLineSeparator: "\u000B"`, `TabSymbol: "\t"`) — belgilangan matn;
  2. paragraflar bo'yicha o'giriladi;
  3. `ReplaceTextSmart(massiv, "\t", "\u000B")` — ONLYOFFICE belgi farqini o'zi hisoblab, faqat o'zgargan harflarni almashtiradi, shrift/rang/qalinlik joyida qoladi.
- **Belgilanmagan bo'lsa:** matn hujjatida `GetCurrentWord` + `ReplaceCurrentWord`.
- **Taqdimotda belgilanmagan bo'lsa:** taqdimot muharririda `GetCurrentWord` ishlamaydi, shuning uchun Builder API ishlatiladi (`callCommand`):
  - `Api.GetSelection().GetType()` → `"text"` (kursor matn ichida) yoki `"shapes"` (blok tashqaridan tanlangan);
  - `"text"`: kursor turgan paragraf matni (`GetTextRange().GetAllParagraphs()[0].GetRange()`) va kursor joyi (`GetStartPos()` farqi) olinadi, so'z chegarasi plagin ichida topiladi, `paragraph.GetRange(boshi, oxiri).Select()` bilan belgilanadi va odatdagi `GetSelectedText` → `ReplaceTextSmart` yo'li bilan almashtiriladi; keyin kursor so'z oxiriga qo'yiladi;
  - `"shapes"`: har bir blok uchun `Api.GetByInternalId(id).GetTextRange().Select()`, keyin yana o'sha yo'l (formatlash saqlanadi).
  - `Api.GetSelection` bo'lmagan eski versiyalarda hech narsa qilinmaydi.
- **Butun hujjat:** `callCommand` ichida `Api.GetDocument().GetRange().Select()`, keyin yuqoridagi yo'l.
- **Jadvallar (cell):** `callCommand` ichida belgilangan diapazon `ForEach` bilan aylanadi; formulalar (`=`), sonlar, `TRUE/FALSE`, `#xato`lar o'tkazib yuboriladi, qolganiga `SetValue`.
- **Tezkor tugmalar:** ONLYOFFICE'da plaginlar uchun rasmiy tezkor tugma API'si yo'q. Plagin muharrirning ota oynalariga (`window.parent`, bir xil origin) `keydown` tinglovchisini *capture* bosqichida ulaydi. ONLYOFFICE Desktop 10.0 (macOS)da tekshirilgan. Veb (Document Server)da brauzer cheklovlari sababli ishlamasligi mumkin — shunda tugmalar va menyu ishlaydi.

### 4. Sozlamalar oynasi — `settings.html`

`Asc.PluginWindow` orqali ochiladigan modal oyna. Oyna o'zi `executeMethod`/`callCommand` chaqira oladi (masalan, «Hujjatga qo'yish»).

## Sinash

```bash
npm test
```

`tests/test.js` — dvigatelning ~70 ta tekshiruvi. **Yangi qoida yoki lug'at so'zi qo'shsangiz, albatta test ham qo'shing:**

```js
eq(T.convert("Сентябрда", "lat"), "Sentabrda", "oy nomi qo'shimcha bilan");
```

Brauzer konsolida tezkor sinov: `plugin/scripts/translit.js` ni har qanday sahifaga ulang va `UzTranslit.convert("Салом", "lat")`.

### ONLYOFFICE'da jonli sinov

```bash
npm run build                 # dist/uz-transliterator.plugin
```

Keyin Plugins → Plugin Manager → Install plugin manually → `dist/uz-transliterator.plugin`.

> **Muhim:** o'rnatgandan keyin **yangi hujjat oching** — avval ochilgan oynalarda eski kod ishlayveradi.

Tez-tez o'zgartirayotganda har safar o'rnatmaslik uchun `plugin/` ichidagi fayllarni to'g'ridan-to'g'ri o'rnatilgan papkaga nusxalash mumkin (yo'llar: [INSTALL.md](INSTALL.md#2-eski-versiyalar), «Qo'lda nusxalash» bandi).

Disk raskadrovka (debug): macOS/Linux'da ONLYOFFICE'ni `--ascdesktop-support-debug-info` kaliti bilan ishga tushiring, so'ng F12 bilan dasturchi vositalari ochiladi.

## Yangi versiya chiqarish

1. `plugin/config.json` → `"version"` ni oshiring (semver: `1.0.2` — tuzatish, `1.1.0` — yangi imkoniyat).
2. `plugin/scripts/translit.js` dagi `version` va `package.json` dagi `version` ni ham bir xil qiling.
3. `plugin/CHANGELOG.md` ga yangi bo'lim yozing va uni ildizdagi `CHANGELOG.md` ga ham nusxalang.
4. `npm test && npm run build`.
5. Commit qiling va teg qo'ying:
   ```bash
   git tag v1.0.2
   git push origin main --tags
   ```
6. GitHub Actions (`release.yml`) teg va `config.json` versiyasi mosligini tekshiradi, plaginni yig'adi va **Releases** sahifasiga `uz-transliterator.plugin` faylini joylaydi. README'dagi «Yuklab olish» havolasi avtomatik eng yangi relizga ishora qiladi.

> **GUID'ni hech qachon o'zgartirmang** — aks holda ONLYOFFICE yangi versiyani boshqa plagin deb o'rnatadi.

## Kod uslubi

- Tablar bilan chekinish (`.editorconfig`).
- Tashqi kutubxona yo'q, yig'ish bosqichi (bundler) yo'q — fayllar qanday bo'lsa, shunday ishlaydi.
- Foydalanuvchiga ko'rinadigan matnlar o'zbek tilida (lotin).
- `config.json` va HTML'dagi sarlavhalarda oddiy `'` belgisini ishlatmang (`PluginWindow` sarlavhasida `&#x27;` bo'lib chiqadi) — `ʻ` yoki `‘` ishlating.
