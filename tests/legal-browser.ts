import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { fresh } from "../src/game";

const browser = await chromium.launch({
	channel: "chromium",
	headless: true,
	args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});

try {
	await mkdir(".local", { recursive: true });
	for (const width of [390, 1440]) {
		const page = await browser.newPage({
			viewport: { width, height: 844 },
			hasTouch: width === 390,
			reducedMotion: "reduce",
		});
		page.setDefaultTimeout(8000);
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		const origin = "https://death.pardev.net";
		const saveSlot = "department-of-death.intake.v1";
		await page.clock.install();
		await page.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		await page.addInitScript(
			({ saveSlot, saved }) => {
				if (!localStorage.getItem(saveSlot))
					localStorage.setItem(saveSlot, JSON.stringify(saved));
			},
			{
				saveSlot,
				saved: {
					...fresh(Date.now()),
					highest: 3,
					manualEarned: 250000,
					wallet: 5000,
					legal: undefined,
					legalEarned: undefined,
					sound: false,
				},
			},
		);
		const read = () =>
			page.evaluate(
				(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
				saveSlot,
			);
		const openFloor = async (name: string) => {
			await page.click("#elevator");
			await page.click(`[data-floor="${name}"]`);
		};
		const capture = async (name: string) => {
			await page.screenshot({ path: `.local/${name}-${width}.png` });
			assert.ok(
				await page
					.locator("#contents")
					.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
			);
		};
		await page.goto(origin);
		await page.waitForSelector("#blocked", { state: "hidden" });
		const click = async (sel: string) =>
			width === 390 ? page.tap(sel) : page.click(sel);
		const pick = async (row: number, brief: number) =>
			click(`[data-class="${row}"][data-brief="${brief}"]`);
		await openFloor("legal");
		await capture("court");
		assert.ok(await page.isDisabled("[data-legal-buy=Y1]"));
		await pick(0, 1);
		assert.equal((await read()).wallet, 5000);
		await capture("claims");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("legal");
		assert.match(await page.innerText("[data-seal]"), /4 claims.*220/i);
		await click("[data-seal]");
		assert.equal((await read()).legalEarned, 220);
		assert.equal(await page.locator("[data-class]").count(), 4);
		await click("[data-legal-buy=Y2]");
		assert.match(await page.innerText(".docket"), /★/);
		await pick(1, 2);
		await click("[data-seal]");
		await pick(2, 0);
		assert.match(await page.innerText("[data-seal]"), /305/);
		await click("[data-seal]");
		assert.equal((await read()).legalEarned, 675);
		assert.equal((await read()).wallet, 4925);
		await capture("perfect");
		await click("[data-next-docket]");
		await click("[data-legal-buy=Y1]");
		await click("[data-floor=accounting]");
		for (let i = 0; i < 6; i++) await click("[data-plus=stamp]");
		await click("[data-budget=file]");
		await click("[data-budget-buy=K1]");
		await click("[data-budget-buy=Y3]");
		await click("[data-floor=legal]");
		assert.ok(await page.isDisabled("[data-legal-buy=Y3]"));
		await click("[data-floor=chart]");
		const entry = await page.locator(".map [data-skill=Y1]").boundingBox();
		assert.ok(entry && entry.x >= 0 && entry.x + entry.width <= width + 1);
		await click("#close");
		await openFloor("legal");
		await pick(0, 0);
		assert.match(await page.innerText("[data-seal]"), /215/);
		await click("#close");
		await click("#shift");
		assert.match(await page.innerText("#income"), /675 Legal/i);
		await click("#reset");
		await click("#confirm");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("legal");
		const saved = await read();
		assert.equal(saved.lastShift.legal, 675);
		assert.equal(saved.legalEarned, 0);
		assert.equal(saved.legal.perfect, 1);
		assert.equal(saved.legal.number, 2);
		assert.match(await page.innerText("[data-seal]"), /135/);
		await click("[data-seal]");
		assert.equal((await read()).wallet, 135);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"Legal selection, perfect docket, Accounting link, reload and reset passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
