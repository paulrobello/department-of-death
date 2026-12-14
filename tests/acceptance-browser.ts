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
					owned: ["S", "A1", "A2", "M1", "M2"],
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
		await click("#repeat");
		await openFloor("appeals");
		await click("#stop-repeat");
		const stopped = (await read()).stamps;
		await page.clock.runFor(1400);
		assert.equal((await read()).stamps, stopped);
		assert.ok(await page.isHidden("#stop-repeat"));
		await click("[data-ruling=deny]");
		await click("[data-ruling=reinstate]");
		await click("[data-floor=elevator]");
		await click("[data-floor=field-operations]");
		await click("[data-field-play]");
		assert.match(await page.innerText(".assignment"), /Harold Jenkins/);
		await capture("harold");
		await click("#close");
		await click("#shift");
		await click(".pending-work [data-floor=field-operations]");
		await click("[data-route='0']");
		await click("[data-report]");
		await click("[data-field-claim]");
		const amount = (await read()).fieldEarned;
		assert.equal(amount, 120);
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("it");
		assert.match(await page.innerText(".host-strip"), /disabled Reply All/i);
		assert.equal((await read()).fieldEarned, amount);
		await click("#close");
		await openFloor("appeals");
		await click("[data-appeal-buy=C1]");
		await click("[data-appeal-buy=J1]");
		await click("[data-return=bernard-whitmore]");
		await click("#close");
		await click("#stamp");
		await click("#linked-case");
		assert.match(await page.innerText(".previous-file"), /Bernard/i);
		await click("#close");
		await page.clock.runFor(400);
		const old = await read();
		await click("#stamp");
		assert.equal((await read()).manualEarned - old.manualEarned, 20);
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		assert.equal((await read()).appeals.amendments.length, 1);
		assert.equal((await read()).stamps, old.stamps + 1);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"Repeat stop, Harold callbacks, one-time claim and amended payout passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
