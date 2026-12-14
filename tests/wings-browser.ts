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
					departments: ["Records"],
					press: undefined,
					heaven: undefined,
					pressEarned: undefined,
					heavenEarned: undefined,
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
		await openFloor("press");
		await capture("news");
		assert.ok(await page.isDisabled("[data-press-buy=V1]"));
		await click("[data-press-piece=teacup-fact]");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("press");
		await click("[data-press-piece=teacup-callback]");
		assert.match(await page.innerText("[data-publish]"), /70/);
		await click("[data-publish]");
		assert.equal((await read()).wallet, 5070);
		await click("[data-press-buy=V1]");
		await click("[data-next-edition]");
		assert.match(await page.innerText(".press-room .callback"), /cabinet/);
		await click("[data-press-piece=elevator-spin]");
		await click("[data-floor=chart]");
		await page.waitForSelector(".map [data-skill=V1]");
		await click("#close");
		await openFloor("heaven");
		await capture("rooms");
		assert.ok(await page.isDisabled("[data-heaven-welcome]"));
		const assign = async (i: number, j: number) =>
			click(`[data-heaven-assign="${i}"][data-heaven-amenity="${j}"]`);
		await assign(0, 1);
		assert.ok(
			await page.isDisabled(
				"[data-heaven-assign='1'][data-heaven-amenity='1']",
			),
		);
		await assign(1, 0);
		await assign(2, 2);
		await assign(3, 0);
		await capture("assigned");
		const preview = Number(
			(await page.innerText("[data-heaven-welcome]")).match(/\d+/)?.[0],
		);
		await click("[data-heaven-welcome]");
		assert.equal((await read()).heavenEarned, preview);
		await click("[data-heaven-buy=W1]");
		await click("[data-heaven-buy=W2]");
		await click("[data-heaven-next]");
		await click("[data-plan=suggest]");
		const draft = (await read()).heaven.seats;
		assert.ok(!draft.includes(null));
		await click("#close");
		await click("#shift");
		await click("#reset");
		await click("#confirm");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		const saved = await read();
		assert.deepEqual(saved.heaven.seats, draft);
		assert.equal(saved.lastShift.heaven, preview);
		assert.equal(saved.lastShift.press, 70);
		assert.equal(saved.press.edition, 2);
		assert.deepEqual(saved.press.selected, ["elevator-spin"]);
		assert.equal(saved.wallet, 0);
		await openFloor("heaven");
		await click("[data-heaven-welcome]");
		assert.ok((await read()).wallet > 0);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"scandal publication, callbacks, room capacity, welcome, skills and reset passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
