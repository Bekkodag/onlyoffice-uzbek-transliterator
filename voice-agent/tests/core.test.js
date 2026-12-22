const assert = require("assert"), C = require("../plugin/scripts/core.js");
// oqim har qanday joyda uzilsa ham matn butun; finish_reason bilan kelgan oxirgi bo'lak yo'qolmaydi
const sse = ['Salom', ' "dunyo"', '\n- oʻzbek'].map((c, i) => "data: " + JSON.stringify({ choices: [{ delta: { content: c }, finish_reason: i === 2 ? "stop" : null }] }) + "\r\n\r\n").join("") + "data: [DONE]";
for (let n = 1; n <= sse.length; n++) {
	let out = ""; const r = C.createStreamReader(t => out += t);
	for (let i = 0; i < sse.length; i += n) r.push(sse.slice(i, i + n));
	r.end(); assert.strictEqual(out, 'Salom "dunyo"\n- oʻzbek');
}
assert.throws(() => C.createStreamReader(() => {}).push('data: {"error":{"message":"x"}}\n'), /x/);
assert.strictEqual(C.cleanOutput("<think>a\nb</think>\n```markdown\n# A\n```"), "# A");
assert.strictEqual(C.cleanOutput("<think>tugamagan"), "");
assert.strictEqual(C.toHtml("## A\nbir\nikki\n\n- **x**\n- y\n\n1. z"), "<h2>A</h2><p>bir<br>ikki</p><ul><li><b>x</b></li><li>y</li></ul><ol><li>z</li></ol>");
assert.strictEqual(C.toHtml("- a\n\n- b"), "<ul><li>a</li><li>b</li></ul>");
assert.ok(!C.toHtml('<img src=x onerror=1> **<script>**').match(/<(img|script)/));
assert.strictEqual(C.toHtml("2*3*4"), "<p>2*3*4</p>");
assert.strictEqual(C.toPlain("## A\n- **b**"), "A\n• b");
assert.strictEqual(C.clock(65.9), "1:05");
const m = C.buildMessages("text", "gap", "sel"); assert.ok(m[1].content.includes("sel") && m[1].content.includes("gap"));
console.log("core: ok");
