import { strict as assert } from "node:assert";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { fresh } from "../src/game";
import catalog from "../src/skills.json";

const browser = await chromium.launch({
	channel: "chromium",
	headless: true,
	args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const url = "http://127.0.0.1:4319/";
const saveSlot = "department-of-death.intake.v1";
const errors: string[] = [];
async function expectDeskCenter(page: import("playwright").Page, id: string) {
	const mini = page.locator("#mini");
	const tile = mini.locator(".node[aria-current=true]");
	assert.equal(await tile.getAttribute("data-skill"), id);
	assert.equal(
		await tile.locator("strong").textContent(),
		await page.locator("#order h3").textContent(),
	);
	const centered = await tile.evaluate((el) => {
		const parent = el.parentElement?.getBoundingClientRect();
		const node = el.getBoundingClientRect();
		return (
			parent &&
			Math.abs((node.left + node.right - parent.left - parent.right) / 2) < 1 &&
			Math.abs((node.top + node.bottom - parent.top - parent.bottom) / 2) < 1
		);
	});
	assert.ok(centered, `Expected ${id} in the middle of the desk tree`);
}
try {
	await mkdir(".local", { recursive: true });
	const page = await browser.newPage({
		viewport: { width: 1440, height: 900 },
	});
	page.setDefaultTimeout(15000);
	page.on("pageerror", (err) => errors.push(err.message));
	page.on("response", (res) => {
		if (res.status() >= 400) errors.push(res.url());
	});
	const read = async () =>
		page.evaluate(
			(k) => JSON.parse(localStorage.getItem(k) ?? "null"),
			saveSlot,
		);
	const ready = async () => {
		await page.waitForFunction(
			(k) =>
				!!localStorage.getItem(k) && document.getElementById("blocked")?.hidden,
			saveSlot,
		);
		await page.evaluate(() => document.fonts.ready);
	};
	await page.goto(url);
	await ready();
	await page.click("#save-uniform");
	await page.screenshot({ path: ".local/desk.png" });
	if (process.argv.includes("--shot")) console.log(await read());
	else {
		const price = page.locator("#mini [data-skill=S] .cost");
		assert.match(await price.innerText(), /short\s*10/i);
		const stamp = page.getByTestId("stamp");
		await stamp.click();
		assert.equal((await read()).stamps, 1);
		await page.waitForTimeout(300);
		await page.keyboard.press("Space");
		assert.equal((await read()).stamps, 2);
		assert.equal(await page.locator("#rate").textContent(), "+0.4 / sec");
		assert.equal(await page.locator("#intern").isVisible(), false);
		assert.match(await price.innerText(), /short\s*8/i);
		await page.waitForTimeout(350);
		await page.screenshot({ path: ".local/second.png" });
		assert.equal(await page.locator("#repeat").isDisabled(), true);
		await page.keyboard.down("Space");
		await page.waitForTimeout(700);
		await page.keyboard.up("Space");
		assert.equal((await read()).stamps, 3);
		for (let i = 3; i < 10; i++) {
			await page.waitForTimeout(275);
			await stamp.click();
		}
		assert.ok(await page.locator("#mini .ready[data-skill=S]").isVisible());
		const mini = page.locator("#mini");
		const locked = mini.locator("[data-skill=M2]");
		await locked.hover();
		assert.equal(
			await page.locator("#order h3").textContent(),
			"Carbon Copies",
		);
		assert.match(
			await page.locator("#order").innerText(),
			/Rubber of Authority/i,
		);
		await locked.click();
		assert.deepEqual((await read()).owned, []);
		const ink = mini.locator("[data-skill=S]");
		await ink.hover();
		assert.equal(
			await page.locator("#order h3").textContent(),
			"Probationary Ink",
		);
		const balance = (await read()).wallet;
		await ink.click();
		assert.equal((await read()).wallet, balance - 10);
		await mini.locator("[data-skill=A1]").click();
		assert.equal((await read()).wallet, balance - 10);
		assert.deepEqual((await read()).owned, ["S"]);
		await page.reload();
		await ready();
		assert.deepEqual((await read()).owned, ["S"]);
		await page.locator("#chart").click();
		assert.equal(await page.locator(".map [data-skill]").count(), 26);
		assert.match(
			await page.locator(".map [data-skill=A1] .cost").innerText(),
			/short/i,
		);
		await page.locator(".map [data-skill=A1]").click();
		await page.locator(".map [data-skill=B4]").hover();
		await page.keyboard.press("Escape");
		await expectDeskCenter(page, "A1");
		assert.equal((await read()).wallet, balance - 10);
		await page.locator("#chart").click();
		await page.locator(".map [data-skill=B4]").hover();
		assert.equal(
			await page.locator("#review h3").textContent(),
			"Working Lunch",
		);
		assert.deepEqual((await read()).owned, ["S"]);
		await page.locator("[data-pin=B4]").click();
		assert.ok(
			await page
				.locator(".route-list")
				.textContent()
				.then((t) => t?.includes("Supervisor Override")),
		);
		await page.screenshot({ path: ".local/chart.png" });
		await page.keyboard.press("Escape");
		await page.locator("#sound").click();
		assert.equal((await read()).sound, false);
		await page.setViewportSize({ width: 390, height: 844 });
		await page.screenshot({ path: ".local/mobile.png", fullPage: true });
		assert.ok(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
		await page.goto("about:blank");
		const hold = await browser.newPage();
		hold.on("pageerror", (err) => errors.push(err.message));
		await hold.clock.install();
		await hold.addInitScript(
			({ saveSlot, saved }) =>
				localStorage.setItem(saveSlot, JSON.stringify(saved)),
			{
				saveSlot,
				saved: {
					...fresh(Date.now()),
					owned: ["S"],
					wallet: 620,
					sound: false,
				},
			},
		);
		await hold.goto(url);
		await hold.waitForSelector("#blocked", { state: "hidden" });
		await hold.clock.pauseAt(
			new Date(await hold.evaluate(() => Date.now() + 1000)),
		);
		const count = () =>
			hold.evaluate(
				(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}").stamps,
				saveSlot,
			);
		for (const [upgrade, expected] of [
			["", 1],
			["H1", 2],
			["H2", 3],
			["H2", 4],
		] as const) {
			if (upgrade) await hold.locator(`#mini [data-skill=${upgrade}]`).click();
			await hold.locator("#stamp").hover();
			const start = await count();
			await hold.mouse.down();
			await hold.clock.runFor(6940);
			await hold.mouse.up();
			assert.equal((await count()) - start, upgrade ? expected * 7 : 1);
			await hold.clock.runFor(600);
			assert.equal((await count()) - start, upgrade ? expected * 7 : 1);
		}
		const start = await count();
		await hold.keyboard.down("Space");
		await hold.clock.runFor(940);
		await hold.keyboard.up("Space");
		assert.equal((await count()) - start, 4);
		await hold.screenshot({ path: ".local/hold-max.png" });
		await hold.close();
		const legacy = await browser.newPage();
		legacy.on("pageerror", (err) => errors.push(err.message));
		const old = {
			...fresh(Date.now()),
			seen: 709,
			stamps: 709,
			manualEarned: 75000,
			wallet: 44801,
			packages: 1,
			owned: catalog.slice(0, 22).map((n) => n.id),
		};
		await legacy.addInitScript(
			({ saveSlot, old }) => {
				if (!localStorage.getItem(saveSlot))
					localStorage.setItem(
						saveSlot,
						JSON.stringify(old, (key, value) =>
							key === "caseSeed" ? undefined : value,
						),
					);
			},
			{ saveSlot, old },
		);
		await legacy.goto(url);
		const restored = () =>
			legacy.evaluate(
				(k) => JSON.parse(localStorage.getItem(k) ?? "{}"),
				saveSlot,
			);
		await legacy.waitForFunction(
			(k) =>
				Number.isFinite(JSON.parse(localStorage.getItem(k) ?? "{}").caseSeed),
			saveSlot,
			{ timeout: 4000 },
		);
		await legacy.locator("#blocked").waitFor({ state: "hidden" });
		const recovered = await restored();
		assert.deepEqual(recovered.owned, old.owned);
		assert.equal(recovered.seen, 709);
		assert.equal(recovered.packages, 1);
		assert.ok(recovered.wallet >= old.wallet);
		await legacy.reload();
		await legacy.locator("#blocked").waitFor({ state: "hidden" });
		assert.equal((await restored()).caseSeed, recovered.caseSeed);
		await legacy.getByTestId("stamp").click();
		assert.equal((await restored()).seen, 710);
		await legacy.close();
		const funded = await browser.newPage({
			hasTouch: true,
			colorScheme: "dark",
		});
		funded.on("pageerror", (err) => errors.push(err.message));
		await funded.addInitScript(
			({ saveSlot, state }) =>
				localStorage.setItem(saveSlot, JSON.stringify(state)),
			{
				saveSlot,
				state: {
					...fresh(Date.now()),
					manualEarned: 250010,
					wallet: 2000,
					owned: ["S"],
				},
			},
		);
		await funded.goto(url);
		await funded.locator("#blocked").waitFor({ state: "hidden" });
		await funded.locator("#chart").click();
		for (const selector of [
			"#name",
			"#cause",
			"#mini strong",
			".map strong",
			".map .locked .cost",
		]) {
			assert.equal(
				await funded
					.locator(selector)
					.first()
					.evaluate((el) => getComputedStyle(el).color),
				"rgb(21, 21, 18)",
			);
		}
		const manual = funded.locator(".map [data-skill=M1]");
		await manual.hover();
		assert.equal(
			await funded.locator("#review h3").textContent(),
			"Rubber of Authority",
		);
		const funds = () =>
			funded.evaluate(
				(k) => JSON.parse(localStorage.getItem(k) ?? "{}").wallet,
				saveSlot,
			);
		assert.equal(await funds(), 2000);
		const center = async () =>
			manual.evaluate((el) => {
				const b = el.getBoundingClientRect();
				return { x: b.x + b.width / 2, y: b.y + b.height / 2, width: b.width };
			});
		const initial = await center();
		await funded.mouse.move(initial.x, initial.y);
		await funded.mouse.wheel(0, -200);
		await funded.waitForFunction(
			() => document.querySelector("[data-zoom=reset]")?.textContent !== "100%",
			null,
			{ timeout: 2500 },
		);
		const zoomed = await center();
		assert.ok(
			zoomed.width > initial.width &&
				Math.abs(zoomed.x - initial.x) < 4 &&
				Math.abs(zoomed.y - initial.y) < 4,
		);
		await funded.mouse.down();
		await funded.mouse.move(initial.x + 90, initial.y + 55, { steps: 8 });
		await funded.mouse.up();
		const panned = await center();
		assert.ok(
			Math.abs(panned.x - zoomed.x - 90) < 4 &&
				Math.abs(panned.y - zoomed.y - 55) < 4,
		);
		assert.equal(await funds(), 2000);
		await manual.click();
		assert.ok(Math.abs((await center()).width - zoomed.width) < 2);
		await funded.locator("[data-zoom=fit]").click();
		await funded.locator("[data-zoom=reset]").click();
		assert.equal(await funds(), 1970);
		assert.equal(await manual.locator(".level").innerText(), "1/5");
		await manual.click();
		assert.equal(await funds(), 1820);
		assert.equal(await manual.locator(".level").innerText(), "2/5");
		const copies = funded.locator(".map [data-skill=M2]");
		await copies.focus();
		assert.equal(
			await funded.locator("#review h3").textContent(),
			"Carbon Copies",
		);
		await copies.press("Enter");
		assert.equal(await funds(), 1670);
		await funded.locator(".map [data-skill=M3]").tap();
		assert.equal(await funds(), 1670);
		await funded.locator(".map [data-skill=M3]").tap();
		assert.equal(await funds(), 920);
		await funded.locator(".map [data-skill=A1]").click();
		assert.ok(await funded.locator("#repeat").isDisabled());
		await funded.locator(".map [data-skill=A2]").hover();
		assert.match(await funded.locator("#review").innerText(), /repeat/i);
		await funded.locator(".map [data-skill=A2]").click();
		await funded.locator("#close").click();
		await expectDeskCenter(funded, "A2");
		await funded.screenshot({ path: ".local/centered.png" });
		assert.ok(await funded.locator("#repeat").isEnabled());
		await funded.locator("#repeat").click();
		await funded.waitForFunction(
			(k) => JSON.parse(localStorage.getItem(k) ?? "{}").stamps >= 2,
			saveSlot,
			{ timeout: 3000 },
		);
		await funded.locator("#repeat").click();
		assert.equal(
			await funded.locator("#repeat").getAttribute("aria-pressed"),
			"false",
		);
		await funded.locator("#shift").click();
		await funded.locator("#reset").click();
		await funded.locator("#confirm").click();
		assert.ok(await funded.locator("#repeat").isDisabled());
		await funded.close();
		const report = await browser.newPage({
			viewport: { width: 1200, height: 900 },
		});
		report.setDefaultTimeout(6000);
		report.on("pageerror", (err) => errors.push(err.message));
		const now = Date.now();
		await report.clock.install({ time: now - 2000 });
		await report.clock.pauseAt(now);
		await report.addInitScript(
			({ saveSlot, state }) =>
				localStorage.setItem(saveSlot, JSON.stringify(state)),
			{
				saveSlot,
				state: {
					...fresh(now),
					owned: ["S", "A1"],
					manualEarned: 310000,
					wallet: 9999,
					highest: 3,
					packages: 3,
				},
			},
		);
		await report.goto(url);
		await report.locator("#blocked").waitFor({ state: "hidden" });
		await report.evaluate(() => document.fonts.ready);
		await report.click("#shift");
		const lossRow = () =>
			report
				.locator(".other-losses")
				.evaluate((el) => el.getBoundingClientRect().top);
		const y = await lossRow();
		assert.equal(await report.innerText("#loss"), "9,999");
		await report.clock.runFor(1250);
		assert.equal(await report.innerText("#loss"), "10,000");
		assert.equal(await lossRow(), y);
		const records = report.locator("[data-unlock=Records]");
		const personnel = report.locator("[data-unlock=Personnel]");
		await records.hover();
		assert.match(
			await report.innerText(".department-help:visible"),
			/Spend one package.*Records/,
		);
		await records.click();
		await report.mouse.move(0, 0);
		await personnel.focus();
		assert.match(
			await report.innerText(".department-help:visible"),
			/Personnel.*4×/,
		);
		await personnel.click();
		await report.mouse.move(0, 0);
		await report.locator("#close").focus();
		assert.match(await report.innerText(".department-help:visible"), /banked/);
		await records.hover();
		assert.match(
			await report.innerText(".department-help:visible"),
			/already open/,
		);
		await records.press("Enter");
		assert.equal(
			await report.evaluate(
				(k) => JSON.parse(localStorage.getItem(k) ?? "{}").packages,
				saveSlot,
			),
			1,
		);
		await report.screenshot({ path: ".local/report.png" });
		await report.setViewportSize({ width: 360, height: 800 });
		await personnel.hover();
		await report.screenshot({ path: ".local/report-mobile.png" });
		assert.ok(
			await report
				.locator("#contents")
				.evaluate((el) => el.scrollWidth <= el.clientWidth),
		);
		await report.click("#reset");
		const confirmed = await lossRow();
		await report.clock.runFor(1300);
		assert.equal(await lossRow(), confirmed);
		await report.close();

		const late = await browser.newPage();
		late.setDefaultTimeout(5000);
		late.on("pageerror", (err) => errors.push(err.message));
		await late.addInitScript(
			({ saveSlot, state }) =>
				localStorage.setItem(saveSlot, JSON.stringify(state)),
			{
				saveSlot,
				state: {
					...fresh(Date.now() - 3600000),
					manualEarned: 250000,
					seen: 243,
					stamps: 243,
					caseSeed: 413,
					wallet: 300000,
					owned: catalog.map((n) => n.id),
					highest: 3,
				},
			},
		);
		await late.goto(url);
		await late.locator("#blocked").waitFor({ state: "hidden" });
		assert.equal(
			await late.evaluate(
				(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}").autoEarned,
				saveSlot,
			),
			0,
		);
		const name = (await late.locator("#name").innerText()).replace(/\s+/g, " ");
		assert.equal(name, "JIMOTHY THE RACCOON");
		const face = await late.locator("#portrait svg").innerHTML();
		await late.getByTestId("stamp").click();
		assert.equal(await late.locator("#rate").textContent(), "+548.5 / sec");
		await late.locator("#archive").click();
		assert.equal(
			await late.locator(".records article .mugshot svg").first().innerHTML(),
			face,
		);
		assert.equal(
			(
				await late.locator(".records article h3").first().textContent()
			)?.toUpperCase(),
			name,
		);
		for (let pageIndex = 0; pageIndex < 9; pageIndex++)
			await late.locator("#older").click();
		assert.equal(
			await late.locator(".records article h3").last().textContent(),
			"Harold Jenkins",
		);
		await late.locator("#close").click();
		await late.locator("#shift").click();
		await late.locator("[data-unlock=Records]").hover();
		assert.match(
			await late.innerText(".department-help:visible"),
			/Earn one package/,
		);
		await late.locator("#reset").click();
		await late.locator("#cancel").click();
		await late.locator("#reset").click();
		await late.locator("#confirm").click();
		await late.locator("#file").waitFor({ state: "hidden" });
		assert.equal(await late.locator("#rate").textContent(), "+6 / sec");
		await late.locator("#shift").click();
		await late.locator("[data-unlock=Records]").click();
		const result = await late.evaluate(
			(k) => JSON.parse(localStorage.getItem(k) ?? "{}"),
			saveSlot,
		);
		assert.deepEqual(result.departments, ["Records"]);
		assert.equal(result.owned.length, 8);
		assert.equal(result.stamps, 0);
		assert.ok(await late.locator("#repeat").isEnabled());
		console.log(
			"Desk, repeat, purchase, reload, pin, mobile, no catch-up, cancel, reset, department passed",
		);
	}
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
