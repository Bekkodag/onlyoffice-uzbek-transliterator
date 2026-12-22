# ONLYOFFICE AI Chat uchun vaqtinchalik tuzatish

Bu skript transliteratordan mustaqil. U ONLYOFFICE Desktop'ning o'z AI plaginidagi bitta xatoni tuzatadi.

**Belgisi:** AI Chat lokal model (masalan, vLLM) bilan suhbatlashadi, lekin hujjat yoki taqdimotga yoza olmaydi va `Parameter 'topic' is required.` kabi xato qaytaradi.

**Sababi:** plagin model javobining oxirgi bo'lagini tashlab yuboradi, shuning uchun buyruq chala qoladi.

## Ishlatish (macOS)

1. [`fix-ai-chat.sh`](fix-ai-chat.sh) faylini yuklab oling.
2. Terminalda ishga tushiring:

   ```bash
   bash fix-ai-chat.sh
   ```

3. Hujjatlarni saqlang, ONLYOFFICE'dan to'liq chiqing (⌘Q) va qayta oching.
4. AI Chat'da yangi chat boshlang.

| Buyruq | Vazifasi |
|---|---|
| `bash fix-ai-chat.sh --check` | Faqat tekshiradi, hech narsani o'zgartirmaydi |
| `bash fix-ai-chat.sh --restore` | Tuzatishni olib tashlaydi |
| `bash fix-ai-chat.sh --dir "PAPKA"` | Plagin boshqa papkada bo'lsa |

Skript har safar oldingi faylni `~/onlyoffice-ai-chat-fix-backups` papkasiga saqlaydi. Internetga ulanmaydi, API kalit va sozlamalarni o'qimaydi.

## Bilib qo'ying

- AI plagini yangilansa yoki qayta o'rnatilsa, tuzatish yo'qoladi. Skriptni yana ishga tushiring: xato bo'lmasa, u hech narsaga tegmaydi.
- Xato `@onlyoffice/ai-chat` 1.0.2 kutubxonasida rasman tuzatilgan. Plaginning shu kutubxona bilan yig'ilgan versiyasi chiqqach, bu skript kerak bo'lmaydi.
- AI plaginining 3.3.1 versiyasi (ONLYOFFICE 10.0.0, macOS) kodida tekshirilgan. Windows uchun mo'ljallanmagan, Linux'da sinalmagan.
- Faqat hujjat ichidagi AI Chat tuzatiladi. Bosh oynadagi alohida "AI agent" plaginiga tegmaydi.

Testlar: `bash test.sh`

Skript ONLYOFFICE (Ascensio System SIA) bilan rasman bog'liq emas. Litsenziya: [AGPL-3.0](../../LICENSE).
