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
					accounting: undefined,
					accountingEarned: undefined,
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
		await openFloor("accounting");
		await capture("books");
		assert.ok(await page.isDisabled("[data-budget-buy=K1]"));
		await click("[data-plus=stamp]");
		await click("[data-plus=stamp]");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("accounting");
		assert.equal((await read()).accounting.draft.stamp, 2);
		for (const d of ["auto", "appeal"])
			for (let i = 0; i < 2; i++) await click(`[data-plus=${d}]`);
		assert.equal((await read()).wallet, 5000);
		assert.match(await page.innerText("[data-budget=file]"), /150/);
		await capture("balanced");
		await click("[data-budget=file]");
		assert.equal((await read()).accountingEarned, 150);
		await click(".paid-requests summary");
		assert.match(await page.innerText(".paid-requests p"), /150/);
		await click(".paid-requests summary");
		assert.ok(await page.isDisabled("[data-budget=file]"));
		await click("[data-minus=auto]");
		assert.equal((await read()).accounting.filed.auto, 2);
		await click("[data-budget=restore]");
		await click("[data-budget-buy=K1]");
		await click("[data-budget-buy=K2]");
		await click("[data-floor=divine-audit]");
		await click("[data-audit=start]");
		await click("[data-audit-answer='0']");
		await click("[data-audit-buy=D1]");
		await click("[data-audit-buy=K3]");
		assert.ok((await read()).owned.includes("K3"));
		await click("[data-floor=accounting]");
		assert.ok(await page.isDisabled("[data-budget-buy=K3]"));
		await click("[data-floor=chart]");
		const entry = await page.locator(".map [data-skill=K1]").boundingBox();
		assert.ok(entry && entry.x >= 0 && entry.x + entry.width <= width + 1);
		await click("#close");
		await click("#stamp");
		assert.equal((await read()).manualEarned, 250009);
		await page.clock.runFor(2600);
		await page.evaluate(() => window.dispatchEvent(new Event("blur")));
		const frozen = await read();
		assert.ok(frozen.autoEarned >= 31);
		await page.clock.fastForward(65000);
		await page.evaluate(() => window.dispatchEvent(new Event("focus")));
		assert.equal((await read()).wallet, frozen.wallet);
		await openFloor("appeals");
		await click("[data-ruling=resurrect]");
		assert.equal((await read()).appealEarned, 90);
		await click("#close");
		await click("#shift");
		assert.match(await page.innerText("#income"), /150 accounting/i);
		await click("#reset");
		await click("#confirm");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("accounting");
		const saved = await read();
		assert.equal(saved.lastShift.accounting, 150);
		assert.equal(saved.accounting.completed, 1);
		assert.equal(saved.accountingEarned, 0);
		assert.ok(!saved.owned.includes("K1"));
		await capture("reopened");
		assert.deepEqual(errors, []);
		console.log(
			width,
			"Accounting draft, request, joint purchase, focus, payouts and reset passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
