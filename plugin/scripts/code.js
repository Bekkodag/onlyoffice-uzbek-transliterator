/*
 * UzTranslit — ONLYOFFICE uchun o'zbek tili transliteratsiya plagini (fon qismi).
 *
 * Imkoniyatlar:
 *  - "O'zbekcha" yorlig'i (tab) asboblar panelida: Kirillga / Lotinga / Yangi alifbo / Avto / Sozlamalar
 *  - O'ng tugma (kontekst) menyusi
 *  - Tezkor tugmalar (standart: ⌃⌥K, ⌃⌥L, ⌃⌥Y, ⌃⌥T; Windows'da Ctrl+Alt+...)
 *  - Matn hujjatlari va taqdimotlarda formatlash (shrift, qalinlik, rang) saqlanadi
 *  - Jadvallarda formulali kataklar o'zgartirilmaydi
 */
(function (window, undefined) {
	"use strict";

	var T = window.UzTranslit;
	var Store = window.UzStore;
	var plugin = window.Asc.plugin;

	var settings = Store.load();
	var busy = false;
	var settingsWindow = null;
	var hotkeyTargets = [];

	// GetSelectedText va ReplaceTextSmart bir xil ajratgichlarni ishlatishi shart:
	// har bir paragraf "\n" bilan tugaydi, tab — "\t", qator ko'chirish (Shift+Enter) — "\u000B".
	var NL = "\u000B";
	var SELECTED_TEXT_OPTIONS = {
		Numbering: false,
		Math: false,
		ParaSeparator: "\n",
		TableCellSeparator: "\n",
		TableRowSeparator: "\n",
		TabSymbol: "\t",
		NewLineSeparator: NL
	};

	// ------------------------------------------------------------------
	// Yordamchilar
	// ------------------------------------------------------------------
	function exec(name, args) {
		return new Promise(function (resolve) {
			plugin.executeMethod(name, args || [], function (res) { resolve(res); });
		});
	}

	function command(fn, isCalc) {
		return new Promise(function (resolve) {
			plugin.callCommand(fn, false, isCalc !== false, function (res) { resolve(res); });
		});
	}

	function editorType() {
		var info = plugin.info || {};
		if (info.editorSubType === "pdf") return "pdf";
		return info.editorType || "word";
	}

	function engineOptions() {
		return Store.engineOptions(settings);
	}

	function resolveTarget(target, sampleText) {
		if (target !== "auto") return target;
		return T.autoTarget(sampleText || "", settings.autoLatinTarget);
	}

	// ------------------------------------------------------------------
	// Matn hujjati va taqdimot
	// ------------------------------------------------------------------
	// Belgilangan matnni o'giradi. Belgilash bo'lmasa false qaytaradi.
	async function convertSelectedText(target) {
		var text = await exec("GetSelectedText", [SELECTED_TEXT_OPTIONS]);
		if (!text) return false;

		var paragraphs = String(text).split("\n");
		if (text.charAt(text.length - 1) === "\n")
			paragraphs.pop();

		var t = resolveTarget(target, text);
		if (!t) return true;

		var opts = engineOptions();
		var changed = false;
		var result = paragraphs.map(function (p) {
			var c = T.convert(p, t, opts);
			if (c !== p) changed = true;
			return c;
		});

		if (changed)
			await exec("ReplaceTextSmart", [result, "\t", NL]);
		return true;
	}

	async function convertTextSelection(target, scope) {
		var type = editorType();

		if (scope === "document" && type === "word") {
			// butun hujjatni belgilaymiz, keyin belgilangan matn kabi ishlaymiz
			await command(function () {
				var range = Api.GetDocument().GetRange();
				if (range) range.Select();
			}, false);
		}

		if (await convertSelectedText(target)) return;

		// Belgilash yo'q
		if (type === "slide") {
			await convertSlideWithoutSelection(target);
			return;
		}
		if (type !== "word") return;

		// Matn hujjati: kursor turgan so'zni o'giramiz
		var word = await exec("GetCurrentWord");
		if (!word) return;
		var t1 = resolveTarget(target, word);
		if (!t1) return;
		var conv = T.convert(word, t1, engineOptions());
		if (conv !== word)
			await exec("ReplaceCurrentWord", [conv]);
	}

	// ------------------------------------------------------------------
	// Taqdimot: belgilash bo'lmaganda
	// ------------------------------------------------------------------
	// Taqdimot muharririda GetCurrentWord/ReplaceCurrentWord ishlamaydi, shuning uchun
	// Builder API (ONLYOFFICE 8.3+: Api.GetSelection) orqali kerakli matnni o'zimiz
	// belgilaymiz va odatdagi «belgilangan matn» yo'li bilan (formatlashni saqlab) almashtiramiz.
	//  - kursor matn ichida turgan bo'lsa — kursordagi so'z;
	//  - bir yoki bir nechta shakl (matn bloki, jadval) tashqaridan tanlangan bo'lsa — ulardagi butun matn.
	var WORD_APOS = "'\u02BB\u02BC`\u2018\u2019\u00B4\u02B9\u2032\u02BD";

	function isWordChar(ch) {
		return !!ch && /[\p{L}\p{M}\p{N}]/u.test(ch);
	}

	// matn ichidagi kursor joyiga (offset) qarab so'z chegaralarini topadi: [boshi, oxiri)
	function wordBoundsAt(text, offset) {
		function inWord(i) {
			var ch = text.charAt(i);
			if (isWordChar(ch)) return true;
			// oʻ, gʻ va tutuq belgisi so'z ichida bo'lsa — so'zning qismi
			return WORD_APOS.indexOf(ch) !== -1 && ch !== "" && isWordChar(text.charAt(i - 1)) && isWordChar(text.charAt(i + 1));
		}
		var s = Math.max(0, Math.min(offset, text.length)), e = s;
		while (s > 0 && inWord(s - 1)) s--;
		while (e < text.length && inWord(e)) e++;
		return [s, e];
	}

	async function convertSlideWithoutSelection(target) {
		var info = await command(function () {
			if (typeof Api.GetSelection !== "function") return null;
			var sel = Api.GetSelection();
			if (!sel) return null;
			var type = sel.GetType();
			if (type === "text") {
				var r = sel.GetTextRange();
				var paras = r ? r.GetAllParagraphs() : null;
				if (!paras || !paras.length) return null;
				var pr = paras[0].GetRange();
				return { type: "text", text: pr.GetText(), offset: r.GetStartPos() - pr.GetStartPos() };
			}
			if (type === "shapes") {
				var ids = [];
				var shapes = sel.GetShapes() || [];
				for (var i = 0; i < shapes.length; i++) {
					var d = shapes[i];
					if (d && (typeof d.HasTextContent !== "function" || d.HasTextContent()))
						ids.push(d.GetInternalId());
				}
				return { type: "shapes", ids: ids };
			}
			return { type: type };
		}, false);

		if (!info) return;

		if (info.type === "text") {
			var text = String(info.text || "").replace(/[\r\n]+$/, "");
			var b = wordBoundsAt(text, info.offset);
			if (b[0] === b[1]) return;
			var word = text.slice(b[0], b[1]);
			var t = resolveTarget(target, word);
			if (!t) return;
			var conv = T.convert(word, t, engineOptions());
			if (conv === word) return;

			window.Asc.scope.uzWord = b;
			await command(function () {
				var r = Api.GetSelection().GetTextRange();
				var p = r.GetAllParagraphs()[0];
				p.GetRange(Asc.scope.uzWord[0], Asc.scope.uzWord[1]).Select();
			}, false);
			await convertSelectedText(t);
			// matn hujjatidagidek: belgilashni olib, kursorni so'z oxiriga qo'yamiz
			window.Asc.scope.uzCaret = b[0] + conv.length;
			await command(function () {
				var r = Api.GetSelection().GetTextRange();
				var p = r.GetAllParagraphs()[0];
				p.GetRange(Asc.scope.uzCaret, Asc.scope.uzCaret).Select();
			}, false);
			return;
		}

		if (info.type === "shapes" && info.ids && info.ids.length) {
			for (var i = 0; i < info.ids.length; i++) {
				window.Asc.scope.uzShapeId = info.ids[i];
				await command(function () {
					var d = Api.GetByInternalId(Asc.scope.uzShapeId);
					var r = d && d.GetTextRange ? d.GetTextRange() : null;
					if (r) r.Select();
				}, false);
				await convertSelectedText(target);
			}
		}
	}

	// ------------------------------------------------------------------
	// Elektron jadval
	// ------------------------------------------------------------------
	function isPlainTextValue(v) {
		if (typeof v !== "string" || v === "") return false;
		if (v.charAt(0) === "=") return false;                              // formula
		if (/^[-+]?\d+([.,]\d+)?(e[-+]?\d+)?%?$/i.test(v.trim())) return false; // son
		if (/^(TRUE|FALSE)$/i.test(v)) return false;                         // mantiqiy qiymat
		if (/^#[A-Z0-9\/!?]+$/.test(v)) return false;                        // xato qiymati (#N/A)
		return true;
	}

	async function convertCells(target, scope) {
		window.Asc.scope.uzWhole = (scope === "document");
		var cells = await command(function () {
			var ws = Api.GetActiveSheet();
			var range = Asc.scope.uzWhole ? ws.GetUsedRange() : ws.GetSelection();
			var res = [];
			if (!range) return res;
			range.ForEach(function (cell) {
				var f = cell.GetFormula();
				if (typeof f !== "string" || f === "" || f.charAt(0) === "=") return;
				res.push([cell.GetRow(), cell.GetCol(), f]);
			});
			return res;
		}, false);

		if (!cells || !cells.length) return;
		cells = cells.filter(function (c) { return isPlainTextValue(c[2]); });
		if (!cells.length) return;

		var t = resolveTarget(target, cells.map(function (c) { return c[2]; }).join(" "));
		if (!t) return;

		var opts = engineOptions();
		var updates = [];
		cells.forEach(function (c) {
			var v = T.convert(c[2], t, opts);
			if (v !== c[2]) updates.push([c[0], c[1], v]);
		});
		if (!updates.length) return;

		window.Asc.scope.uzUpdates = updates;
		await command(function () {
			var ws = Api.GetActiveSheet();
			var u = Asc.scope.uzUpdates;
			for (var i = 0; i < u.length; i++)
				ws.GetRangeByNumber(u[i][0] - 1, u[i][1] - 1).SetValue(u[i][2]);
		}, true);
	}

	// ------------------------------------------------------------------
	// Umumiy ishga tushirish
	// ------------------------------------------------------------------
	async function run(target, scope) {
		if (busy) return;
		busy = true;
		try {
			settings = Store.load();
			if (editorType() === "cell")
				await convertCells(target, scope || "selection");
			else
				await convertTextSelection(target, scope || "selection");
		} catch (e) {
			console.error("[UzTranslit]", e);
		} finally {
			busy = false;
		}
	}

	// ------------------------------------------------------------------
	// Sozlamalar oynasi
	// ------------------------------------------------------------------
	function openSettings(tab) {
		if (settingsWindow) {
			settingsWindow.activate && settingsWindow.activate(true);
			return;
		}
		settingsWindow = new window.Asc.PluginWindow();
		settingsWindow.attachEvent("onSettingsChanged", function () {
			settings = Store.load();
			refreshToolbar();
		});
		settingsWindow.attachEvent("onCloseRequest", function () {
			closeSettings();
		});
		settingsWindow.show({
			url: "settings.html" + (tab ? "?tab=" + encodeURIComponent(tab) : ""),
			description: "O‘zbek transliterator",
			isVisual: true,
			isModal: true,
			EditorsSupport: ["word", "cell", "slide"],
			size: [620, 560],
			buttons: [{ text: "Yopish", primary: true }]
		});
	}

	function closeSettings() {
		if (!settingsWindow) return;
		settingsWindow.close();
		settingsWindow = null;
		settings = Store.load();
		refreshToolbar();
	}

	plugin.button = function (id, windowId) {
		if (settingsWindow && windowId === settingsWindow.id) {
			closeSettings();
			return;
		}
		if (windowId) {
			plugin.executeMethod("CloseWindow", [windowId]);
			return;
		}
	};

	// ------------------------------------------------------------------
	// Asboblar paneli (toolbar)
	// ------------------------------------------------------------------
	function icon(name) {
		return "resources/icons/%theme-type%(light|dark)/" + name + "%scale%(default).png";
	}

	function hint(action) {
		var h = settings.hotkeysEnabled ? Store.hotkeyToString(settings.hotkeys[action]) : "";
		return h && h !== "—" ? " (" + h + ")" : "";
	}

	function toolbarItems() {
		var isWordOrCell = editorType() === "word" || editorType() === "cell";
		var docLabel = editorType() === "cell" ? "Butun varaqni" : "Butun hujjatni";

		function docMenu(action, label) {
			if (!isWordOrCell) return undefined;
			return [
				{ id: "uzt_" + action + "_sel", text: "Belgilangan matnni " + label },
				{ id: "uzt_" + action + "_doc", text: docLabel + " " + label }
			];
		}

		var items = [
			{
				id: "uzt_cyr", type: "big-button", text: "Kirillga", icons: icon("cyr"),
				hint: "Lotin → Kirill" + hint("cyr"), lockInViewMode: true,
				split: isWordOrCell, items: docMenu("cyr", "kirillga")
			},
			{
				id: "uzt_lat", type: "big-button", text: "Lotinga", icons: icon("lat"),
				hint: "Kirill → Lotin (amaldagi alifbo: oʻ, gʻ, sh, ch)" + hint("lat"), lockInViewMode: true,
				split: isWordOrCell, items: docMenu("lat", "lotinga")
			},
			{
				id: "uzt_new", type: "big-button", text: "Yangi alifbo", icons: icon("new"),
				hint: "Yangi lotin alifbosiga (ö, ğ, ş, ç)" + hint("new"), lockInViewMode: true,
				split: isWordOrCell, items: docMenu("new", "yangi alifboga")
			},
			{
				id: "uzt_auto", type: "big-button", text: "Avto", icons: icon("auto"),
				hint: "Yozuvni avtomatik aniqlab almashtirish: Kirill ⇄ Lotin" + hint("auto"), lockInViewMode: true,
				separator: true
			},
			{
				id: "uzt_settings", type: "big-button", text: "Sozlamalar", icons: icon("settings"),
				hint: "Konvertor oynasi, tezkor tugmalar, lug'at", lockInViewMode: false,
				separator: true
			}
		];

		items.forEach(function (it) { if (!it.items) { delete it.items; delete it.split; } });
		return items;
	}

	function toolbarStructure() {
		return {
			guid: plugin.guid,
			tabs: [{ id: "uzt_tab", text: "O'zbekcha", items: toolbarItems() }]
		};
	}

	function registerToolbar() {
		plugin.executeMethod("AddToolbarMenuItem", [toolbarStructure()]);
	}

	function refreshToolbar() {
		plugin.executeMethod("UpdateToolbarMenuItem", [toolbarStructure()]);
	}

	function bindClicks() {
		var map = {
			uzt_cyr: ["cyr", "selection"], uzt_lat: ["lat", "selection"], uzt_new: ["new", "selection"],
			uzt_auto: ["auto", "selection"],
			uzt_cyr_sel: ["cyr", "selection"], uzt_lat_sel: ["lat", "selection"], uzt_new_sel: ["new", "selection"],
			uzt_cyr_doc: ["cyr", "document"], uzt_lat_doc: ["lat", "document"], uzt_new_doc: ["new", "document"],
			// kontekst menyusi
			uztc_cyr: ["cyr", "selection"], uztc_lat: ["lat", "selection"], uztc_new: ["new", "selection"],
			uztc_auto: ["auto", "selection"]
		};
		Object.keys(map).forEach(function (id) {
			var handler = function () { run(map[id][0], map[id][1]); };
			plugin.attachToolbarMenuClickEvent(id, handler);
			plugin.attachContextMenuClickEvent(id, handler);
		});
		plugin.attachToolbarMenuClickEvent("uzt_settings", function () { openSettings(); });
		plugin.attachContextMenuClickEvent("uztc_settings", function () { openSettings(); });
	}

	// ------------------------------------------------------------------
	// Kontekst menyusi
	// ------------------------------------------------------------------
	function onContextMenuShow(options) {
		var type = options && options.type;
		var show = !!type && ["Image", "OleObject", "Chart", "Header", "Footer"].indexOf(type) === -1;
		if (!show) {
			plugin.executeMethod("AddContextMenuItem", [{ guid: plugin.guid, items: [] }]);
			return;
		}
		plugin.executeMethod("AddContextMenuItem", [{
			guid: plugin.guid,
			items: [{
				id: "uztc_root",
				text: "O'zbekcha yozuv",
				separator: true,
				items: [
					{ id: "uztc_cyr", text: "Kirillga" + hint("cyr") },
					{ id: "uztc_lat", text: "Lotinga" + hint("lat") },
					{ id: "uztc_new", text: "Yangi alifboga (ö ğ ş ç)" + hint("new") },
					{ id: "uztc_auto", text: "Avto: Kirill ⇄ Lotin" + hint("auto") },
					{ id: "uztc_settings", text: "Sozlamalar…", separator: true }
				]
			}]
		}]);
	}

	// ------------------------------------------------------------------
	// Tezkor tugmalar
	// ------------------------------------------------------------------
	// ONLYOFFICE plaginlar uchun rasmiy tezkor tugma API'sini bermaydi. Plagin oynasi
	// tahrirlovchi bilan bir xil manbada (origin) yuklanganda, biz tahrirlovchi oynasidagi
	// klaviatura hodisalarini tinglaymiz. Bu imkoni bo'lmasa, tugmalar va menyu ishlayveradi.
	function onKeyDown(e) {
		if (!settings.hotkeysEnabled || e.repeat) return;
		for (var i = 0; i < Store.ACTIONS.length; i++) {
			var action = Store.ACTIONS[i];
			if (Store.matches(settings.hotkeys[action], e)) {
				e.preventDefault();
				e.stopPropagation();
				if (e.stopImmediatePropagation) e.stopImmediatePropagation();
				run(action, "selection");
				return;
			}
		}
	}

	function attachKeyListener(win) {
		try {
			if (!win || !win.document || hotkeyTargets.indexOf(win) !== -1) return false;
			win.addEventListener("keydown", onKeyDown, true);
			hotkeyTargets.push(win);
			return true;
		} catch (e) {
			return false; // boshqa manba (cross-origin) — ruxsat yo'q
		}
	}

	function installHotkeys() {
		var attached = 0;
		var w = window;
		// o'zimiz (plagin oynasi) va yuqoridagi barcha oynalar
		for (var depth = 0; depth < 5 && w; depth++) {
			if (attachKeyListener(w)) attached++;
			var parentWin = null;
			try { parentWin = w.parent; } catch (e) { parentWin = null; }
			if (!parentWin || parentWin === w) break;
			w = parentWin;
		}
		// tahrirlovchi ichidagi boshqa iframe'lar (masalan, matn kiritish maydoni)
		try {
			var top = hotkeyTargets[hotkeyTargets.length - 1];
			var frames = top && top.document ? top.document.querySelectorAll("iframe") : [];
			for (var i = 0; i < frames.length; i++) {
				try { if (attachKeyListener(frames[i].contentWindow)) attached++; } catch (e) { }
			}
		} catch (e) { }
		console.log("[UzTranslit] tezkor tugmalar ulandi: " + attached + " ta oynaga");
		return attached;
	}

	window.addEventListener("storage", function (e) {
		if (e.key === Store.KEY) {
			settings = Store.load();
			refreshToolbar();
		}
	});

	// ------------------------------------------------------------------
	// Ishga tushirish
	// ------------------------------------------------------------------
	var started = false;
	plugin.init = function () {
		if (started) return;
		started = true;
		settings = Store.load();
		bindClicks();
		plugin.attachEvent("onContextMenuShow", onContextMenuShow);
		registerToolbar();
		installHotkeys();
	};

	plugin.onThemeChanged = function (theme) {
		plugin.onThemeChangedBase && plugin.onThemeChangedBase(theme);
	};

	// sinov uchun
	window.UzTranslitPlugin = { run: run, openSettings: openSettings, installHotkeys: installHotkeys };

})(window, undefined);
