# ONLYOFFICE AI plagini uchun tuzatish

Bu skript transliteratorning qismi emas. U ONLYOFFICE'ning **o'z AI plaginidagi** (AI Chat) bitta xatoni tuzatadi.

## Qachon kerak

Lokal model (masalan, vLLM orqali) ulangan, chat javob beradi, lekin AI slayd yoki matnni hujjatga qo'ya olmaydi va `Parameter 'topic' is required.` kabi xato chiqadi. Sabab: plagin model javobining oxirgi bo'lagini tashlab yuboradi.

ONLYOFFICE buni `@onlyoffice/ai-chat` 1.0.2 kutubxonasida tuzatgan, lekin AI plaginining 3.3.1 versiyasida hali eski kod turibdi. Yangi kutubxona bilan chiqqan plaginda skript hech narsani o'zgartirmaydi.

## Ishlatish

Avval [repozitoriyni ZIP qilib yuklab oling](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/archive/refs/heads/main.zip) va oching. Kerakli fayllar `tools/ai-plugin-fix` papkasida.

### Windows

1. `fix-ai-plugin.cmd` faylini **ikki marta bosing**. Qora oyna ochiladi, skript plaginni topadi, zaxira oladi va tuzatadi.
2. Windows «Windows protected your PC» desa: **More info → Run anyway**.
3. ONLYOFFICE'ni to'liq yoping va qayta oching.

Faqat tekshirish yoki bekor qilish uchun buyruq qatorida (cmd):

```bat
fix-ai-plugin.cmd -Check
fix-ai-plugin.cmd -Restore
```

Qo'shimcha dastur kerak emas: Windows 10 va 11 dagi PowerShell yetarli.

### macOS va Linux

Terminalda shu papkaga o'ting va:

```bash
bash fix-ai-plugin.sh --check     # faqat tekshiradi
bash fix-ai-plugin.sh             # zaxira oladi va tuzatadi
bash fix-ai-plugin.sh --restore   # tuzatishni bekor qiladi
```

Keyin hujjatlarni saqlab, ONLYOFFICE'dan to'liq chiqing (Mac: **⌘Q**) va qayta oching. AI Chat'da yangi suhbat boshlang.

ONLYOFFICE yoki AI plagin yangilansa yoki qayta o'rnatilsa, skriptni yana bir marta ishga tushiring.

## Plagin qayerdan qidiriladi

Skript faqat **foydalanuvchi papkasidagi** nusxaga tegadi. AI plagin Plaginlar menejeri orqali yangilanganda yangi versiyasi shu yerga tushadi va ONLYOFFICE ilova ichidagisi o'rniga shuni ishlatadi.

| Tizim | Papka |
|---|---|
| Windows | `%LOCALAPPDATA%\ONLYOFFICE\DesktopEditors\data\sdkjs-plugins\` (va `...\data\addon\sdkjs-plugins\`) |
| macOS | `~/Library/Application Support/asc.onlyoffice.ONLYOFFICE/data/addon/sdkjs-plugins/` (va `.../data/sdkjs-plugins/`) |
| Linux | `~/.local/share/onlyoffice/desktopeditors/sdkjs-plugins/`, Flatpak va Snap papkalari ham |

Topilmasa, skript «foydalanuvchi papkasida topilmadi» deb hech narsa qilmaydi: demak ilova bilan birga kelgan eski versiya ishlayapti va unda bu xato yo'q. Boshqa joyda bo'lsa, papkani o'zingiz ko'rsating: `--dir PAPKA` (Windows: `-Dir PAPKA`).

## Qanday sinalgan

- Muallifning Mac'ida, haqiqiy AI plagin 3.3.1 nusxasida.
- [GitHub Actions](../../.github/workflows/ai-plugin-fix.yml)da har o'zgarishda va har dushanba **Windows, macOS va Linux**da:
  - soxta plagin papkalarida: bash, PowerShell 7 va Windows'dagi PowerShell 5.1;
  - ONLYOFFICE Desktop Editors'ning eng so'nggi versiyasi haqiqatan o'rnatiladi va bir marta ishga tushiriladi. Skript ilova ichidagi nusxaga tegmasligi, foydalanuvchi papkasidagi nusxani o'zi topishi, haqiqiy plagin fayllarini buzmasligi va 3.3.1 dagi xatoli kodni tuzatib, keyin aynan qaytara olishi tekshiriladi.

Sinovlar AI Chat'ning o'zini ishga tushirib model bilan gaplashmaydi. Buni bir marta o'zingiz tekshiring: tuzatishdan keyin AI Chat'dan slayd yaratishni so'rang.

## Bilib qo'ying

- Zaxira `~/onlyoffice-ai-plugin-backups` papkasiga tushadi (macOS/Linux: `.tar.gz`, Windows: `.zip`). Boshqa joy: `--backups PAPKA` (Windows: `-Backups PAPKA`).
- Ilova ichidagi fayllarni (`ONLYOFFICE.app`, `/opt/onlyoffice`, `Program Files`) o'zgartirmaydi. Kod notanish bo'lsa, xabar berib to'xtaydi.
- Hujjatdan tashqaridagi alohida «AI agent» oynasini tuzatmaydi.
- `fix-ai-plugin.sh` va `fix-ai-plugin.ps1` bir xil qoidalar bilan ishlaydi. Birini o'zgartirsangiz, ikkinchisini ham o'zgartiring.
