/*
 * UzTranslit — sozlamalarni saqlash (localStorage).
 * Fon plagini va sozlamalar oynasi bir xil manbadan (origin) yuklangani uchun
 * localStorage ular o'rtasida umumiy.
 */
(function (window) {
	"use strict";

	var KEY = "uzTranslit.settings.v1";
	var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");

	var ACTIONS = ["cyr", "lat", "new", "auto"];

	var ACTION_NAMES = {
		cyr: "Kirillga",
		lat: "Lotinga (amaldagi alifbo)",
		new: "Yangi alifboga (Ö Ğ Ş Ç)",
		auto: "Avto: Kirill ⇄ Lotin"
	};

	function defaults() {
		return {
			apostrophe: "standard",        // standard | ascii | typographic
			normalizeApostrophes: true,    // lotin matndagi o' g' ni oʻ gʻ ga keltirish
			autoLatinTarget: "lat",        // avto rejimda kirill qaysi lotinga o'girilsin: lat | new
			hotkeysEnabled: true,
			hotkeys: {
				// macOS: ⌃⌥K / ⌃⌥L / ⌃⌥Y / ⌃⌥T   Windows/Linux: Ctrl+Alt+K ...
				cyr: { ctrl: true, alt: true, shift: false, meta: false, code: "KeyK" },
				lat: { ctrl: true, alt: true, shift: false, meta: false, code: "KeyL" },
				new: { ctrl: true, alt: true, shift: false, meta: false, code: "KeyY" },
				auto: { ctrl: true, alt: true, shift: false, meta: false, code: "KeyT" }
			},
			exclusions: (window.UzTranslit ? window.UzTranslit.DEFAULT_EXCLUSIONS : []).slice(),
			customDict: []                 // [{lat:"...", cyr:"..."}]
		};
	}

	function merge(base, saved) {
		if (!saved || typeof saved !== "object") return base;
		for (var k in base) {
			if (!base.hasOwnProperty(k) || !saved.hasOwnProperty(k)) continue;
			if (k === "hotkeys") {
				for (var a in base.hotkeys)
					if (saved.hotkeys && saved.hotkeys.hasOwnProperty(a))
						base.hotkeys[a] = saved.hotkeys[a];
			} else {
				base[k] = saved[k];
			}
		}
		return base;
	}

	function load() {
		var s = null;
		try { s = JSON.parse(window.localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
		return merge(defaults(), s);
	}

	function save(settings) {
		try { window.localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { }
	}

	function reset() {
		try { window.localStorage.removeItem(KEY); } catch (e) { }
		return defaults();
	}

	var CODE_NAMES = {
		Space: "Space", Enter: "Enter", Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[",
		BracketRight: "]", Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/"
	};

	function codeName(code) {
		if (!code) return "";
		if (/^Key[A-Z]$/.test(code)) return code.slice(3);
		if (/^Digit[0-9]$/.test(code)) return code.slice(5);
		if (/^F[0-9]{1,2}$/.test(code)) return code;
		return CODE_NAMES[code] || code;
	}

	function hotkeyToString(h) {
		if (!h || !h.code) return "—";
		var parts = [];
		if (isMac) {
			if (h.ctrl) parts.push("⌃");
			if (h.alt) parts.push("⌥");
			if (h.shift) parts.push("⇧");
			if (h.meta) parts.push("⌘");
			return parts.join("") + codeName(h.code);
		}
		if (h.ctrl) parts.push("Ctrl");
		if (h.alt) parts.push("Alt");
		if (h.shift) parts.push("Shift");
		if (h.meta) parts.push("Win");
		parts.push(codeName(h.code));
		return parts.join("+");
	}

	function hotkeyFromEvent(e) {
		if (!e || !e.code || /^(Control|Alt|Shift|Meta|OS)/.test(e.code)) return null;
		if (!e.ctrlKey && !e.altKey && !e.metaKey) return null; // kamida bitta modifikator kerak
		return { ctrl: !!e.ctrlKey, alt: !!e.altKey, shift: !!e.shiftKey, meta: !!e.metaKey, code: e.code };
	}

	function matches(h, e) {
		return !!h && !!h.code && e.code === h.code &&
			!!h.ctrl === !!e.ctrlKey && !!h.alt === !!e.altKey &&
			!!h.shift === !!e.shiftKey && !!h.meta === !!e.metaKey;
	}

	// Transliteratsiya dvigateliga beriladigan parametrlar
	function engineOptions(s) {
		return {
			apostrophe: s.apostrophe,
			normalizeApostrophes: s.normalizeApostrophes,
			exclusions: s.exclusions,
			customDict: s.customDict
		};
	}

	window.UzStore = {
		KEY: KEY,
		isMac: isMac,
		ACTIONS: ACTIONS,
		ACTION_NAMES: ACTION_NAMES,
		defaults: defaults,
		load: load,
		save: save,
		reset: reset,
		hotkeyToString: hotkeyToString,
		hotkeyFromEvent: hotkeyFromEvent,
		matches: matches,
		engineOptions: engineOptions
	};
})(window);
