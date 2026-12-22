# ONLYOFFICE AI plagini uchun tuzatish

Bu skript transliteratorning qismi emas. U ONLYOFFICE'ning **o'z AI plaginidagi** (AI Chat) bitta xatoni tuzatadi.

## Qachon kerak

Lokal model (masalan, vLLM orqali) ulangan, chat javob beradi, lekin AI slayd yoki matnni hujjatga qo'ya olmaydi va `Parameter 'topic' is required.` kabi xato chiqadi. Sabab: plagin model javobining oxirgi bo'lagini tashlab yuboradi.

ONLYOFFICE buni `@onlyoffice/ai-chat` 1.0.2 kutubxonasida tuzatgan, lekin 3.3.1 plaginida hali eski kod turibdi. Yangi kutubxona bilan chiqqan plaginda bu skript kerak bo'lmaydi va hech narsani o'zgartirmaydi.

## Ishlatish

```bash
bash fix-ai-plugin.sh --check     # faqat tekshiradi
bash fix-ai-plugin.sh             # zaxira oladi va tuzatadi
bash fix-ai-plugin.sh --restore   # tuzatishni bekor qiladi
```

Keyin hujjatlarni saqlab, ONLYOFFICE'dan to'liq chiqing (Mac: **⌘Q**) va qayta oching. AI Chat'da yangi suhbat boshlang.

ONLYOFFICE yoki AI plagin yangilansa yoki qayta o'rnatilsa, skriptni yana bir marta ishga tushiring.

## Bilib qo'ying

- Zaxira `~/onlyoffice-ai-plugin-backups` papkasiga tushadi (boshqa joy: `--backups PAPKA`).
- Skript macOS uchun mo'ljallangan. Linux'da plagin papkasi topilmasa, uni `--dir PAPKA` bilan ko'rsating. Linux'da haqiqiy ilova bilan sinalmagan, Windows qo'llanmaydi.
- Faqat foydalanuvchi papkasidagi plaginga tegadi, `ONLYOFFICE.app` ichini o'zgartirmaydi. Kod notanish bo'lsa, xabar berib to'xtaydi.
- Hujjatdan tashqaridagi alohida «AI agent» oynasini tuzatmaydi.
