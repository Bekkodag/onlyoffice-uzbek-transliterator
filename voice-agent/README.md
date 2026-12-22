# Ovozli yordamchi (sinov bosqichida)

Masalani ovoz bilan tushuntirasiz, AI gaplaringizni tahlil qiladi va ONLYOFFICE hujjati uchun matn yozadi.

ONLYOFFICE Desktop'ning macOS varianti mikrofondan foydalanish ruxsatisiz imzolangan, shuning uchun ish ikkiga bo'lingan:

- `helper/`: menyu satridagi dastur. Mikrofondan yozadi va shu Mac'dagi whisper.cpp bilan matnga aylantiradi. Faqat `127.0.0.1` da ishlaydi va ulanish kodini talab qiladi.
- `plugin/`: ONLYOFFICE paneli. Matnni OpenAI API'ga mos modelga beradi va natijani hujjatga qo'yadi. Ovoz emas, faqat matn yuboriladi.

Yig'ish: `./build.sh` (dastur faqat macOS'da yig'iladi). Sinov: `node tests/core.test.js`, `node tests/panel.test.js` (Playwright kerak).

Dastur sozlamasi: `~/Library/Application Support/OvozYordamchi/config.json` (`serverPath`, `modelPath`).
