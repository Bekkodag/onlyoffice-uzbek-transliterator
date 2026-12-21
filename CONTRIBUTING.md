# Hissa qo'shish

Rahmat! Bu loyiha hamma uchun ochiq. Dasturchi bo'lmasangiz ham yordam bera olasiz.

## Dasturlashsiz yordam

- **Noto'g'ri o'girilgan so'z topdingizmi?** [«So'z yoki qoida» shakli](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/issues/new?template=word_rule.md) orqali yozing: asl so'z, plagin bergan natija va to'g'ri varianti. Bu eng foydali yordam.
- **Xato yoki nosozlik?** [Xato haqida xabar](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/issues/new?template=bug_report.md): ONLYOFFICE versiyasi, operatsion tizim va nima qilganingizni yozing. Skrinshot bo'lsa yana yaxshi.
- **Hujjatlar:** tushunarsiz joyni ko'rsating yoki tarjimani yaxshilang (README.en.md, README.uz-Cyrl.md).
- **Do'stlaringizga ulashing** va repoga ⭐ qo'ying.

> Issue ochish uchun bepul GitHub hisobi kerak.

## Kod bilan yordam

1. Repozitoriyni fork qiling va tarmoq oching: `git checkout -b fix/sentr-soz`.
2. O'zgartiring. Qayerda nima borligi: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).
3. **Test qo'shing** (`tests/test.js`) va ishga tushiring: `npm test`.
4. Plaginni yig'ib ONLYOFFICE'da sinang: `npm run build`.
5. Pull Request oching: nima va nima uchun o'zgarganini yozing.

### Lug'atga so'z qo'shish

Rus tilidan kirgan va qoida bilan to'g'ri chiqmaydigan so'zlar `plugin/scripts/translit.js` dagi `LOAN_WORDS` ro'yxatida:

```js
{ lat: "sentabr", cyr: "сентябрь", stem: "сентябр" },   // stem — o'zak: сентябрда, сентябргача ham to'g'ri chiqadi
```

Qo'shishdan oldin tekshiring: so'z rasmiy imlo lug'atiga mosmi, boshqa so'zlarni buzmaydimi (testlar shuni ko'rsatadi).

## Muloqot qoidalari

Hurmat bilan va mavzu bo'yicha yozing. O'zbek (lotin yoki kirill), rus yoki ingliz tilida yozish mumkin.

## Litsenziya

Hissangiz [AGPL v3](LICENSE) litsenziyasi ostida tarqatilishiga rozilik bildirasiz.
