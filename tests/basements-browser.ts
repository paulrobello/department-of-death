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
					departments: ["Personnel"],
					hell: undefined,
					maintenance: undefined,
					mystery: undefined,
					repairEarned: undefined,
					hellEarned: undefined,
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
		await openFloor("leads");
		assert.equal(await page.locator("[data-floor=unlisted]").count(), 0);
		await click("[data-floor=appeals]");
		await click("[data-ruling=deny]");
		await click("[data-floor=leads]");
		await click("[data-floor=maintenance]");
		await capture("rig");
		await click("[data-fix=test]");
		assert.equal((await read()).repairEarned, 0);
		await click("[data-part='0']");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("maintenance");
		assert.equal((await read()).maintenance.turns[0], 1);
		for (const i of [1, 4, 5]) await click(`[data-part="${i}"]`);
		await click("[data-fix=valve]");
		await click("[data-fix=test]");
		assert.equal((await read()).repairEarned, 75);
		await click("[data-maintenance-buy=T1]");
		assert.ok(await page.isDisabled("[data-maintenance-buy=T3]"));
		if (width === 390) {
			await click("[data-maintenance-buy=T2]");
			await click("[data-bridge='0']");
		} else await click("[data-part='0']");
		for (const i of [1, 2, 3, 4, 5]) await click(`[data-part="${i}"]`);
		await click("[data-fix=valve]");
		await capture("lift");
		await click("[data-fix=test]");
		assert.equal((await read()).repairEarned, 225);
		await click("[data-floor=unlisted]");
		await click("[data-lead=desk]");
		assert.ok(await page.isDisabled("[data-lead=directive]"));
		await click("[data-lead=witness]");
		await click("[data-lead=directive]");
		await capture("b4");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("unlisted");
		assert.match(await page.innerText(".night-file article"), /Directive 04/i);
		await click("#close");
		await openFloor("hell");
		await click("[data-seat='1']");
		await click("[data-seat='3']");
		await page.locator("#contents").evaluate((el) => {
			el.scrollTop = 0;
		});
		await capture("queue");
		await click("[data-joint='1']");
		assert.equal((await read()).hellEarned, 112);
		assert.ok(await page.isDisabled("[data-serve='2']"));
		await page.evaluate(() => window.dispatchEvent(new Event("blur")));
		const frozen = (await read()).hell.windows[0];
		await page.clock.fastForward(15000);
		await page.evaluate(() => window.dispatchEvent(new Event("focus")));
		assert.equal((await read()).hell.windows[0], frozen);
		await click("[data-window=add]");
		await click("[data-serve='2']");
		assert.equal((await read()).hellEarned, 167);
		await click("[data-hell-buy=Q1]");
		await click("#close");
		await openFloor("field-operations");
		await click("[data-field-play]");
		await click("[data-route='1']");
		await click("[data-report]");
		await click("[data-field-claim]");
		await click("[data-field-skill=X1]");
		await click("[data-floor=elevator]");
		await click("[data-floor=maintenance]");
		await click("[data-maintenance-buy=T3]");
		await click("[data-floor=field-operations]");
		assert.match(await page.innerText("[data-field-dispatch]"), /20s/i);
		await click("[data-field-dispatch]");
		assert.ok((await read()).field.jobs[0].remaining <= 20000);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"B2 repairs, alternate B4 evidence, directive, Hell hearings, focus pause and Hazard Pay passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
