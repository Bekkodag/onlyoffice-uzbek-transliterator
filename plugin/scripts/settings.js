/*
 * UzTranslit — sozlamalar va konvertor oynasi.
 */
(function (window, undefined) {
	"use strict";

	var T, Store, settings;
	var $ = function (sel) { return document.querySelector(sel); };
	var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

	function flash(id, text) {
		var el = $(id);
		if (!el) return;
		el.textContent = text;
		clearTimeout(el._t);
		el._t = setTimeout(function () { el.textContent = ""; }, 2500);
	}

	function persist() {
		Store.save(settings);
		try { window.Asc.plugin.sendToPlugin("onSettingsChanged", {}); } catch (e) { }
	}

	// ---------------- Yorliqlar ----------------
	function showTab(name) {
		$$(".tab").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-tab") === name); });
		$$(".panel").forEach(function (p) { p.classList.toggle("active", p.getAttribute("data-panel") === name); });
		if (name === "convert") $("#src").focus();
	}

	// ---------------- Konvertor ----------------
	function currentTarget() {
		var r = document.querySelector('input[name="target"]:checked');
		return r ? r.value : "lat";
	}

	var SCRIPT_NAMES = { cyr: "kirill", lat: "lotin", new: "yangi lotin" };

	function updateOutput() {
		var src = $("#src").value;
		var target = currentTarget();
		var detected = T.detectScript(src);
		$("#detected").textContent = detected ? "Aniqlandi: " + SCRIPT_NAMES[detected] : "";
		if (target === "auto") target = T.autoTarget(src, settings.autoLatinTarget) || "cyr";
		$("#dst").value = T.convert(src, target, Store.engineOptions(settings));
	}

	function copyOutput() {
		var dst = $("#dst");
		var text = dst.value;
		if (!text) return;
		var done = function () { flash("#status", "Nusxa olindi"); };
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(text).then(done, function () {
				dst.select(); document.execCommand("copy"); done();
			});
		} else {
			dst.select(); document.execCommand("copy"); done();
		}
	}

	function insertOutput() {
		var text = $("#dst").value;
		if (!text) return;
		window.Asc.plugin.executeMethod("PasteText", [text], function () {
			flash("#status", "Hujjatga qo'yildi");
		});
	}

	// ---------------- Tezkor tugmalar ----------------
	function renderHotkeys() {
		var table = $("#hotkeys");
		table.innerHTML = "";
		Store.ACTIONS.forEach(function (action) {
			var tr = document.createElement("tr");
			var td1 = document.createElement("td");
			td1.textContent = Store.ACTION_NAMES[action];
			var td2 = document.createElement("td");
			var input = document.createElement("input");
			input.className = "form-control";
			input.readOnly = true;
			input.value = Store.hotkeyToString(settings.hotkeys[action]);
			input.title = "Bosing va yangi kombinatsiyani kiriting. Esc — bekor qilish";
			input.addEventListener("focus", function () {
				input.classList.add("recording");
				input.value = "Kombinatsiyani bosing…";
			});
			input.addEventListener("blur", function () {
				input.classList.remove("recording");
				input.value = Store.hotkeyToString(settings.hotkeys[action]);
			});
			input.addEventListener("keydown", function (e) {
				e.preventDefault();
				e.stopPropagation();
				if (e.code === "Escape") { input.blur(); return; }
				var h = Store.hotkeyFromEvent(e);
				if (!h) return;
				// boshqa amal bilan to'qnashuvni tekshiramiz
				var clash = Store.ACTIONS.filter(function (a) {
					return a !== action && Store.matches(settings.hotkeys[a], {
						code: h.code, ctrlKey: h.ctrl, altKey: h.alt, shiftKey: h.shift, metaKey: h.meta
					});
				})[0];
				if (clash) settings.hotkeys[clash] = null;
				settings.hotkeys[action] = h;
				persist();
				input.blur();
				renderHotkeys();
				flash("#status2", clash ? "Saqlandi (\"" + Store.ACTION_NAMES[clash] + "\" dan olib tashlandi)" : "Saqlandi");
			});
			td2.appendChild(input);
			var td3 = document.createElement("td");
			var clear = document.createElement("button");
			clear.className = "clear";
			clear.textContent = "✕";
			clear.title = "O'chirish";
			clear.addEventListener("click", function () {
				settings.hotkeys[action] = null;
				persist();
				renderHotkeys();
			});
			td3.appendChild(clear);
			tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3);
			table.appendChild(tr);
		});
	}

	// ---------------- Sozlamalar ----------------
	function renderSettings() {
		$("#hotkeysEnabled").checked = !!settings.hotkeysEnabled;
		$$('input[name="apos"]').forEach(function (r) { r.checked = r.value === settings.apostrophe; });
		$("#normalize").checked = !!settings.normalizeApostrophes;
		$("#autoLatin").value = settings.autoLatinTarget;
		renderHotkeys();
		$("#exclusions").value = (settings.exclusions || []).join("\n");
		$("#customDict").value = (settings.customDict || []).map(function (e) { return e.lat + " = " + e.cyr; }).join("\n");
	}

	function parseDict(text) {
		var out = [], bad = 0;
		text.split(/\r?\n/).forEach(function (line) {
			line = line.trim();
			if (!line || line.charAt(0) === "#") return;
			var m = line.split(/\s*[=→]\s*/);
			if (m.length !== 2 || !m[0] || !m[1]) { bad++; return; }
			out.push({ lat: m[0], cyr: m[1].toLowerCase() });
		});
		return { list: out, bad: bad };
	}

	function bind() {
		$$(".tab").forEach(function (b) {
			b.addEventListener("click", function () { showTab(b.getAttribute("data-tab")); });
		});

		$("#src").addEventListener("input", updateOutput);
		$$('input[name="target"]').forEach(function (r) { r.addEventListener("change", updateOutput); });
		$("#btnCopy").addEventListener("click", copyOutput);
		$("#btnInsert").addEventListener("click", insertOutput);
		$("#btnSwap").addEventListener("click", function () {
			$("#src").value = $("#dst").value;
			var t = currentTarget();
			var next = t === "cyr" ? "lat" : (t === "auto" ? "auto" : "cyr");
			var r = document.querySelector('input[name="target"][value="' + next + '"]');
			if (r) r.checked = true;
			updateOutput();
		});

		$("#hotkeysEnabled").addEventListener("change", function (e) {
			settings.hotkeysEnabled = e.target.checked; persist(); flash("#status2", "Saqlandi");
		});
		$$('input[name="apos"]').forEach(function (r) {
			r.addEventListener("change", function () {
				settings.apostrophe = r.value; persist(); updateOutput(); flash("#status2", "Saqlandi");
			});
		});
		$("#normalize").addEventListener("change", function (e) {
			settings.normalizeApostrophes = e.target.checked; persist(); updateOutput(); flash("#status2", "Saqlandi");
		});
		$("#autoLatin").addEventListener("change", function (e) {
			settings.autoLatinTarget = e.target.value; persist(); updateOutput(); flash("#status2", "Saqlandi");
		});
		$("#btnReset").addEventListener("click", function () {
			settings = Store.reset();
			persist();
			renderSettings();
			updateOutput();
			flash("#status2", "Standart sozlamalar tiklandi");
		});

		$("#btnSaveDict").addEventListener("click", function () {
			settings.exclusions = $("#exclusions").value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
			var parsed = parseDict($("#customDict").value);
			settings.customDict = parsed.list;
			persist();
			updateOutput();
			flash("#status3", parsed.bad ? "Saqlandi. " + parsed.bad + " ta qator noto'g'ri (lotin = kirill bo'lishi kerak)" : "Saqlandi");
		});
	}

	function start() {
		T = window.UzTranslit;
		Store = window.UzStore;
		settings = Store.load();
		bind();
		renderSettings();
		var m = /[?&]tab=([a-z]+)/.exec(window.location.search);
		showTab(m ? m[1] : "convert");
		updateOutput();
	}

	var started = false;
	function startOnce() {
		if (started) return;
		started = true;
		start();
	}

	if (window.Asc && window.Asc.plugin) {
		window.Asc.plugin.init = function () {
			startOnce();
			// tanlangan matnni konvertorga olib kelamiz
			window.Asc.plugin.executeMethod("GetSelectedText", [{ Numbering: false, Math: false, ParaSeparator: "\n", TabSymbol: "\t", NewLineSeparator: "\n" }], function (text) {
				if (text && !$("#src").value) {
					$("#src").value = String(text).replace(/\n$/, "");
					updateOutput();
				}
			});
		};
		window.Asc.plugin.onThemeChanged = function (theme) {
			window.Asc.plugin.onThemeChangedBase && window.Asc.plugin.onThemeChangedBase(theme);
		};
		window.Asc.plugin.button = function () { };
	}
	// brauzerda alohida ochilganda (sinov uchun) ham ishlasin
	document.addEventListener("DOMContentLoaded", function () {
		setTimeout(function () { if (!started && !(window.Asc && window.Asc.plugin && window.Asc.plugin.windowID)) startOnce(); }, 300);
	});
	window.addEventListener("load", function () {
		setTimeout(startOnce, 1500);
	});
})(window, undefined);
