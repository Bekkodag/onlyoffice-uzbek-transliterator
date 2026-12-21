<div align="center">

<img src="plugin/resources/store/icons/icon@2x.png" width="80" alt="">

# Uzbek Transliterator for ONLYOFFICE

**Convert Uzbek text with one click or hotkey:<br>Cyrillic ⇄ Latin ⇄ new Latin alphabet (Ö Ğ Ş Ç)**

[**⬇️ Download**](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/releases/latest/download/uz-transliterator.plugin) ·
[Install](#-install-3-minutes) ·
[Usage](#-usage) ·
[FAQ](#-faq) ·
[O'zbekcha](README.md) ·
[Кирилл](README.uz-Cyrl.md)

![Cyrillic text converted to Latin with one click](docs/images/after-latin.png)

</div>

---

## ✨ Features

| | |
|---|---|
| 🔤 **3 directions** | To Cyrillic · To Latin (current alphabet: **oʻ gʻ sh ch**) · To the new alphabet (**ö ğ ş ç**, 2026 law) |
| ⌨️ **Hotkeys** | Mac: **⌃⌥K** / **⌃⌥L** / **⌃⌥Y** / **⌃⌥T** · Windows/Linux: **Ctrl+Alt+K** / **L** / **Y** / **T** |
| 🎨 **Keeps formatting** | Fonts, bold, italic, colors, underline, links and tables stay intact |
| 📄 **Everywhere** | Documents (DOCX), spreadsheets (XLSX), presentations (PPTX) |
| 🧠 **Correct spelling** | е → ye/e, ц → s/ts, ъ → ʼ, сҳ → sʼh, plus a dictionary of Russian loanwords (октябрь, акция, компьютер…) |
| 🛡️ **Careful** | Leaves URLs, e-mails, Roman numerals (XXI), foreign words like Microsoft/Windows, spreadsheet formulas and numbers untouched |
| ⚙️ **Configurable** | Converter window, custom hotkeys, apostrophe style (ʻ / ' / ‘), personal dictionary |
| 📴 **Offline** | Runs entirely on your computer; your text is never sent anywhere |

## 📥 Install (3 minutes)

> Requires **ONLYOFFICE Desktop Editors 8.2** or newer (Windows, macOS, Linux). Free download: [onlyoffice.com/download-desktop](https://www.onlyoffice.com/download-desktop.aspx).

1. **Download** 👉 [**uz-transliterator.plugin**](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/releases/latest/download/uz-transliterator.plugin). Don't open or rename the file.
2. **Open any document** in ONLYOFFICE (or create a blank one).
3. Go to the **Plugins** tab → **Plugin Manager**.
4. Click **Install plugin manually →** in the bottom-left corner and choose the downloaded `uz-transliterator.plugin`.

   ![Plugin Manager: "Install plugin manually" at the bottom](docs/images/plugin-manager.png)

5. **Done!** A new **O'zbekcha** tab appears in the toolbar.

More details (older versions, manual copy, ONLYOFFICE Docs server): [docs/INSTALL.md](docs/INSTALL.md) (in Uzbek).

## 🚀 Usage

1. Select text (**⌘A** / **Ctrl+A** for the whole document).
2. Press a button or hotkey:

| Action | Button (O'zbekcha tab) | Mac | Windows / Linux |
|---|---|---|---|
| To Cyrillic | **Ки** Kirillga | ⌃⌥K | Ctrl+Alt+K |
| To Latin (oʻ gʻ sh ch) | **La** Lotinga | ⌃⌥L | Ctrl+Alt+L |
| To new alphabet (ö ğ ş ç) | **Ş** Yangi alifbo | ⌃⌥Y | Ctrl+Alt+Y |
| Auto: detects the script | **⇄** Avto | ⌃⌥T | Ctrl+Alt+T |

- **Nothing selected?** The word under the cursor is converted — in documents and presentations.
- **Presentations:** click a text box once (so its frame is selected, without entering the text) and press a button — all text in that box is converted. Select several boxes (⇧/⌘-click) to convert them all at once.
- **Whole document:** the **▾** arrow under a button → "Butun hujjatni …".
- **Right-click menu:** right-click selected text → **O'zbekcha yozuv**.
- **Undo:** as usual, **⌘Z** / **Ctrl+Z**.

![Right-click menu](docs/images/context-menu.png)

### New alphabet (2026)

In 2026 Uzbekistan adopted an updated Latin alphabet in which oʻ, gʻ, sh, ch are replaced by **ö, ğ, ş, ç**.

![New alphabet: Ö Ğ Ş Ç](docs/images/after-new-alphabet.png)

### Settings window

**O'zbekcha → Sozlamalar** opens a window with a converter, hotkey and apostrophe settings, and a personal dictionary.

| Converter | Settings |
|---|---|
| ![Converter](docs/images/settings-converter.png) | ![Hotkeys and apostrophe](docs/images/settings-hotkeys.png) |

## 📖 Rules

| Cyrillic | Latin (current) | New alphabet | Note |
|---|---|---|---|
| Ў ў | Oʻ oʻ | Ö ö | |
| Ғ ғ | Gʻ gʻ | Ğ ğ | |
| Ш ш | Sh sh | Ş ş | |
| Ч ч | Ch ch | Ç ç | |
| Е е | Ye ye / E e | Ye ye / E e | **ye** at word start and after vowels |
| Ц ц | S s / Ts ts | S s / Ts ts | **ts** after vowels |
| Ъ ъ | ʼ | ʼ | glottal stop; dropped before е/ё/ю/я |
| Ь ь | — | — | dropped |

Full rules: [docs/RULES.md](docs/RULES.md) (in Uzbek).

## ❓ FAQ

<details>
<summary><b>The hotkey doesn't work</b></summary>

Make sure text is selected. Another app (e.g. a keyboard switcher) may be using the same combination; pick a different one in **O'zbekcha → Sozlamalar**. In ONLYOFFICE Docs (web) hotkeys may be blocked by the browser; the toolbar and right-click menu always work.
</details>

<details>
<summary><b>A word was converted incorrectly</b></summary>

Add it to **Sozlamalar → Lug'at** as `latin = cyrillic` (e.g. `sentr = центр`), and please [report it](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/issues/new?template=word_rule.md) so we can fix it for everyone.
</details>

<details>
<summary><b>How do I update or remove it?</b></summary>

Update: install the new `.plugin` file the same way; your settings are kept.
Remove: Plugins → Plugin Manager → Installed → "Uzbek Transliterator" → **Remove**.
</details>

## 🛠 For developers

```bash
git clone https://github.com/Bekkodag/onlyoffice-uzbek-transliterator.git
cd onlyoffice-uzbek-transliterator
npm test          # transliteration tests (Node.js 18+)
npm run build     # dist/uz-transliterator.plugin
```

The engine (`plugin/scripts/translit.js`) has no dependencies and also works in Node.js:

```js
const T = require("./plugin/scripts/translit.js");
T.convert("Ўзбекистон", "lat");   // "Oʻzbekiston"
T.convert("Oʻzbekiston", "new");  // "Özbekiston"
```

Architecture: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) · Contributing: [CONTRIBUTING.md](CONTRIBUTING.md) · Marketplace plan: [docs/MARKETPLACE.md](docs/MARKETPLACE.md) (in Uzbek)

## 📜 License

[GNU AGPL v3](LICENSE). ONLYOFFICE plugin SDK files in `plugin/vendor/` © Ascensio System SIA, AGPL v3.
ONLYOFFICE is a trademark of Ascensio System SIA; this project is not affiliated with it.
