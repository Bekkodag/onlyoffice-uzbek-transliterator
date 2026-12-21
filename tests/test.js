const T = require("../plugin/scripts/translit.js");
let pass = 0, fail = 0;
function eq(input, target, expected, opts) {
  const got = T.convert(input, target, opts);
  if (got === expected) pass++;
  else { fail++; console.log(`FAIL [${target}] ${JSON.stringify(input)}\n   expected: ${JSON.stringify(expected)}\n   got:      ${JSON.stringify(got)}`); }
}
const O = "\u02BB", Q = "\u02BC";
// ---- Kirill -> Lotin
eq("Ўзбекистон Республикаси", "lat", `O${O}zbekiston Respublikasi`);
eq("Тошкент шаҳри, ғалаба, ўқувчи", "lat", `Toshkent shahri, g${O}alaba, o${O}quvchi`);
eq("ШАҲАР", "lat", "SHAHAR");
eq("Шаҳар", "lat", "Shahar");
eq("ЎЗБЕКИСТОН", "lat", `O${O}ZBEKISTON`);
eq("Ер, ел, Евроосиё", "lat", "Yer, yel, Yevroosiyo");
eq("поезд, объект, подъезд", "lat", "poyezd, obyekt, podyezd");
eq("маъно, мўъжиза, Қуръон", "lat", `ma${Q}no, mo${O}${Q}jiza, Qur${Q}on`);
eq("Исҳоқ", "lat", `Is${Q}hoq`);
eq("цирк, концерт, милиция, акция", "lat", "sirk, konsert, militsiya, aksiya");
eq("компьютер, бульон, октябрь, сентябрда", "lat", "kompyuter, bulyon, oktabr, sentabrda");
eq("ЧИЛОНЗОР Чилонзор", "lat", "CHILONZOR Chilonzor");
eq("Ч. Айтматов", "lat", "Ch. Aytmatov");
eq("Яхши, Юсуф, Ёшлар", "lat", "Yaxshi, Yusuf, Yoshlar");
eq("тоғ, боғ", "lat", `tog${O}, bog${O}`);
eq("Маълумот: https://gov.uz/ru/ ва info@mail.uz", "lat", `Ma${Q}lumot: https://gov.uz/ru/ va info@mail.uz`);
eq("Ўзбекистон", "lat", "O'zbekiston", { apostrophe: "ascii" });
eq("XXI аср", "lat", "XXI asr");
// ---- Lotin -> Kirill
eq(`O${O}zbekiston Respublikasi`, "cyr", "Ўзбекистон Республикаси");
eq("O'zbekiston, to'g'ri, bog', tog'", "cyr", "Ўзбекистон, тўғри, боғ, тоғ");
eq("O‘zbekiston O’zbekiston O`zbekiston", "cyr", "Ўзбекистон Ўзбекистон Ўзбекистон");
eq("Toshkent shahri", "cyr", "Тошкент шаҳри");
eq("SHAHAR Shahar", "cyr", "ШАҲАР Шаҳар");
eq("Yer, yel, ekran, aeroport, poeziya, poyezd", "cyr", "Ер, ел, экран, аэропорт, поэзия, поезд");
eq("obyekt, podyezd", "cyr", "объект, подъезд");
eq("ma'no, mo''jiza, Qur'on", "cyr", "маъно, мўъжиза, Қуръон");
eq("Is'hoq", "cyr", "Исҳоқ");
eq("yo'l, yo'q, yoz, Yoshlar", "cyr", "йўл, йўқ, ёз, Ёшлар");
eq("kelyapti, Ilyos", "cyr", "келяпти, Илёс");
eq("revolyutsiya, militsiya, aksiya, reaksiya", "cyr", "революция, милиция, акция, реакция");
eq("otsiz, aytsin", "cyr", "отсиз, айтсин");
eq("oktabr, sentabrda, kompyuter, sirk, konsert", "cyr", "октябрь, сентябрда, компьютер, цирк, концерт");
eq("XXI asr, IV bob", "cyr", "XXI аср, IV боб");
eq("Microsoft Word va Google", "cyr", "Microsoft Word ва Google");
eq("'Salom' dedi", "cyr", "'Салом' деди");
eq("«Kitob» va \"daftar\"", "cyr", "«Китоб» ва \"дафтар\"");
eq("Sayt: https://www.uz/news/ ma'lumot", "cyr", "Сайт: https://www.uz/news/ маълумот");
eq("Ch. Aytmatov, CHILONZOR", "cyr", "Ч. Айтматов, ЧИЛОНЗОР");
eq("ming, tong, singil", "cyr", "минг, тонг, сингил");
// yangi alifbo -> kirill
eq("Özbekiston, töğri, Şahar, çiroq, ÇILONZOR", "cyr", "Ўзбекистон, тўғри, Шаҳар, чироқ, ЧИЛОНЗОР");
// ---- Yangi alifbo
eq("O'zbekiston to'g'ri shahar chiroq", "new", "Özbekiston töğri şahar çiroq");
eq("SHAHAR Shahar CHIROQ", "new", "ŞAHAR Şahar ÇIROQ");
eq("Ўзбекистон, тўғри, шаҳар, чироқ", "new", "Özbekiston, töğri, şahar, çiroq");
eq("Is'hoq", "new", `Is${Q}hoq`);
eq("ma'no", "new", `ma${Q}no`);
eq("Microsoft Chrome", "new", "Microsoft Chrome");
// yangi -> eski lotin
eq("Özbekiston, toğri, Şahar, ŞAHAR, çiroq", "lat", `O${O}zbekiston, tog${O}ri, Shahar, SHAHAR, chiroq`);
eq("to'g'ri ma'no", "lat", `to${O}g${O}ri ma${Q}no`); // apostrof me'yorlash
// ---- Round-trips
const samples = [
  "Ўзбекистон Республикаси Президенти фармони билан тасдиқланган.",
  "Бугун ҳаво жуда яхши, лекин эртага ёмғир ёғиши кутилмоқда.",
  "Маънавият ва маърифат марказида ёшлар билан учрашув бўлди.",
  "Ер юзидаги энг қадимий шаҳарлардан бири — Самарқанд.",
];
for (const s of samples) {
  eq(T.convert(s, "lat"), "cyr", s);
  eq(T.convert(s, "new"), "cyr", s);
  eq(T.convert(T.convert(s, "new"), "lat"), "cyr", s);
}
// ---- Avtomatik aniqlash
const at = (t, l) => { const g = T.autoTarget(t, l); return g; };
if (at("Салом дунё") === "lat" && at("Salom dunyo") === "cyr" && at("Салом", "new") === "new") pass++; else { fail++; console.log("FAIL autoTarget"); }
// ---- custom dict & exclusions
eq("Bekzod Uz-Soft", "cyr", "Бекзод Uz-Софт", { exclusions: ["Uz"] });
eq("shrift", "cyr", "шрифт");
eq("Kompyuterlar", "cyr", "Компьютерлар");
eq("KOMPYUTER", "cyr", "КОМПЬЮТЕР");
eq("vertolyot", "cyr", "вертолёт", { customDict: [] });
eq("Bekzod", "cyr", "Бекзод");
eq("Bekzod", "cyr", "Бекзоддд", { customDict: [{ lat: "bekzod", cyr: "бекзоддд" }] });
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
