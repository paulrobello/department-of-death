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
		const page = await browser.newPage({ viewport: { width, height: 844 } });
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
					departments: ["Records", "Personnel"],
					field: undefined,
					lives: undefined,
					returning: undefined,
					returns: undefined,
					fieldEarned: undefined,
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
		await openFloor("reincarnation");
		await capture("lives");
		assert.ok(await page.isDisabled("[data-life-buy=N1]"));
		await page.click("[data-life-occupation=gardener]");
		await page.click("[data-life-action=release]");
		assert.ok(await page.isDisabled("[data-life-action=release]"));
		await page.click("[data-life-buy=N1]");
		assert.equal((await read()).wallet, 4750);
		await page.click("#close");
		await page.click("#stamp");
		await page.clock.runFor(400);
		assert.match(await page.innerText("#name"), /Ginny/i);
		await capture("goose");
		const before = await read();
		await page.click("#stamp");
		const after = await read();
		assert.equal(after.wallet - before.wallet, before.wallet - 4750 + 10);
		assert.equal(after.returning, null);
		await openFloor("field-operations");
		await capture("field");
		await page.click("[data-field-equipment=compass]");
		await page.click("[data-field-play]");
		await page.click("[data-route='0']");
		await page.click("[data-report]");
		await page.click("[data-field-claim]");
		assert.equal((await read()).fieldEarned, 150);
		await page.click("[data-field-location=station]");
		await page.click("[data-field-team=mabel]");
		await page.click("[data-field-dispatch]");
		await page.click("#close");
		await page.evaluate(() => window.dispatchEvent(new Event("blur")));
		const frozen = (await read()).field.jobs[0].remaining;
		await page.clock.fastForward(65000);
		await page.evaluate(() => window.dispatchEvent(new Event("focus")));
		assert.equal((await read()).field.jobs[0].remaining, frozen);
		await page.clock.fastForward(61000);
		await page.clock.runFor(400);
		await openFloor("field-operations");
		await page.waitForSelector("[data-field-claim]");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("field-operations");
		await page.click("[data-field-claim]");
		assert.ok(await page.isVisible("[data-field-play]"));
		const saved = await read();
		assert.equal(saved.fieldEarned, 405);
		assert.equal(saved.field.jobs.length, 0);
		assert.ok(saved.staff.hired.includes("scout"));
		assert.equal(saved.lives.discoveries.length, 1);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"returning soul, field reports, pause and recruit passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
