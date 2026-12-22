// Panelni soxta yordamchi, soxta model va soxta ONLYOFFICE bilan Chromium'da sinaydi.
const { chromium } = require("playwright"), assert = require("assert"), path = require("path");
const shots = process.argv[2];
(async () => {
	const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 320, height: 820 }, deviceScaleFactor: 2 });
	const errs = []; p.on("pageerror", e => errs.push(e.message));
	let stopErr = null, chat = null, modelStatus = 200, calls = [];
	const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
	await p.route("http://127.0.0.1:47820/**", r => {
		if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
		const u = new URL(r.request().url()).pathname; calls.push(u);
		const j = (s, o) => r.fulfill({ status: s, headers: cors, json: o });
		if (r.request().headers()["x-ovoz-token"] !== "kod") return j(401, { error: "unauthorized" });
		if (u === "/status") return j(200, { state: "recording", engine: "ready", seconds: 7, level: 0.1 });
		if (u === "/stop") return stopErr ? j(422, { error: stopErr }) : j(200, { text: " Bizga ombor hisobi kerak. " });
		j(200, {});
	});
	await p.route("https://llm.test/**", r => {
		if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
		if (modelStatus !== 200) return r.fulfill({ status: modelStatus, headers: cors, body: "{}" });
		if (r.request().url().endsWith("/models")) return r.fulfill({ headers: cors, json: { data: [{ id: "fast" }] } });
		chat = r.request().postDataJSON();
		const parts = ["## Kontekst\nOmbor hisobi qo'lda ", "yuritiladi.\n\n## Talablar\n- **Qoldiq** har kuni\n- Hisobot"];
		r.fulfill({ headers: cors, contentType: "text/event-stream", body: parts.map((c, i) => "data: " + JSON.stringify({ choices: [{ delta: { content: c }, finish_reason: i ? "stop" : null }] }) + "\n\n").join("") + "data: [DONE]\n\n" });
	});
	await p.route("**/vendor/plugins*.js", r => r.fulfill({ contentType: "text/javascript", body: "window.pasted=[];window.Asc={plugin:{info:{editorType:'word'},onThemeChangedBase(){},executeMethod(n,a,cb){if(n==='GetSelectedText')return cb('BELGI');pasted.push([n,a[0]]);cb&&cb()}}};window.addEventListener('load',()=>Asc.plugin.init())" }));
	await p.goto("file://" + path.resolve(__dirname, "../plugin/index.html"));
	const shot = n => shots && p.screenshot({ path: `${shots}/${n}.png` });
	await p.click("#btnRec"); assert(await p.isVisible("#settings"), "kodsiz sozlama ochiladi");
	await p.fill("#baseUrl", "https://llm.test/v1"); await p.fill("#helperToken", "xato"); await p.fill("#apiKey", "t"); await p.click("#btnSave");
	await p.waitForFunction(() => /mos emas/.test(checkHelper.textContent) && /ulandi/.test(checkModel.textContent));
	await p.fill("#helperToken", "kod"); await p.click("#btnSave"); await p.waitForFunction(() => /ulandi/.test(checkHelper.textContent));
	await shot("settings"); await p.click("#btnBack");
	await p.check("#useSelection");
	await p.click("#btnRec"); await p.waitForFunction(() => /0:07/.test(recText.textContent)); await shot("recording");
	await p.click("#btnRec"); await p.waitForFunction(() => /Hisobot/.test(result.textContent) && !btnInsert.disabled); await shot("result");
	assert(chat.messages[1].content.includes("BELGI") && chat.messages[1].content.includes("ombor hisobi"));
	await p.click("#btnInsert");
	const pasted = await p.evaluate(() => pasted[0]); assert.strictEqual(pasted[0], "PasteHtml"); assert(pasted[1].includes("<li><b>Qoldiq</b> har kuni</li>"));
	modelStatus = 401; await p.click("#btnWrite"); await p.waitForSelector("#error:visible"); assert(/token/.test(await p.textContent("#error")));
	stopErr = "silent"; await p.click("#btnRec"); await p.waitForSelector("#btnCancel:visible"); await p.click("#btnRec");
	await p.waitForFunction(() => /eshitilmadi/.test(error.textContent)); assert.strictEqual(await p.inputValue("#transcript"), "Bizga ombor hisobi kerak.");
	await p.click("#btnRec"); await p.click("#btnCancel"); await p.waitForTimeout(300); assert(calls.includes("/cancel"));
	assert.deepStrictEqual(errs, []); await b.close(); console.log("panel: ok");
})().catch(e => { console.error(e); process.exit(1); });
