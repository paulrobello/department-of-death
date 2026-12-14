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
		const p = await browser.newPage({ viewport: { width, height: 850 } });
		p.setDefaultTimeout(6500);
		const errors: string[] = [];
		p.on("pageerror", (e) => errors.push(e.message));
		const origin = "https://death.pardev.net";
		await p.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		const saveSlot = "department-of-death.intake.v1";
		await p.addInitScript(
			({ saveSlot, saved }) => {
				if (!localStorage.getItem(saveSlot))
					localStorage.setItem(saveSlot, JSON.stringify(saved));
			},
			{
				saveSlot,
				saved: {
					...fresh(Date.now()),
					wallet: 400,
					highest: 3,
					packages: 1,
					departments: ["Personnel", "Records"],
					funding: undefined,
				},
			},
		);
		const read = () =>
			p.evaluate(
				(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
				saveSlot,
			);
		await p.goto(origin);
		await p.waitForSelector("#blocked", { state: "hidden" });
		assert.match((await p.textContent("#shift")) ?? "", /1 package/);
		await p.click("#shift");
		await p.locator("[data-fund=stamp]").scrollIntoViewIfNeeded();
		await p.screenshot({ path: `.local/fund-${width}.png` });
		assert.ok(
			await p
				.locator("#contents")
				.evaluate((el) => el.scrollWidth <= el.clientWidth),
		);
		await p.click("[data-fund=stamp]");
		assert.equal((await read()).packages, 0);
		assert.ok(await p.isDisabled("[data-fund=auto]"));
		await p.click("#close");
		await p.click("#chart");
		await p.click("[data-zoom=fit]");
		const first = await p.locator(".map [data-skill=N1]").boundingBox();
		const far = await p.locator(".map [data-skill=X3]").boundingBox();
		const viewport = await p.locator("#chart-frame").boundingBox();
		assert.ok(
			far &&
				viewport &&
				first &&
				first.x >= viewport.x - 1 &&
				Math.abs(first.width - far.width) < 1 &&
				far.width > (viewport.width / 12) * 0.84 &&
				far.x + far.width - first.x > viewport.width * 0.97 &&
				far.x + far.width <= viewport.x + viewport.width + 1,
		);
		await p.click(".map [data-skill=M2]");
		await p.click("[data-pin=M2]");
		assert.match((await p.textContent("#file-path")) ?? "", /190 souls/);
		await p.screenshot({ path: `.local/batch-${width}.png` });
		await p.click("#file-path");
		assert.equal((await read()).wallet, 210);
		await p.reload();
		await p.waitForSelector("#blocked", { state: "hidden" });
		const state = await read();
		assert.deepEqual(state.owned, ["S", "M1", "M2"]);
		assert.equal(state.funding.stamp, 1);
		assert.match((await p.textContent("#earn")) ?? "", /50 souls/);
		assert.deepEqual(errors, []);
		console.log(width, "permanent funding and pinned path passed");
		await p.close();
	}
} finally {
	await browser.close();
}
