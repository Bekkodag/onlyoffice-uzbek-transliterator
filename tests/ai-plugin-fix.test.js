"use strict";
/*
 * tools/ai-plugin-fix testlari. Soxta plagin papkalarida ishlaydi.
 * Ikkala variant ham sinanadi: fix-ai-plugin.sh (bash + perl) va
 * fix-ai-plugin.ps1 (PowerShell). Kompyuterda qaysi biri bo'lsa, o'shasi.
 * Majburiy qilish: AI_FIX_IMPL=bash | pwsh | powershell (yo'q bo'lsa xato).
 */
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const TOOLS = path.join(__dirname, "..", "tools", "ai-plugin-fix");
const GUID = "{9DC93CDB-B576-4F0C-B55E-FCC9C48DD007}";
const EXCERPT = fs.readFileSync(path.join(__dirname, "fixtures", "ai-plugin-3.3.1-excerpt.js"), "utf8");

// Plagindagi oqim o'quvchisining qisqa nusxasi: xatoli va rasman tuzatilgan.
const BUGGY = "function read(s){let a='',r=!1;for(const p of s){for(const m of p.choices){if(r)break;const y=m.delta;" +
	"if(m.finish_reason){r=!0;break}if(y.args)a+=y.args}if(r)return a}return a}module.exports=read;";
const OFFICIAL = "function read(s){let a='',r=!1;for(const p of s){for(let m of p.choices??[]){if(r)break;let y=m.delta??{};" +
	"if(y.args)a+=y.args;if(m.finish_reason){r=!0;break}}if(r)return a}return a}module.exports=read;";
// UTF-8 belgilar va Windows qator oxirlari baytma-bayt saqlanishi kerak.
const UNICODE = "/* Ўзбек ö ğ ş ç — “test” */\r\n";

// Oxirgi `"}` finish_reason bilan bitta bo'lakda keladi.
const stream = [
	{ choices: [{ delta: { args: '{"topic":"Toshkent' }, finish_reason: null }] },
	{ choices: [{ delta: { args: '"}' }, finish_reason: "tool_calls" }] },
];

function has(cmd, args) {
	const r = spawnSync(cmd, args, { encoding: "utf8" });
	return r.status === 0;
}

const impls = [];
const want = process.env.AI_FIX_IMPL;
if ((!want || want === "bash") && has("bash", ["-c", "command -v perl"]))
	impls.push({
		name: "bash",
		cmd: (args) => ["bash", [path.join(TOOLS, "fix-ai-plugin.sh"), ...args]],
		flag: { check: "--check", restore: "--restore", dir: "--dir", backups: "--backups" },
	});
if ((!want || want === "pwsh") && has("pwsh", ["-NoProfile", "-Command", "exit 0"]))
	impls.push({
		name: "pwsh",
		cmd: (args) => ["pwsh", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(TOOLS, "fix-ai-plugin.ps1"), ...args]],
		flag: { check: "-Check", restore: "-Restore", dir: "-Dir", backups: "-Backups" },
	});
