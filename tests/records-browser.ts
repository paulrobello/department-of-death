import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { fresh } from "../src/game";
import { investigations } from "../src/records";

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
					packages: width === 390 ? 1 : 0,
					departments: width === 1440 ? ["Records"] : [],
					records: undefined,
					recordsEarned: undefined,
				},
			},
		);
		const read = () =>
			page.evaluate(
				(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
				saveSlot,
			);
		const openRecords = async () => {
			await page.click("#elevator");
			await page.locator('[data-floor="records"]').click();
		};

		await page.goto(origin);
		await page.waitForSelector("#blocked", { state: "hidden" });
		if (width === 390) {
			await page.click("#shift");
			await page.locator('[data-unlock="Records"]').click();
			await page.click("#close");
		}
		assert.equal((await read()).packages, 0);
		await openRecords();
		await page.screenshot({
			path: `.local/board-${width}.png`,
			fullPage: true,
		});
		assert.equal(
			await page.locator('[data-record-buy="R1"]').isDisabled(),
			width === 390,
		);

		await page.click("#case-hint");
		assert.ok(await page.isVisible(".case-hint"));
		await page.locator('[data-exhibit="1"]').click();
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openRecords();
		assert.equal(
			await page.getAttribute('[data-exhibit="1"]', "aria-pressed"),
			"true",
		);
		await page.locator('[data-exhibit="3"]').click();
		assert.equal(
			await page.locator('[data-record-buy="R1"]').isDisabled(),
			false,
		);
		await page.screenshot({ path: `.local/linked-${width}.png` });
		await page.locator('[data-record-buy="R1"]').click();
		await page
			.locator(`[data-conclusion="${investigations[0].correct}"]`)
			.click();
		await page.locator("#next-file").click();

		for (const [index, investigation] of investigations.slice(1, 3).entries()) {
			for (const [a, b] of investigation.links) {
				await page.locator(`[data-exhibit="${a}"]`).click();
				await page.locator(`[data-exhibit="${b}"]`).click();
			}
			await page
				.locator(`[data-conclusion="${investigation.correct}"]`)
				.click();
			if (index === 0) await page.locator("#next-file").click();
		}
		await page.screenshot({
			path: `.local/records-done-${width}.png`,
			fullPage: true,
		});
		assert.equal((await read()).records.solved, 3);
		assert.equal((await read()).recordsEarned, 195);
		assert.equal((await read()).wallet, 4895);
		await page.click("[data-floor=unlisted]");
		await page.click("[data-lead=witness]");
		await page.click("[data-lead=desk]");
		await page.click("[data-lead=directive]");
		assert.equal((await read()).mystery.directive, true);
		await page.click("[data-floor=elevator]");
		await page.click("[data-floor=records]");
		assert.ok(
			await page
				.locator("#contents")
				.evaluate((el) => el.scrollWidth <= el.clientWidth),
		);

		await page.locator('[data-floor="appeals"]').click();
		await page.locator('[data-ruling="deny"]').click();
		await page.locator('[data-appeal-buy="C1"]').click();
		await page.locator('[data-appeal-buy="R3"]').click();
		await page.locator('[data-testid="ruling-exhibit"]').click();
		assert.equal((await read()).records.cited, 1);
		await page.click("[data-floor=elevator]");
		await page.locator('[data-floor="private-office"]').click();
		assert.equal(
			await page.locator('[data-item="ledger"]').isDisabled(),
			false,
		);
		await page.click('[data-item="ledger"]');
		await page.click('[data-slot="0"]');
		await page.click("#save-office");
		assert.ok(await page.isVisible(".reward-ledger"));
		await page.click("#close");
		await page.click("#chart");
		await page.click("[data-zoom=fit]");
		await page.screenshot({ path: `.local/records-chart-${width}.png` });
		await page.click(".map [data-skill=R3]");
		await page.click("#close");
		assert.equal(await page.textContent("#order h3"), "Chain of Custody");
		await page.click("#shift");
		await page.click("#reset");
		await page.click("#confirm");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		const restored = await read();
		assert.equal(restored.records.solved, 3);
		assert.equal(restored.records.cited, 1);
		assert.equal(restored.lastShift.records, 195);
		assert.equal(restored.staff.shelf[0], "ledger");
		assert.equal(restored.recordsEarned, 0);
		assert.equal(restored.owned.includes("R3"), false);
		await page.click("#archive");
		await page.click("[data-floor=records]");
		assert.match(await page.innerText("#contents"), /B4/);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"Records investigations, payout and cross-department unlocks passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
