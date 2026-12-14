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
	for (const width of [1440, 390]) {
		const page = await browser.newPage({
			viewport: { width, height: 900 },
			hasTouch: width === 390,
		});
		page.setDefaultTimeout(5000);
		const errors: string[] = [];
		page.on("pageerror", (e) => errors.push(e.message));
		const origin = "https://death.pardev.net";
		await page.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		const saveSlot = "department-of-death.intake.v1";
		await page.addInitScript(
			({ saveSlot, saved }) => {
				if (!localStorage.getItem(saveSlot))
					localStorage.setItem(saveSlot, JSON.stringify(saved));
			},
			{
				saveSlot,
				saved: {
					...fresh(Date.now()),
					wallet: 25000,
					manualEarned: 25000,
					highest: 1,
					posters: undefined,
				},
			},
		);
		const read = () =>
			page.evaluate(
				(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
				saveSlot,
			);
		await page.goto(origin);
		await page.waitForSelector("#blocked", { state: "hidden" });
		await page.evaluate(() => document.fonts.ready);
		if (width === 1440) await page.click("#wall-poster");
		else {
			await page.tap("#shift");
			await page.tap("#posters");
		}
		await page.screenshot({ path: `.local/gallery-${width}.png` });
		assert.equal(
			await page
				.locator("#contents")
				.evaluate((e) => e.scrollWidth <= e.clientWidth),
			true,
		);
		for (const id of ["deadline", "spirit", "break", "appeal"]) {
			await page.click(`[data-poster=${id}]`);
			assert.equal((await read()).posters.hung, id);
			await page.click("#close");
			await page.screenshot({ path: `.local/wall-${id}-${width}.png` });
			if (width === 1440) await page.click("#wall-poster");
			else {
				await page.click("#shift");
				await page.click("#posters");
			}
		}
		assert.equal((await read()).wallet, 0);
		await page.click("[data-poster=team]");
		assert.equal(await page.locator("#wall-poster svg").count(), 0);
		await page.click("[data-poster=spirit]");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		assert.equal(
			await page.locator("#wall-poster").getAttribute("data-hung"),
			"spirit",
		);
		assert.equal((await read()).wallet, 0);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"poster purchases, rehang, original restoration and legacy save passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
