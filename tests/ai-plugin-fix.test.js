"use strict";
/* tools/ai-plugin-fix/fix-ai-plugin.sh testlari: soxta plagin papkasida ishlaydi. */
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const SCRIPT = path.join(__dirname, "..", "tools", "ai-plugin-fix", "fix-ai-plugin.sh");
const GUID = "{9DC93CDB-B576-4F0C-B55E-FCC9C48DD007}";

// Plagindagi oqim o'quvchisining qisqa nusxasi: xatoli va rasman tuzatilgan.
const BUGGY = "function read(s){let a='',r=!1;for(const p of s){for(const m of p.choices){if(r)break;const y=m.delta;" +
	"if(m.finish_reason){r=!0;break}if(y.args)a+=y.args}if(r)return a}return a}module.exports=read;";
const OFFICIAL = "function read(s){let a='',r=!1;for(const p of s){for(let m of p.choices??[]){if(r)break;let y=m.delta??{};" +
	"if(y.args)a+=y.args;if(m.finish_reason){r=!0;break}}if(r)return a}return a}module.exports=read;";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ai fix "));
let n = 0;
function plugin(files, guid = GUID) {
	const dir = path.join(tmp, "p" + ++n, GUID);
	fs.mkdirSync(path.join(dir, "chunks"), { recursive: true });
	fs.writeFileSync(path.join(dir, "config.json"), JSON.stringify({ guid: "asc." + guid, version: "3.3.1" }));
	for (const f in files) fs.writeFileSync(path.join(dir, "chunks", f), files[f]);
	return dir;
}
const backups = path.join(tmp, "backups");
const run = (dir, ...args) => {
	const r = spawnSync("bash", [SCRIPT, "--dir", dir, "--backups", backups, ...args], { encoding: "utf8" });
	return { code: r.status, out: r.stdout + r.stderr };
};
const text = (dir, f) => fs.readFileSync(path.join(dir, "chunks", f), "utf8");
const load = (dir, f) => { const p = path.join(dir, "chunks", f); delete require.cache[p]; return require(p); };

// Oxirgi `"}` finish_reason bilan bitta bo'lakda keladi.
const stream = [
	{ choices: [{ delta: { args: '{"topic":"Toshkent' }, finish_reason: null }] },
	{ choices: [{ delta: { args: '"}' }, finish_reason: "tool_calls" }] },
];

try {
	// Xatoli plagin: --check yozmaydi, tuzatish ishlaydi, --restore aynan qaytaradi
	let d = plugin({ "a.js": BUGGY });
	assert.strictEqual(load(d, "a.js")(stream), '{"topic":"Toshkent');
	assert.strictEqual(run(d, "--check").code, 3);
	assert.strictEqual(text(d, "a.js"), BUGGY);
	assert.ok(!fs.existsSync(backups));
	let r = run(d);
	assert.strictEqual(r.code, 0, r.out);
	assert.strictEqual(load(d, "a.js")(stream), '{"topic":"Toshkent"}');
	assert.strictEqual(fs.readdirSync(backups).length, 1);
	// Qayta ishga tushirish hech narsani o'zgartirmaydi
	const once = text(d, "a.js");
	assert.strictEqual(run(d).code, 0);
	assert.strictEqual(text(d, "a.js"), once);
	assert.strictEqual(fs.readdirSync(backups).length, 1);
	assert.strictEqual(run(d, "--restore").code, 0);
	assert.strictEqual(text(d, "a.js"), BUGGY);

	// Rasman tuzatilgan plaginga tegilmaydi
	d = plugin({ "a.js": OFFICIAL });
	assert.strictEqual(run(d).code, 0);
	assert.strictEqual(text(d, "a.js"), OFFICIAL);

	// Notanish holatlar: to'xtaydi va hech narsa yozmaydi
	d = plugin({ "a.js": BUGGY, "b.js": BUGGY });
	assert.strictEqual(run(d).code, 1);
	assert.strictEqual(text(d, "a.js"), BUGGY);
	assert.strictEqual(run(plugin({})).code, 1);
	assert.strictEqual(run(plugin({ "a.js": BUGGY }, "{BOSHQA}")).code, 1);
	assert.strictEqual(run(path.join(tmp, "yoq")).code, 1);
	console.log("AI plagin tuzatish skripti: hamma test o'tdi");
} finally {
	fs.rmSync(tmp, { recursive: true, force: true });
}
