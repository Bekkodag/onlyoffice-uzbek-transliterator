<div align="center">

<img src="plugin/resources/store/icons/icon@2x.png" width="80" alt="">

# Ўзбек транслитератор — ONLYOFFICE учун плагин

**Ўзбекча матнни битта тугма ёки тезкор тугма билан ўгиради:<br>Кирилл ⇄ Лотин ⇄ Янги лотин алифбоси (Ö Ğ Ş Ç)**

[**⬇️ Юклаб олиш**](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/releases/latest/download/uz-transliterator.plugin) ·
[Ўрнатиш](#-ўрнатиш-3-дақиқа) ·
[Ишлатиш](#-ишлатиш) ·
[Саволлар](#-кўп-бериладиган-саволлар) ·
[Lotin](README.md) ·
[English](README.en.md)

![Кирилл матн бир тугма билан лотинга ўгирилди](docs/images/after-latin.png)

</div>

---

## ✨ Нималар қила олади

| | |
|---|---|
| 🔤 **3 йўналиш** | Кириллга · Лотинга (амалдаги алифбо: **oʻ gʻ sh ch**) · Янги алифбога (**ö ğ ş ç**, 2026-йилги қонун) |
| ⌨️ **Тезкор тугмалар** | Mac: **⌃⌥K** / **⌃⌥L** / **⌃⌥Y** / **⌃⌥T** · Windows/Linux: **Ctrl+Alt+K** / **L** / **Y** / **T** |
| 🎨 **Форматлаш сақланади** | Шрифт, қалин, курсив, ранг, тагига чизиш, ҳаволалар, жадваллар — ҳаммаси жойида қолади |
| 📄 **Ҳамма жойда** | Матн ҳужжатлари (DOCX), жадваллар (XLSX), тақдимотлар (PPTX) |
| 🧠 **Тўғри имло** | е → ye/e, ц → s/ts, ъ → ʼ, сҳ → sʼh ва рус тилидан кирган сўзлар луғати (октябрь, акция, компьютер…) |
| 🛡️ **Эҳтиёткор** | URL, э-почта, рим рақамлари (XXI), Microsoft/Windows каби чет сўзлар, жадвалдаги формула ва сонларга тегмайди |
| ⚙️ **Созланади** | Konvertor ойнаси, тезкор тугмаларни ўзгартириш, апостроф тури (ʻ / ' / ‘), шахсий луғат |
| 📴 **Интернетсиз** | Ҳамма нарса компьютерингизда ишлайди, матн ҳеч қаерга юборилмайди |

## 📥 Ўрнатиш (3 дақиқа)

> Керак: **ONLYOFFICE Desktop Editors 8.2** ёки янгиси (Windows, macOS, Linux). Бепул юклаб олиш: [onlyoffice.com/download-desktop](https://www.onlyoffice.com/download-desktop.aspx).

**1-қадам. Плагин файлини юклаб олинг.**
👉 [**uz-transliterator.plugin**](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/releases/latest/download/uz-transliterator.plugin) — босинг, файл "Юкланмалар" (Downloads) папкасига тушади.

> ⚠️ Файлни очишга уринманг ва номини ўзгартирманг. У ONLYOFFICE орқали ўрнатилади.

**2-қадам. ONLYOFFICE'da исталган ҳужжатни очинг** (ёки янги бўш ҳужжат яратинг).

**3-қадам. Плагинлар менежерини очинг:** юқоридаги **Plugins** (Плагинлар) ёрлиғи → **Plugin Manager** (Плагинлар менежери).

**4-қадам. Пастки чап бурчакдаги «Install plugin manually →»** (Плагинни қўлда ўрнатиш) тугмасини босинг ва 1-қадамда юкланган `uz-transliterator.plugin` файлини танланг.

![Плагинлар менежери: пастда «Install plugin manually»](docs/images/plugin-manager.png)

**5-қадам. Тайёр!** Асбоблар панелида янги **O'zbekcha** ёрлиғи пайдо бўлади.

Батафсил (расмлар билан, эски версиялар ва ONLYOFFICE Docs сервери учун): [docs/INSTALL.md](docs/INSTALL.md)

## 🚀 Ишлатиш

1. Матнни белгиланг (бутун ҳужжат учун **⌘A** / **Ctrl+A**).
2. Қуйидагилардан бирини босинг:

| Амал | Тугма (O'zbekcha ёрлиғи) | Mac | Windows / Linux |
|---|---|---|---|
| Кириллга | **Ки** Kirillga | ⌃⌥K | Ctrl+Alt+K |
| Лотинга (oʻ gʻ sh ch) | **La** Lotinga | ⌃⌥L | Ctrl+Alt+L |
| Янги алифбога (ö ğ ş ç) | **Ş** Yangi alifbo | ⌃⌥Y | Ctrl+Alt+Y |
| Авто: ёзувни ўзи аниқлайди | **⇄** Avto | ⌃⌥T | Ctrl+Alt+T |

> Mac'da **⌃** — Control, **⌥** — Option тугмаси.

**Фойдали:**
- **Ҳеч нарса белгиланмаган бўлса** — курсор турган битта сўз ўгирилади (матн ҳужжатларида ҳам, тақдимотларда ҳам). Ёзаётганда жуда қулай.
- **Тақдимотларда** матн блокини бир марта босиб (ичига кирмасдан, рамкаси танлансин) тугмани босинг — блокдаги ҳамма матн ўгирилади. Бир нечта блокни (⇧/⌘ билан босиб) танласангиз, ҳаммаси бирданига ўгирилади.
- **Бутун ҳужжат:** тугма тагидаги **▾** белгиси → «Butun hujjatni …».
- **Ўнг тугма менюси:** белгиланган матн устида сичқончанинг ўнг тугмаси → **O'zbekcha yozuv**.
- **Бекор қилиш:** одатдагидек **⌘Z** / **Ctrl+Z**.

![Ўнг тугма менюси](docs/images/context-menu.png)

### Янги алифбо (2026)

![Янги алифбо: Ö Ğ Ş Ç](docs/images/after-new-alphabet.png)

### Sozlamalar ойнаси

**O'zbekcha → Sozlamalar** тугмаси ойнани очади:

| Konvertor | Sozlamalar |
|---|---|
| ![Konvertor](docs/images/settings-converter.png) | ![Тезкор тугмалар ва апостроф](docs/images/settings-hotkeys.png) |

- **Konvertor** — матнни ёзинг ёки жойланг, натижани нусхаланг ёки ҳужжатга қўйинг.
- **Sozlamalar** — тезкор тугмаларни ўзгартириш (майдонни босинг ва янги комбинацияни босинг), апостроф тури, авто режим.
- **Lug'at** — ўзгартирилмасин деган сўзлар (брендлар, қисқартмалар) ва ўзингизнинг `lotin = kirill` жуфтликларингиз.

## 📖 Қоидалар

| Кирилл | Лотин (амалдаги) | Янги алифбо | Изоҳ |
|---|---|---|---|
| Ў ў | Oʻ oʻ | Ö ö | |
| Ғ ғ | Gʻ gʻ | Ğ ğ | |
| Ш ш | Sh sh | Ş ş | |
| Ч ч | Ch ch | Ç ç | |
| Е е | Ye ye / E e | Ye ye / E e | сўз бошида ва унлидан кейин — **ye** (Ер → Yer, поезд → poyezd) |
| Ц ц | S s / Ts ts | S s / Ts ts | унлидан кейин — **ts** (цирк → sirk, милиция → militsiya) |
| Ъ ъ | ʼ | ʼ | тутуқ белгиси (маъно → maʼno); е/ё/ю/я олдидан тушади (объект → obyekt) |
| Ь ь | — | — | тушиб қолади (компьютер → kompyuter) |
| Ё Ю Я | Yo Yu Ya | Yo Yu Ya | |
| Ҳ Х Қ Ж Й | H X Q J Y | H X Q J Y | |

Тўлиқ қоидалар ва мисоллар: [docs/RULES.md](docs/RULES.md)

## ❓ Кўп бериладиган саволлар

<details>
<summary><b>Тезкор тугма ишламаяпти</b></summary>

- Аввал матн белгиланганини текширинг.
- Бошқа дастур шу комбинацияни банд қилган бўлиши мумкин (масалан, клавиатура алмаштиргич). **O'zbekcha → Sozlamalar** ойнасида бошқа комбинация танланг.
- ONLYOFFICE Docs (веб/сервер) версиясида тезкор тугмалар браузер хавфсизлик қоидалари сабабли ишламаслиги мумкин — тугмалар ва ўнг тугма менюси доим ишлайди.
</details>

<details>
<summary><b>«O'zbekcha» ёрлиғи кўринмаяпти</b></summary>

Ҳужжатни ёпиб, қайта очинг. Plugins → Plugin Manager → **Installed** рўйхатида «O'zbek transliterator» борлигини текширинг.
</details>

<details>
<summary><b>Бирор сўз нотўғри ўгирилди</b></summary>

1. Дарҳол тузатиш: **Sozlamalar → Lug'at** бўлимига `lotin = kirill` кўринишида қўшинг (масалан `sentr = центр`).
2. Ҳаммага фойдали бўлиши учун: [шу ерда хабар беринг](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/issues/new?template=word_rule.md) — кейинги версияда умумий луғатга қўшамиз.
</details>

<details>
<summary><b>Инглизча сўзлар ҳам ўгирилиб кетди</b></summary>

`c` ёки `w` ҳарфи бор сўзлар (Microsoft, Windows…) автоматик ҳимояланган. Қолганларини (масалан, Google) **Sozlamalar → Lug'at → O'zgartirilmaydigan so'zlar** рўйхатига қўшинг.
</details>

<details>
<summary><b>Янги версияга қандай янгилайман?</b></summary>

Янги `.plugin` файлини юклаб, худди шу усулда қайта ўрнатинг — эски версия алмаштирилади, созламаларингиз сақланиб қолади.
</details>

<details>
<summary><b>Қандай ўчираман?</b></summary>

Plugins → Plugin Manager → Installed → «O'zbek transliterator» → **Remove**.
</details>

<details>
<summary><b>Матним интернетга юбориладими?</b></summary>

Йўқ. Плагин тўлиқ компьютерингизда ишлайди, ҳеч қандай тармоқ сўрови юбормайди.
</details>

## 🛠 Дастурчилар учун

```bash
git clone https://github.com/Bekkodag/onlyoffice-uzbek-transliterator.git
cd onlyoffice-uzbek-transliterator
npm test          # транслитерация тестлари (Node.js 18+)
npm run build     # dist/uz-transliterator.plugin
```

Тузилма, архитектура ва ҳисса қўшиш: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) · [CONTRIBUTING.md](CONTRIBUTING.md)
Расмий ONLYOFFICE плагинлар каталогига чиқариш режаси: [docs/MARKETPLACE.md](docs/MARKETPLACE.md)

## 📜 Лицензия

[GNU AGPL v3](LICENSE). `plugin/vendor/` папкасидаги ONLYOFFICE плагин SDK файллари © Ascensio System SIA, AGPL v3.
ONLYOFFICE — Ascensio System SIA'ning савдо белгиси; бу лойиҳа улар билан расман боғлиқ эмас.