// Windows'dagi o'rnatilgan PowerShell 5.1 (oddiy foydalanuvchida aynan shu bo'ladi)
if (process.platform === "win32" && (!want || want === "powershell") && has("powershell", ["-NoProfile", "-Command", "exit 0"]))
	impls.push({
		name: "powershell",
		cmd: (args) => ["powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(TOOLS, "fix-ai-plugin.ps1"), ...args]],
		flag: { check: "-Check", restore: "-Restore", dir: "-Dir", backups: "-Backups" },
	});
if (want && !impls.length) throw new Error(`AI_FIX_IMPL=${want}: topilmadi`);
if (!impls.length) throw new Error("na bash+perl, na pwsh topildi");

for (const impl of impls) {
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ai fix "));
	let n = 0;
	function plugin(files, guid = GUID, parent) {
		const dir = path.join(parent || path.join(tmp, "p" + ++n), GUID);
		fs.mkdirSync(path.join(dir, "chunks"), { recursive: true });
		fs.writeFileSync(path.join(dir, "config.json"), JSON.stringify({ guid: "asc." + guid, version: "3.3.1" }));
		for (const f in files) fs.writeFileSync(path.join(dir, "chunks", f), files[f]);
		return dir;
	}
	const backups = path.join(tmp, "backups");
	const F = impl.flag;
	const run = (dir, opts = {}) => {
		const args = [];
		if (dir) args.push(F.dir, dir);
		args.push(F.backups, backups);
		if (opts.mode) args.push(F[opts.mode]);
		const [cmd, argv] = impl.cmd(args);
		const r = spawnSync(cmd, argv, { encoding: "utf8", env: Object.assign({}, process.env, opts.env || {}) });
		return { code: r.status, out: (r.stdout || "") + (r.stderr || "") };
	};
	const text = (dir, f) => fs.readFileSync(path.join(dir, "chunks", f), "latin1");
	// require keshni haqiqiy yo'l bo'yicha saqlaydi (macOS: /var -> /private/var)
	const load = (dir, f) => { const p = fs.realpathSync(path.join(dir, "chunks", f)); delete require.cache[p]; return require(p); };
	const ok = (r, code, msg) => assert.strictEqual(r.code, code, `[${impl.name}] ${msg}\n${r.out}`);

	try {
		// Xatoli plagin: --check yozmaydi, tuzatish ishlaydi, --restore aynan qaytaradi
		let d = plugin({ "a.js": UNICODE + BUGGY });
		assert.strictEqual(load(d, "a.js")(stream), '{"topic":"Toshkent');
		const orig = text(d, "a.js");
		ok(run(d, { mode: "check" }), 3, "check xatoni ko'rsatishi kerak");
		assert.strictEqual(text(d, "a.js"), orig);
		assert.ok(!fs.existsSync(backups), "check zaxira olmasligi kerak");
		ok(run(d), 0, "tuzatish");
		assert.strictEqual(load(d, "a.js")(stream), '{"topic":"Toshkent"}');
		assert.ok(text(d, "a.js").startsWith(Buffer.from(UNICODE).toString("latin1")), `[${impl.name}] UTF-8 buzildi`);
		assert.strictEqual(fs.readdirSync(backups).length, 1);
		ok(run(d, { mode: "check" }), 0, "tuzatilgandan keyin check");
		// Qayta ishga tushirish hech narsani o'zgartirmaydi
		const once = text(d, "a.js");
		ok(run(d), 0, "qayta tuzatish");
		assert.strictEqual(text(d, "a.js"), once);
		assert.strictEqual(fs.readdirSync(backups).length, 1);
		ok(run(d, { mode: "restore" }), 0, "restore");
		assert.strictEqual(text(d, "a.js"), orig, `[${impl.name}] restore aynan qaytarmadi`);

		// Haqiqiy 3.3.1 kodidan parcha: faqat kerakli sikl tanilishi kerak
		d = plugin({ "index.js": EXCERPT });
		ok(run(d, { mode: "check" }), 3, "haqiqiy parcha");
		ok(run(d), 0, "haqiqiy parchani tuzatish");
		assert.ok(text(d, "index.js").includes("for(const m of p.choices.flatMap("));
		assert.ok(text(d, "index.js").includes("for(const r of t.choices){"), "boshqa siklga tegilmasligi kerak");
		ok(run(d, { mode: "restore" }), 0, "haqiqiy parchani qaytarish");
		assert.strictEqual(text(d, "index.js"), EXCERPT);

		// Rasman tuzatilgan plaginga tegilmaydi
		d = plugin({ "a.js": OFFICIAL });
		ok(run(d), 0, "rasman tuzatilgan");
		assert.strictEqual(text(d, "a.js"), OFFICIAL);

		// Notanish holatlar: to'xtaydi va hech narsa yozmaydi
		d = plugin({ "a.js": BUGGY, "b.js": BUGGY });
		ok(run(d), 1, "ikki faylda xato");
		assert.strictEqual(text(d, "a.js"), BUGGY);
		ok(run(plugin({})), 0, "AI Chat oqim kodi yo'q (eski versiya)");
		ok(run(plugin({ "a.js": BUGGY }, "{BOSHQA}")), 1, "boshqa plagin");
		ok(run(path.join(tmp, "yoq")), 1, "papka yo'q");

		// Avtomatik topish: foydalanuvchi papkasidagi nusxa (HOME o'zgartiriladi)
		const home = path.join(tmp, "home");
		let base;
		if (process.platform === "win32") base = path.join(home, "AppData", "Local", "ONLYOFFICE", "DesktopEditors", "data", "sdkjs-plugins");
		else if (process.platform === "darwin") base = path.join(home, "Library", "Application Support", "asc.onlyoffice.ONLYOFFICE", "data", "addon", "sdkjs-plugins");
		else base = path.join(home, ".local", "share", "onlyoffice", "desktopeditors", "sdkjs-plugins");
		const env = { HOME: home, USERPROFILE: home, XDG_DATA_HOME: path.join(home, ".local", "share"), LOCALAPPDATA: path.join(home, "AppData", "Local"), APPDATA: path.join(home, "AppData", "Roaming") };
		const r0 = run(null, { env, mode: "check" });
		ok(r0, 0, "plagin yo'q bo'lsa ham xato emas");
		assert.ok(/topilmadi/.test(r0.out));
		d = plugin({ "a.js": BUGGY }, GUID, base);
		ok(run(null, { env, mode: "check" }), 3, "avtomatik topish");
		ok(run(null, { env }), 0, "avtomatik tuzatish");
		assert.strictEqual(load(d, "a.js")(stream), '{"topic":"Toshkent"}');

		console.log(`AI plagin tuzatish skripti (${impl.name}): hamma test o'tdi`);
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true });
	}
}
