import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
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
		await page.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: resolve(`dist${path === "/" ? "/index.html" : path}`),
			});
		});
		await page.addInitScript(
			({ saveSlot, saved }) => {
				localStorage.setItem(saveSlot, JSON.stringify(saved));
			},
			{
				saveSlot,
				saved: {
					...fresh(Date.now()),
					highest: 1,
					wallet: 125,
					manualEarned: 1000,
					owned: ["S", "M1", "M2"],
					sound: false,
					music: false,
				},
			},
		);
		const read = () =>
			page.evaluate(
				(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
				saveSlot,
			);
		const focusByKeyboard = async (selector: string) => {
			for (let i = 0; i < 120; i++) {
				if (
					await page.evaluate(
						(target) => document.activeElement?.matches(target) ?? false,
						selector,
					)
				)
					return;
				await page.keyboard.press("Tab");
			}
			assert.fail(`Keyboard focus did not reach ${selector}`);
		};
		const activate = async (
			selector: string,
			key: "Enter" | "Space" = "Enter",
		) => {
			await focusByKeyboard(selector);
			await page.waitForSelector("#blocked", { state: "hidden" });
			assert.ok(
				await page
					.locator(selector)
					.evaluate((el) => el === document.activeElement),
				`Lost focus on ${selector}`,
			);
			await page.keyboard.press(key);
		};

		await page.goto(origin);
		await page.waitForSelector("#blocked", { state: "hidden" });
		const stamps = (await read()).stamps;

		await activate("#shift");
		await activate('[data-floor="achievements"]');
		assert.equal(await page.locator(".ledger article").count(), 111);
		assert.equal(await page.locator(".ledger .earned").count(), 4);
		assert.equal(await page.locator(".ledger .locked").count(), 107);
		assert.ok(
			await page
				.locator("#contents")
				.evaluate((el) => el.scrollWidth <= el.clientWidth),
		);
		await page.screenshot({ path: `.local/achievements-${width}.png` });
		await page.locator(".ledger article").last().scrollIntoViewIfNeeded();
		await page.locator(".ledger button").click();
		await page.locator("#close").click();
		await activate("#elevator");
		assert.ok(await page.locator(".directory").isVisible());
		await activate('[data-floor="appeals"]');
		assert.ok(await page.locator('[data-testid="appeals-floor"]').isVisible());
		await activate('[data-testid="ruling-deny"]', "Space");
		assert.equal((await read()).appeals.history.length, 1);

		await activate('[data-floor="chart"]');
		await focusByKeyboard('.map [data-skill="C1"]');
		assert.equal((await read()).owned.includes("C1"), false);
		await page.keyboard.press("p");
		assert.ok(await page.locator(".route-list").isVisible());
		await activate('.map [data-skill="C1"]');
		assert.deepEqual((await read()).owned, ["S", "M1", "M2", "C1"]);

		await activate("#return-room");
		assert.ok(await page.locator('[data-testid="appeals-floor"]').isVisible());
		assert.ok(
			await page
				.locator('[data-floor="chart"]')
				.evaluate((el) => el === document.activeElement),
			"Chart return restores focus to the room's chart control",
		);
		assert.equal((await read()).stamps, stamps);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"keyboard elevator, orientation, chart pin, purchase and return passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
