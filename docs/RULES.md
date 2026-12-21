# Transliteratsiya qoidalari

[← Bosh sahifa](../README.md)

Plagin uchta yozuvni qo'llab-quvvatlaydi:

| Kod | Yozuv | Maxsus harflar |
|---|---|---|
| `cyr` | Kirill (1940–1995) | Ў Ғ Қ Ҳ |
| `lat` | Lotin — amaldagi alifbo (1995-yil, 2021-yil tahriri) | Oʻ Gʻ Sh Ch, tutuq ʼ |
| `new` | Yangi lotin alifbosi (2026-yil, Oliy Majlis Senati sentabrda ma'qullagan qonun) | Ö Ğ Ş Ç, tutuq ʼ |

Har bir yo'nalish **istalgan manbani** qabul qiladi: masalan, «Kirillga» eski lotinni ham, yangi alifboni ham kirillga o'giradi; kirillcha so'zlarga tegmaydi.

## Kirill → Lotin

| Kirill | Lotin | Qoida / misol |
|---|---|---|
| А Б В Г Д Ж З И Й К Л М Н О П Р С Т У Ф Х | A B V G D J Z I Y K L M N O P R S T U F X | |
| Ў | Oʻ | ўқувчи → oʻquvchi |
| Ғ | Gʻ | ғалаба → gʻalaba |
| Қ | Q | қишлоқ → qishloq |
| Ҳ | H | шаҳар → shahar |
| Ш / Ч | Sh / Ch | КАТТА ШАҲАР → KATTA SHAHAR, Шаҳар → Shahar |
| Е | **Ye** — so'z boshida, unli, ъ yoki ь dan keyin; aks holda **E** | ер → yer, поезд → poyezd, объект → obyekt, кел → kel |
| Э | E | экран → ekran |
| Ё Ю Я | Yo Yu Ya | ёз → yoz |
| Ц | **S** — so'z boshida va undoshdan keyin; **Ts** — unlidan keyin | цирк → sirk, концерт → konsert, милиция → militsiya |
| Ъ | ʼ (tutuq); е/ё/ю/я oldidan tushadi | маъно → maʼno, мўъжиза → moʻʼjiza |
| Ь | tushadi; о oldidan — y | компьютер → kompyuter, бульон → bulyon |
| сҳ | sʼh | Исҳоқ → Isʼhoq |
| Щ / Ы | Sh / I | (rus so'zlari uchun) |

**Lug'at:** сентябрь → sentabr, октябрь → oktabr (rasmiy imlo).

## Lotin → Kirill

| Lotin | Kirill | Qoida / misol |
|---|---|---|
| oʻ, o', o‘, o’, o\` | ў | apostrofning barcha turlari qabul qilinadi |
| gʻ (shu jumladan so'z oxirida) | ғ | bogʻ → боғ |
| sh / ch | ш / ч | |
| sʼh | сҳ | Isʼhoq → Исҳоқ |
| ʼ (boshqa joyda) | ъ | maʼno → маъно |
| ya yu yo ye | я ю ё е | yoʻl → йўл (yo + ʻ emas, y + oʻ) |
| ye — undoshdan keyin | ъе | obyekt → объект |
| e — so'z boshida va unlidan keyin | э | ekran → экран, aeroport → аэропорт |
| -tsiya, -tsio- | ц | revolyutsiya → революция |
| -ksiya | -кция | aksiya → акция |
| x / h / q | х / ҳ / қ | |

**Lug'at (≈100 so'z):** rus tilidan kirgan so'zlar — oylar (yanvar → январь, sentabrda → сентябрда), ц (sirk → цирк, sement → цемент, litsey → лицей), ь/ъ (kompyuter → компьютер, avtomobil → автомобиль, film → фильм, podyezd → подъезд) va boshqalar. Ro'yxat: [`plugin/scripts/translit.js`](../plugin/scripts/translit.js) dagi `LOAN_WORDS`.

## Lotin ⇄ Yangi alifbo

| Amaldagi | Yangi |
|---|---|
| Oʻ oʻ | Ö ö |
| Gʻ gʻ | Ğ ğ |
| Sh sh (SH) | Ş ş |
| Ch ch (CH) | Ç ç |
| sʼh | sʼh (o'zgarmaydi) |

Ruminiyacha **Ș ș** ham **Ş ş** sifatida qabul qilinadi.

## Nimalar o'zgartirilmaydi

- Internet manzillari va e-pochta: `https://gov.uz`, `info@mail.uz`
- Rim raqamlari: XXI, IV, MMXXVI
- O'zbekcha bo'lmagan lotin so'zlar: `c` (ch dan tashqari) yoki `w` harfi, `ph`, so'z boshidagi `chr` bo'lsa (Microsoft, Windows, Chrome)
- é, ñ, ü kabi boshqa tillardagi harflar bor so'zlar
- «O'zgartirilmaydigan so'zlar» ro'yxatidagi so'zlar (standart: ONLYOFFICE, Google, PDF, USB, IT …)
- Jadvalda: formulalar, sonlar, TRUE/FALSE, #N/A kabi xatolar

## Katta-kichik harf

- **Ш**аҳар → **Sh**ahar, **ШАҲАР** → **SHAHAR**, **Ш**. Ҳасанов → **Sh**. Hasanov
- **SH**AHAR / **Sh**ahar → **Ш**АҲАР / **Ш**аҳар

## Apostrof turlari (sozlanadi)

| Tanlov | oʻ gʻ | tutuq |
|---|---|---|
| Standart (tavsiya) | ʻ U+02BB | ʼ U+02BC |
| Oddiy | ' U+0027 | ' U+0027 |
| Tipografik | ‘ U+2018 | ’ U+2019 |

«Lotinga» bosilganda lotin matndagi `o'`, `g'` ham tanlangan turga keltiriladi (o'chirish mumkin).

## Ma'lum cheklovlar

- Rus tilidan kirgan so'zlar lug'atda bo'lmasa, ц/ь/ъ qoidalar bo'yicha tiklanadi (masalan, «abzats» → «абзац» lug'atda bor, lekin har bir so'z ham emas). Bunday so'zlarni **Sozlamalar → Lug'at** ga qo'shing yoki [xabar bering](https://github.com/Bekkodag/onlyoffice-uzbek-transliterator/issues/new?template=word_rule.md).
- Formulalar (Equation) ichidagi matn o'zgartirilmaydi.
- Kirill matndagi ruscha gaplar ham lotinga o'giriladi.
- **Taqdimotlarda** kursordagi so'zni o'girish va blokni tashqaridan tanlab o'girish ONLYOFFICE'ning yangi versiyalarida ishlaydi (Desktop 10.0 da sinalgan). Eski versiyalarda matnni blok ichida belgilang. Slaydlar ro'yxatida (chap panelda) butun slaydni tanlash hozircha qo'llab-quvvatlanmaydi — slayddagi bloklarni tanlang.
