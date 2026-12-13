import assert from "node:assert/strict";
import { chromium } from "playwright";
import { fresh } from "../src/game";

const browser = await chromium.launch({
	channel: "chromium",
	headless: true,
	args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});

try {
	const page = await browser.newPage({
		viewport: { width: 1440, height: 844 },
	});
	page.setDefaultTimeout(6000);
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	const origin = "https://death.pardev.net";
	const saveSlot = "department-of-death.intake.v1";
	const now = Date.now();
	await page.clock.install({ time: now });
	await page.route(`${origin}/**`, (route) => {
		const path = new URL(route.request().url()).pathname;
		return route.fulfill({
			path: `dist${path === "/" ? "/index.html" : path}`,
		});
	});
	await page.addInitScript(
		({ saveSlot, saved }) => {
			Object.defineProperty(document, "hidden", {
				configurable: true,
				get: () =>
					(window as Window & { __pauseHidden?: boolean }).__pauseHidden ??
					false,
			});
			Object.defineProperty(document, "visibilityState", {
				configurable: true,
				get: () =>
					(window as Window & { __pauseHidden?: boolean }).__pauseHidden
						? "hidden"
						: "visible",
			});
			Object.defineProperty(document, "hasFocus", {
				configurable: true,
				value: () =>
					(window as Window & { __pauseFocused?: boolean }).__pauseFocused ??
					false,
			});
			(window as Window & { __pauseFocused?: boolean }).__pauseFocused = false;
			(window as Window & { __pauseHidden?: boolean }).__pauseHidden = false;
			if (!localStorage.getItem(saveSlot))
				localStorage.setItem(saveSlot, JSON.stringify(saved));
		},
		{
			saveSlot,
			saved: {
				...fresh(now),
				wallet: 5000,
				manualEarned: 250000,
				highest: 3,
				owned: ["S", "A1", "A2"],
				departments: ["Personnel"],
				staff: {
					active: true,
					hired: ["mabel"],
					posts: { auto: "mabel" },
					fulfilled: [],
					shelf: [null, null, null],
				},
			},
		},
	);
	const read = () =>
		page.evaluate(
			(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
			saveSlot,
		);
	const core = (state: Record<string, number>) => ({
		wallet: state.wallet,
		stamps: state.stamps,
		manualEarned: state.manualEarned,
		autoEarned: state.autoEarned,
		appealEarned: state.appealEarned,
	});

	await page.goto(origin);
	const initial = core(await read());
	await page.clock.runFor(3000);
	assert.deepEqual(core(await read()), initial);
	assert.ok(await page.locator("#blocked").isVisible());

	await page.evaluate(() => {
		(window as Window & { __pauseFocused?: boolean }).__pauseFocused = true;
		window.dispatchEvent(new Event("focus"));
		document.dispatchEvent(new Event("visibilitychange"));
	});
	await page.locator("#blocked").waitFor({ state: "hidden" });
	await page.locator("#repeat").click();
	await page.clock.runFor(800);
	await page.evaluate(() => {
		Reflect.set(window, "__pauseFocused", false);
		window.dispatchEvent(new Event("blur"));
	});
	const paused = core(await read());
	const steam = () =>
		page
			.locator(".coffee")
			.evaluate((el) =>
				el.getAnimations({ subtree: true }).map((a) => a.playState),
			);
	assert.deepEqual(await steam(), ["paused", "paused"]);
	await page.clock.runFor(3000);
	assert.deepEqual(core(await read()), paused);
	assert.ok(await page.locator("#blocked").isVisible());

	await page.evaluate(() => {
		const win = window as Window & { __pauseHidden?: boolean };
		win.__pauseHidden = true;
		document.dispatchEvent(new Event("visibilitychange"));
	});
	await page.clock.runFor(2000);
	assert.deepEqual(core(await read()), paused);
	await page.evaluate(() => {
		(window as Window & { __pauseHidden?: boolean }).__pauseHidden = false;
		document.dispatchEvent(new Event("visibilitychange"));
	});
	await page.clock.runFor(2000);
	assert.deepEqual(core(await read()), paused);

	await page.evaluate(() => {
		(window as Window & { __pauseFocused?: boolean }).__pauseFocused = true;
		window.dispatchEvent(new Event("focus"));
	});
	await page.locator("#blocked").waitFor({ state: "hidden" });
	await page.clock.runFor(2500);
	const resumed = core(await read());
	assert.ok(resumed.autoEarned > paused.autoEarned);
	assert.equal(resumed.stamps, paused.stamps);
	assert.deepEqual(await steam(), ["running", "running"]);
	await page.emulateMedia({ reducedMotion: "reduce" });
	assert.deepEqual(await steam(), []);

	await page.evaluate(() => {
		const win = window as Window & {
			__pauseFocused?: boolean;
			__pauseHidden?: boolean;
		};
		win.__pauseFocused = false;
		win.__pauseHidden = true;
		document.dispatchEvent(new Event("visibilitychange"));
	});
	const beforeReload = core(await read());
	await page.reload();
	await page.clock.runFor(3000);
	assert.deepEqual(core(await read()), beforeReload);
	assert.ok(await page.locator("#blocked").isVisible());
	assert.deepEqual(errors, []);
	console.log(
		"Unfocused, blur, hidden/show, focus resume and inactive reload pause passed",
	);
} finally {
	await browser.close();
}
