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
	await page.screenshot({ path: ".local/desk.png" });
	if (process.argv.includes("--shot")) console.log(await read());
	else {
		const stamp = page.getByTestId("stamp");
		await stamp.click();
		assert.equal((await read()).stamps, 1);
		await page.waitForTimeout(300);
		await page.keyboard.press("Space");
		assert.equal((await read()).stamps, 2);
		await page.waitForTimeout(350);
		await page.screenshot({ path: ".local/second.png" });
		await page.locator("#repeat").click();
		await page.waitForFunction(
			(k) => JSON.parse(localStorage.getItem(k) ?? "{}").stamps >= 10,
			saveSlot,
			{ timeout: 8000 },
		);
		await page.locator("#repeat").click();
		await page.locator("[data-buy=S]").click();
		assert.deepEqual((await read()).owned, ["S"]);
		await page.reload();
		await ready();
		assert.deepEqual((await read()).owned, ["S"]);
		await page.locator("#chart").click();
		assert.equal(await page.locator(".map [data-skill]").count(), 24);
		await page.locator(".map [data-skill=B4]").click();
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
					wallet: 300000,
					owned: catalog.map((n) => n.id),
					highest: 3,
				},
			},
		);
		await late.goto(url);
		await late.locator("#blocked").waitFor({ state: "hidden" });
		await late.waitForFunction(
			(k) => JSON.parse(localStorage.getItem(k) ?? "{}").autoEarned > 1600000,
			saveSlot,
		);
		await late.locator("#shift").click();
		await late.locator("#reset").click();
		await late.locator("#cancel").click();
		await late.locator("#reset").click();
		await late.locator("#confirm").click();
		await late.locator("#file").waitFor({ state: "hidden" });
		await late.locator("#shift").click();
		await late.locator("[data-unlock=Records]").click();
		const result = await late.evaluate(
			(k) => JSON.parse(localStorage.getItem(k) ?? "{}"),
			saveSlot,
		);
		assert.deepEqual(result.departments, ["Records"]);
		assert.equal(result.owned.length, 8);
		assert.equal(result.stamps, 0);
		console.log(
			"Desk, repeat, purchase, reload, pin, mobile, offline, cancel, reset, department passed",
		);
	}
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
