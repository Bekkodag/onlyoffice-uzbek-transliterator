/*
 * UzTranslit — o'zbek tili transliteratsiya dvigateli
 *
 * Yo'nalishlar (target):
 *   "cyr" — Kirill yozuvi
 *   "lat" — Lotin yozuvi (1995-yilgi amaldagi alifbo: Oʻ oʻ, Gʻ gʻ, Sh sh, Ch ch)
 *   "new" — Yangi lotin alifbosi (2026-yilgi qonun: Ö ö, Ğ ğ, Ş ş, Ç ç)
 *
 * Har bir yo'nalish istalgan manbani qabul qiladi: kirill, eski lotin yoki yangi lotin.
 * Masalan "cyr" lotin (eski va yangi) so'zlarni kirillga o'giradi, kirill so'zlarni o'zgartirmaydi.
 *
 * Brauzerda (window.UzTranslit) va Node.js'da (module.exports) ishlaydi.
 */
(function (root, factory) {
	if (typeof module === "object" && module.exports)
		module.exports = factory();
	else
		root.UzTranslit = factory();
})(typeof self !== "undefined" ? self : this, function () {
	"use strict";

	// ------------------------------------------------------------------
	// Belgilar
	// ------------------------------------------------------------------

	// Kiritishda apostrof sifatida qabul qilinadigan barcha belgilar
	var APOS = "'\u02BB\u02BC`\u2018\u2019\u00B4\u02B9\u2032\u02BD";

	var APOS_STYLES = {
		// oʻ gʻ uchun U+02BB, tutuq belgisi uchun U+02BC (rasmiy Unicode tavsiyasi)
		standard: { okina: "\u02BB", tutuq: "\u02BC" },
		// oddiy klaviatura apostrofi
		ascii: { okina: "'", tutuq: "'" },
		// tipografik qo'shtirnoqlar ‘ ’
		typographic: { okina: "\u2018", tutuq: "\u2019" }
	};

	var CYR_VOWELS = "аеёиоуўэюяыАЕЁИОУЎЭЮЯЫ";
	var CYR_IOTATED = "еёюяЕЁЮЯ";

	var CYR_TO_LAT = {
		"а": "a", "б": "b", "в": "v", "г": "g", "ғ": "g\u02BB", "д": "d", "ж": "j", "з": "z",
		"и": "i", "й": "y", "к": "k", "қ": "q", "л": "l", "м": "m", "н": "n", "о": "o",
		"п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ў": "o\u02BB", "ф": "f", "х": "x",
		"ҳ": "h", "ч": "ch", "ш": "sh", "щ": "sh", "ы": "i", "э": "e", "ё": "yo", "ю": "yu",
		"я": "ya",
		// boshqa kirill alifbolaridagi yaqin harflar (qozoq, tojik va h.k. matnlar uchun)
		"қ\u0301": "q", "ӯ": "u", "ҷ": "j", "ӣ": "i", "ә": "a", "ө": "o", "ү": "u", "ұ": "u",
		"ң": "ng", "һ": "h", "і": "i", "ї": "yi", "є": "ye", "ґ": "g"
	};

	var LAT_TO_CYR = {
		"a": "а", "b": "б", "d": "д", "f": "ф", "g": "г", "h": "ҳ", "i": "и", "j": "ж",
		"k": "к", "l": "л", "m": "м", "n": "н", "o": "о", "p": "п", "q": "қ", "r": "р",
		"s": "с", "t": "т", "u": "у", "v": "в", "x": "х", "y": "й", "z": "з", "c": "ц",
		// yangi alifbo harflari va ularning muqobillari
		"ö": "ў", "ğ": "ғ", "ş": "ш", "ș": "ш", "ç": "ч"
	};

	// ------------------------------------------------------------------
	// Lug'at: qoidalar bilan to'g'ri chiqmaydigan (asosan rus tilidan kirgan) so'zlar.
	// lat — lotin o'zak, cyr — so'z yakka holda, stem — qo'shimcha qo'shilganda.
	// prefix:false bo'lsa faqat butun so'z mos kelganda ishlaydi.
	// ------------------------------------------------------------------
	var LOAN_WORDS = [
		// oylar
		{ lat: "yanvar", cyr: "январь", stem: "январ" },
		{ lat: "fevral", cyr: "февраль", stem: "феврал" },
		{ lat: "aprel", cyr: "апрель", stem: "апрел" },
		{ lat: "iyun", cyr: "июнь", stem: "июн" },
		{ lat: "iyul", cyr: "июль", stem: "июл" },
		{ lat: "sentabr", cyr: "сентябрь", stem: "сентябр" },
		{ lat: "oktabr", cyr: "октябрь", stem: "октябр" },
		{ lat: "noyabr", cyr: "ноябрь", stem: "ноябр" },
		{ lat: "dekabr", cyr: "декабрь", stem: "декабр" },
		// ц harfi
		{ lat: "sirk", cyr: "цирк" },
		{ lat: "sement", cyr: "цемент" },
		{ lat: "sentr", cyr: "центр" },
		{ lat: "sensura", cyr: "цензура" },
		{ lat: "sensor", cyr: "цензор" },
		{ lat: "sex", cyr: "цех", prefix: false },
		{ lat: "sexlar", cyr: "цехлар" },
		{ lat: "sexda", cyr: "цехда" },
		{ lat: "sexi", cyr: "цехи", prefix: false },
		{ lat: "sitata", cyr: "цитата" },
		{ lat: "sikl", cyr: "цикл" },
		{ lat: "silindr", cyr: "цилиндр" },
		{ lat: "sivilizatsiya", cyr: "цивилизация" },
		{ lat: "sifr", cyr: "цифр" },
		{ lat: "sirkul", cyr: "циркул" },
		{ lat: "konsert", cyr: "концерт" },
		{ lat: "konsepsiya", cyr: "концепция" },
		{ lat: "konsern", cyr: "концерн" },
		{ lat: "konslager", cyr: "концлагерь", stem: "концлагер" },
		{ lat: "litsey", cyr: "лицей" },
		{ lat: "litsenziya", cyr: "лицензия" },
		{ lat: "prinsip", cyr: "принцип" },
		{ lat: "prinsipial", cyr: "принципиал" },
		{ lat: "sotsial", cyr: "социал" },
		{ lat: "sotsiolog", cyr: "социолог" },
		{ lat: "spetsial", cyr: "специал" },
		{ lat: "spetsifik", cyr: "специфик" },
		{ lat: "potensial", cyr: "потенциал" },
		{ lat: "kompetensiya", cyr: "компетенция" },
		{ lat: "konferensiya", cyr: "конференция" },
		{ lat: "tendensiya", cyr: "тенденция" },
		{ lat: "instansiya", cyr: "инстанция" },
		{ lat: "kvitansiya", cyr: "квитанция" },
		{ lat: "stansiya", cyr: "станция" },
		{ lat: "distansiya", cyr: "дистанция" },
		{ lat: "rezidensiya", cyr: "резиденция" },
		{ lat: "subsidiya", cyr: "субсидия" },
		{ lat: "petsiya", cyr: "петиция" },
		{ lat: "kalsiy", cyr: "кальций" },
		{ lat: "natsional", cyr: "национал" },
		{ lat: "inyeksiya", cyr: "инъекция" },
		{ lat: "dezinfeksiya", cyr: "дезинфекция" },
		{ lat: "infeksiya", cyr: "инфекция" },
		{ lat: "kolleksiya", cyr: "коллекция" },
		{ lat: "korreksiya", cyr: "коррекция" },
		{ lat: "inspeksiya", cyr: "инспекция" },
		{ lat: "proyeksiya", cyr: "проекция" },
		{ lat: "konstruksiya", cyr: "конструкция" },
		{ lat: "instruksiya", cyr: "инструкция" },
		{ lat: "funksiya", cyr: "функция" },
		{ lat: "redaksiya", cyr: "редакция" },
		{ lat: "seksiya", cyr: "секция" },
		{ lat: "fraksiya", cyr: "фракция" },
		{ lat: "reaksiya", cyr: "реакция" },
		{ lat: "aksiya", cyr: "акция" },
		{ lat: "aksiyador", cyr: "акциядор" },
		{ lat: "leksiya", cyr: "лекция" },
		{ lat: "sanksiya", cyr: "санкция" },
		{ lat: "punksiya", cyr: "пункция" },
		// ь va ъ belgilari
		{ lat: "avtomobil", cyr: "автомобиль", stem: "автомобил" },
		{ lat: "albom", cyr: "альбом" },
		{ lat: "alpinist", cyr: "альпинист" },
		{ lat: "alternativ", cyr: "альтернатив" },
		{ lat: "aktual", cyr: "актуал" },
		{ lat: "batalon", cyr: "батальон" },
		{ lat: "bulvar", cyr: "бульвар" },
		{ lat: "dizel", cyr: "дизель", stem: "дизел" },
		{ lat: "film", cyr: "фильм" },
		{ lat: "fizkultura", cyr: "физкультура" },
		{ lat: "kalendar", cyr: "календарь", stem: "календар" },
		{ lat: "kompyuter", cyr: "компьютер" },
		{ lat: "medal", cyr: "медаль", stem: "медал" },
		{ lat: "modul", cyr: "модуль", stem: "модул" },
		{ lat: "obyekt", cyr: "объект" },
		{ lat: "obyektiv", cyr: "объектив" },
		{ lat: "subyekt", cyr: "субъект" },
		{ lat: "subyektiv", cyr: "субъектив" },
		{ lat: "palto", cyr: "пальто" },
		{ lat: "parol", cyr: "пароль", stem: "парол" },
		{ lat: "pavilon", cyr: "павильон" },
		{ lat: "pochtalyon", cyr: "почтальон" },
		{ lat: "portfel", cyr: "портфель", stem: "портфел" },
		{ lat: "premyer", cyr: "премьер" },
		{ lat: "rol", cyr: "роль", stem: "рол", prefix: false },
		{ lat: "rolni", cyr: "ролни", prefix: false },
		{ lat: "rolini", cyr: "ролини", prefix: false },
		{ lat: "roli", cyr: "роли", prefix: false },
		{ lat: "rolida", cyr: "ролида", prefix: false },
		{ lat: "rolda", cyr: "ролда", prefix: false },
		{ lat: "spektakl", cyr: "спектакль", stem: "спектакл" },
		{ lat: "shtamp", cyr: "штамп" },
		{ lat: "shtat", cyr: "штат" },
		{ lat: "shtab", cyr: "штаб" },
		{ lat: "vertolyot", cyr: "вертолёт" },
		{ lat: "samolyot", cyr: "самолёт" },
		{ lat: "kosmonavt", cyr: "космонавт" },
		{ lat: "podyezd", cyr: "подъезд" },
		{ lat: "inyektor", cyr: "инъектор" },
		{ lat: "rel", cyr: "рельс", prefix: false },
		{ lat: "relyef", cyr: "рельеф" },
		{ lat: "selsiy", cyr: "цельсий" },
		{ lat: "tsentr", cyr: "центр" },
		{ lat: "dollar", cyr: "доллар" },
		{ lat: "sentner", cyr: "центнер" },
		{ lat: "abzas", cyr: "абзац", prefix: false },
		{ lat: "abzats", cyr: "абзац", prefix: false }
	];

	// Kirilldan lotinga: qoidalar bilan chiqmaydigan so'zlar (lotin rasmiy imlosi)
	var CYR_LOAN_WORDS = [
		{ cyr: "сентябр", lat: "sentabr" },
		{ cyr: "октябр", lat: "oktabr" },
		{ cyr: "цельсий", lat: "selsiy" }
	];

	// Tarjima qilinmaydigan so'zlar (standart ro'yxat; sozlamalarda tahrirlanadi)
	var DEFAULT_EXCLUSIONS = [
		"ONLYOFFICE", "OnlyOffice", "Microsoft", "Word", "Excel", "PowerPoint", "Google", "YouTube",
		"Telegram", "Facebook", "Instagram", "WhatsApp", "iPhone", "iPad", "macOS", "Windows", "Linux",
		"Android", "PDF", "DOCX", "XLSX", "PPTX", "HTML", "CSS", "URL", "USB", "GPS", "SMS", "IT", "AI",
		"ID", "QR", "PC", "OK", "Wi-Fi", "WiFi", "UZS", "USD", "EUR", "ISO", "IP"
	];

	var ROMAN_RE = /^(?=[MDCLXVI])M{0,4}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;
	var PROTECT_RE = /(?:https?:\/\/|ftp:\/\/|www\.)[^\s]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

	// ------------------------------------------------------------------
	// Yordamchi funksiyalar
	// ------------------------------------------------------------------
	function isApos(ch) { return !!ch && APOS.indexOf(ch) !== -1; }
	function isCyr(ch) { return !!ch && /[\u0400-\u04FF\u0500-\u052F]/.test(ch); }
	function isLatLetter(ch) { return !!ch && /[A-Za-z\u00C0-\u024F]/.test(ch); }
	function isLetter(ch) { return !!ch && (isCyr(ch) || isLatLetter(ch) || /\p{L}/u.test(ch)); }
	function isUpper(ch) { return ch !== ch.toLowerCase() && ch === ch.toUpperCase(); }
	function isLatVowel(ch) { return !!ch && "aeiouAEIOUöÖ".indexOf(ch) !== -1; }

	function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

	function getStyle(opts) {
		var st = opts && opts.apostrophe;
		return APOS_STYLES[st] || APOS_STYLES.standard;
	}

	// Kirill harfining lotincha ko'rinishiga katta-kichiklikni qo'llash
	function applyCaseCyr(lat, word, i) {
		var ch = word.charAt(i);
		if (!isUpper(ch))
			return lat;
		if (lat.length <= 1)
			return lat.toUpperCase();

		var next = word.charAt(i + 1);
		var prev = word.charAt(i - 1);
		var allCaps;
		if (isLetter(next))
			allCaps = isUpper(next);
		else
			allCaps = !!prev && isLetter(prev) && isUpper(prev);
		return allCaps ? lat.toUpperCase() : capitalize(lat);
	}

	function wordIsAllCaps(word) {
		var letters = word.replace(/[^\p{L}]/gu, "");
		return letters.length > 1 && letters === letters.toUpperCase() && letters !== letters.toLowerCase();
	}

	// ------------------------------------------------------------------
	// So'zlarga ajratish
	// ------------------------------------------------------------------
	// Matnni [{w:true, t:"so'z"}, {w:false, t:" , "}] ko'rinishidagi bo'laklarga ajratadi.
	function tokenize(text) {
		var tokens = [];
		var i = 0, n = text.length, buf = "";

		function flush(isWord) {
			if (buf) {
				tokens.push({ w: isWord, t: buf });
				buf = "";
			}
		}

		while (i < n) {
			var ch = text.charAt(i);
			if (isLetter(ch) || /\p{M}/u.test(ch)) {
				flush(false);
				var j = i;
				while (j < n) {
					var c = text.charAt(j);
					if (isLetter(c) || /\p{M}/u.test(c)) {
						j++;
						continue;
					}
					if (isApos(c) && j > i) {
						var prev = text.charAt(j - 1);
						var next = text.charAt(j + 1);
						// apostrof so'z ichida (ikki harf orasida) yoki g' bilan tugagan so'zda (bog', tog')
						var k = j;
						while (isApos(text.charAt(k))) k++;
						var after = text.charAt(k);
						if (isLetter(after) || (/[gG]/.test(prev) && k === j + 1)) {
							j++;
							continue;
						}
					}
					break;
				}
				tokens.push({ w: true, t: text.substring(i, j) });
				i = j;
				continue;
			}
			buf += ch;
			i++;
		}
		flush(false);
		return tokens;
	}

	// ------------------------------------------------------------------
	// Kirill -> lotin (1995)
	// ------------------------------------------------------------------
	function cyrWordToLat(word, opts) {
		var style = getStyle(opts);
		var lower = word.toLowerCase();
		var out = "";
		var start = 0;

		for (var d = 0; d < CYR_LOAN_WORDS.length; d++) {
			var e = CYR_LOAN_WORDS[d];
			if (lower.indexOf(e.cyr) === 0) {
				var head = word.substring(0, e.cyr.length);
				out = wordIsAllCaps(word) ? e.lat.toUpperCase() : (isUpper(head.charAt(0)) ? capitalize(e.lat) : e.lat);
				start = e.cyr.length;
				// lug'atdagi o'zakdan keyin kelgan ь tushib qoladi
				if (lower.charAt(start) === "ь") start++;
				break;
			}
		}

		for (var i = start; i < word.length; i++) {
			var ch = word.charAt(i);
			var lc = ch.toLowerCase();
			var prevRaw = i > 0 ? word.charAt(i - 1) : "";
			var nextRaw = word.charAt(i + 1);
			var prev = prevRaw.toLowerCase();
			var next = nextRaw.toLowerCase();
			var r;

			if (!isCyr(ch)) {
				out += ch;
				continue;
			}

			switch (lc) {
				case "е":
					r = (i === 0 || !isCyr(prevRaw) || CYR_VOWELS.indexOf(prev) !== -1 || prev === "ъ" || prev === "ь") ? "ye" : "e";
					break;
				case "ц":
					r = (i > 0 && CYR_VOWELS.indexOf(prev) !== -1) ? "ts" : "s";
					break;
				case "ъ":
					r = (CYR_IOTATED.indexOf(nextRaw) !== -1 && nextRaw !== "") ? "" : style.tutuq;
					break;
				case "ь":
					r = (next === "о") ? "y" : "";
					break;
				case "с":
					r = (next === "ҳ") ? "s" + style.tutuq : "s";
					break;
				case "ғ":
					r = "g" + style.okina;
					break;
				case "ў":
					r = "o" + style.okina;
					break;
				default:
					r = CYR_TO_LAT.hasOwnProperty(lc) ? CYR_TO_LAT[lc] : ch;
			}

			out += applyCaseCyr(r, word, i);
		}
		return out;
	}

	// ------------------------------------------------------------------
	// Lotin (eski yoki yangi) -> kirill
	// ------------------------------------------------------------------
	function parseLatUnits(word) {
		// so'zni lotin "birlik"larga ajratadi: sh, ch, oʻ, gʻ, ya, yu, yo, ye, ts, tutuq ...
		var units = [];
		var lower = word.toLowerCase();
		var i = 0;
		while (i < word.length) {
			var ch = word.charAt(i);
			var lc = lower.charAt(i);
			var n1 = lower.charAt(i + 1);
			var n2 = lower.charAt(i + 2);
			var n3 = lower.charAt(i + 3);
			var src = ch;
			var key = lc;
			var len = 1;

			if ((lc === "o" || lc === "g") && isApos(word.charAt(i + 1))) {
				key = lc + "'"; len = 2;
			} else if (lc === "s" && isApos(word.charAt(i + 1)) && n2 === "h") {
				// s'h -> сҳ (Is'hoq -> Исҳоқ)
				units.push({ key: "s", src: ch });
				units.push({ key: "h", src: word.charAt(i + 2) });
				i += 3;
				continue;
			} else if (lc === "s" && n1 === "h") {
				key = "sh"; len = 2;
			} else if (lc === "c" && n1 === "h") {
				key = "ch"; len = 2;
			} else if (lc === "t" && n1 === "s" && n2 === "i" && /[aoeuy]/.test(n3)) {
				// -tsiya, -tsio-, -tsia- -> ц (revolyutsiya, militsiya)
				key = "ts"; len = 2;
			} else if (lc === "s" && lower.charAt(i - 1) === "k" && n1 === "i" && n2 === "y" && /[aoeu]/.test(n3)) {
				// -ksiya -> -кция (aksiya, reaksiya)
				key = "c";
			} else if (lc === "y" && /[aoue]/.test(n1) && !(n1 === "o" && isApos(word.charAt(i + 2)))) {
				key = "y" + n1; len = 2;
			} else if (isApos(ch)) {
				key = "'";
			}

			units.push({ key: key, src: word.substr(i, len) });
			i += len;
		}
		return units;
	}

	var VOWEL_KEYS = { "a": 1, "e": 1, "i": 1, "o": 1, "u": 1, "o'": 1, "ya": 1, "yu": 1, "yo": 1, "ye": 1, "ö": 1 };

	function latUnitsToCyr(units, prevKey, allCaps) {
		var out = "";
		for (var k = 0; k < units.length; k++) {
			var u = units[k];
			var upper = isUpper(u.src.charAt(0));
			var pk = k > 0 ? units[k - 1].key : prevKey;
			var atStart = (k === 0 && !prevKey);
			var r;

			switch (u.key) {
				case "sh": r = "ш"; break;
				case "ch": r = "ч"; break;
				case "ts": r = "ц"; break;
				case "o'": r = "ў"; break;
				case "g'": r = "ғ"; break;
				case "ya": r = "я"; break;
				case "yu": r = "ю"; break;
				case "yo": r = "ё"; break;
				case "ye":
					if (atStart || VOWEL_KEYS[pk] || pk === "'")
						r = "е";
					else
						r = "ъе"; // obyekt -> объект
					break;
				case "e":
					r = (atStart || VOWEL_KEYS[pk]) ? "э" : "е";
					break;
				case "'":
					r = "ъ";
					upper = allCaps;
					break;
				default:
					r = LAT_TO_CYR.hasOwnProperty(u.key) ? LAT_TO_CYR[u.key] : u.src;
			}

			if (upper)
				r = r.toUpperCase();
			out += r;
		}
		return out;
	}

	function latWordToCyr(word, opts) {
		var lower = word.toLowerCase();
		var allCaps = wordIsAllCaps(word);
		var normalized = normalizeNewToOld(lower);

		// foydalanuvchi lug'ati va standart lug'at
		var dicts = [];
		if (opts && opts.customDict && opts.customDict.length)
			dicts = dicts.concat(opts.customDict);
		dicts = dicts.concat(LOAN_WORDS);

		var best = null;
		for (var d = 0; d < dicts.length; d++) {
			var e = dicts[d];
			if (!e || !e.lat || !e.cyr) continue;
			var elat = normalizeNewToOld(String(e.lat).toLowerCase());
			if (normalized === elat) { best = { e: e, len: elat.length, exact: true }; break; }
			if (e.prefix !== false && normalized.indexOf(elat) === 0 && (!best || elat.length > best.len))
				best = { e: e, len: elat.length, exact: false };
		}

		if (best) {
			var cyr = best.exact ? best.e.cyr : (best.e.stem || best.e.cyr);
			// lotin so'zdagi o'zak uzunligini (yangi harflar bilan) aniqlaymiz
			var srcLen = sourceLengthForNormalized(word, best.len);
			var head = word.substring(0, srcLen);
			var tail = word.substring(srcLen);
			if (allCaps) cyr = cyr.toUpperCase();
			else if (isUpper(head.charAt(0))) cyr = capitalize(cyr);
			if (!tail) return cyr;
			var tailUnits = parseLatUnits(tail);
			var lastHeadUnits = parseLatUnits(head);
			var pk = lastHeadUnits.length ? lastHeadUnits[lastHeadUnits.length - 1].key : null;
			return cyr + latUnitsToCyr(tailUnits, pk, allCaps);
		}

		return latUnitsToCyr(parseLatUnits(word), null, allCaps);
	}

	// Yangi harflarni (ö ğ ş ç) eski ikki harfli ko'rinishga keltirish (faqat taqqoslash uchun)
	function normalizeNewToOld(lower) {
		return lower
			.replace(/ö/g, "o'").replace(/ğ/g, "g'").replace(/[şș]/g, "sh").replace(/ç/g, "ch")
			.replace(new RegExp("[" + APOS + "]", "g"), "'");
	}

	// normalizeNewToOld(word)ning dastlabki n belgisiga mos keladigan asl so'z uzunligi
	function sourceLengthForNormalized(word, n) {
		var count = 0, i = 0;
		while (i < word.length && count < n) {
			var c = word.charAt(i).toLowerCase();
			count += ("öğşșç".indexOf(c) !== -1) ? 2 : 1;
			i++;
		}
		return i;
	}

	// ------------------------------------------------------------------
	// Lotin ichidagi o'zgarishlar
	// ------------------------------------------------------------------
	// eski lotin -> yangi (oʻ->ö, gʻ->ğ, sh->ş, ch->ç)
	function latWordToNew(word, opts) {
		var style = getStyle(opts);
		var out = "";
		for (var i = 0; i < word.length; i++) {
			var ch = word.charAt(i);
			var lc = ch.toLowerCase();
			var nx = word.charAt(i + 1);
			var up = isUpper(ch);

			if ((lc === "o" || lc === "g") && isApos(nx)) {
				out += lc === "o" ? (up ? "Ö" : "ö") : (up ? "Ğ" : "ğ");
				i++;
			} else if (lc === "s" && isApos(nx) && word.charAt(i + 2).toLowerCase() === "h") {
				out += ch + style.tutuq + word.charAt(i + 2);
				i += 2;
			} else if (lc === "s" && nx.toLowerCase() === "h") {
				out += up ? "Ş" : "ş";
				i++;
			} else if (lc === "c" && nx.toLowerCase() === "h") {
				out += up ? "Ç" : "ç";
				i++;
			} else if (ch === "ș" || ch === "Ș") {
				out += ch === "ș" ? "ş" : "Ş";
			} else if (isApos(ch)) {
				out += style.tutuq;
			} else {
				out += ch;
			}
		}
		return out;
	}

	// yangi lotin -> eski (ö->oʻ, ğ->gʻ, ş->sh, ç->ch) va apostroflarni me'yorlash
	function latWordToOld(word, opts) {
		var style = getStyle(opts);
		var normalize = !opts || opts.normalizeApostrophes !== false;
		var out = "";
		for (var i = 0; i < word.length; i++) {
			var ch = word.charAt(i);
			var lc = ch.toLowerCase();
			var r = null;

			if (lc === "ö") r = "o" + style.okina;
			else if (lc === "ğ") r = "g" + style.okina;
			else if (lc === "ş" || lc === "ș") r = "sh";
			else if (lc === "ç") r = "ch";

			if (r !== null) {
				out += applyCaseCyr(r, word, i);
				continue;
			}

			if (normalize && isApos(ch)) {
				// o' va g' dagi apostrof — oʻkina (ʻ), qolganlari (maʼno, Isʼhoq) — tutuq (ʼ)
				var prev = word.charAt(i - 1).toLowerCase();
				out += (prev === "o" || prev === "g") ? style.okina : style.tutuq;
				continue;
			}
			out += ch;
		}
		return out;
	}

	// ------------------------------------------------------------------
	// Himoya qilinadigan so'zlar
	// ------------------------------------------------------------------
	function buildExclusionSet(opts) {
		var list = (opts && opts.exclusions) ? opts.exclusions : DEFAULT_EXCLUSIONS;
		var set = {};
		for (var i = 0; i < list.length; i++) {
			var w = String(list[i] || "").trim();
			if (w) set[w.toLowerCase()] = true;
		}
		return set;
	}

	// Lotin so'z o'zbekcha emas (inglizcha va h.k.) ekanini taxmin qiladi
	function isForeignLatin(word) {
		var letters = word.replace(new RegExp("[" + APOS + "]", "g"), "");
		if (/[^A-Za-zÖöĞğŞşÇçȘș]/.test(letters)) return true; // é, ñ, ü va h.k.
		if (/[wW]/.test(letters)) return true;
		if (/[cC](?![hH])/.test(letters)) return true;      // c faqat ch tarkibida uchraydi
		if (/^chr|ph/i.test(letters)) return true;          // o'zbekchada uchramaydigan birikmalar
		return false;
	}

	function isRoman(word) {
		return word.length > 0 && word === word.toUpperCase() && ROMAN_RE.test(word);
	}

	function hasCyr(word) { return /[\u0400-\u04FF]/.test(word); }
	function hasLat(word) { return /[A-Za-zÖöĞğŞşÇçȘș]/.test(word); }

	// ------------------------------------------------------------------
	// Asosiy funksiya
	// ------------------------------------------------------------------
	function convertSegment(text, target, opts, excl) {
		var tokens = tokenize(text);
		var out = "";
		for (var t = 0; t < tokens.length; t++) {
			var tok = tokens[t];
			if (!tok.w) { out += tok.t; continue; }
			var w = tok.t;
			var lw = w.toLowerCase().replace(new RegExp("[" + APOS + "]", "g"), "'");

			if (excl[w.toLowerCase()] || excl[lw]) { out += w; continue; }

			if (target === "cyr") {
				if (hasLat(w) && !hasCyr(w) && !isForeignLatin(w) && !isRoman(w))
					w = latWordToCyr(w, opts);
			} else {
				if (hasCyr(w)) {
					w = cyrWordToLat(w, opts);
					if (target === "new") w = latWordToNew(w, opts);
				} else if (hasLat(w) && !isForeignLatin(w) && !isRoman(w)) {
					w = (target === "new") ? latWordToNew(w, opts) : latWordToOld(w, opts);
				}
			}
			out += w;
		}
		return out;
	}

	function convert(text, target, opts) {
		if (!text) return text;
		opts = opts || {};
		var excl = buildExclusionSet(opts);

		// URL va e-pochta manzillari o'zgartirilmaydi
		var out = "", last = 0, m;
		PROTECT_RE.lastIndex = 0;
		while ((m = PROTECT_RE.exec(text)) !== null) {
			out += convertSegment(text.substring(last, m.index), target, opts, excl);
			out += m[0];
			last = m.index + m[0].length;
		}
		out += convertSegment(text.substring(last), target, opts, excl);
		return out;
	}

	// Matn asosan qaysi yozuvda ekanini aniqlaydi: "cyr" | "lat" | "new" | null
	function detectScript(text) {
		var cyr = 0, lat = 0, neu = 0;
		for (var i = 0; i < text.length; i++) {
			var ch = text.charAt(i);
			if (/[\u0400-\u04FF]/.test(ch)) cyr++;
			else if (/[ÖöĞğŞşÇçȘș]/.test(ch)) { neu++; lat++; }
			else if (/[A-Za-z]/.test(ch)) lat++;
		}
		if (!cyr && !lat) return null;
		if (cyr >= lat) return "cyr";
		return neu > 0 ? "new" : "lat";
	}

	// Avtomatik yo'nalish: kirill -> lotin (yoki yangi), lotin -> kirill
	function autoTarget(text, latinTarget) {
		var s = detectScript(text);
		if (s === "cyr") return latinTarget === "new" ? "new" : "lat";
		if (s === "lat" || s === "new") return "cyr";
		return null;
	}

	return {
		convert: convert,
		detectScript: detectScript,
		autoTarget: autoTarget,
		tokenize: tokenize,
		DEFAULT_EXCLUSIONS: DEFAULT_EXCLUSIONS.slice(),
		APOS_STYLES: APOS_STYLES,
		version: "1.0.1"
	};
});
