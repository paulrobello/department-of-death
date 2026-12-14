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
		viewport: { width: 390, height: 844 },
		hasTouch: true,
	});
	page.setDefaultTimeout(6000);
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	const origin = "https://death.pardev.net";
	const saveSlot = "department-of-death.intake.v1";
	const seeded = {
		...fresh(1700000000000),
		wallet: 4321,
		manualEarned: 250000,
		autoEarned: 765,
		appealEarned: 123,
		stamps: 17,
		seen: 9,
		highest: 3,
		packages: 4,
		owned: ["A2", "P1", "M1"],
		departments: ["Personnel"],
		caseSeed: 246813579,
		sound: false,
		music: false,
		staff: {
			active: true,
			hired: ["mabel", "kevin"],
			posts: { stamp: "mabel", auto: "kevin" },
			fulfilled: ["mabel"],
			shelf: ["stamp", "ghost", null],
		},
	};
	await page.route(`${origin}/**`, (route) => {
		const path = new URL(route.request().url()).pathname;
		return route.fulfill({
			path: `dist${path === "/" ? "/index.html" : path}`,
		});
	});
	await page.addInitScript(
		({ saveSlot, seeded }) => {
			if (!localStorage.getItem(saveSlot))
				localStorage.setItem(saveSlot, JSON.stringify(seeded));
		},
		{ saveSlot, seeded },
	);
	const read = () =>
		page.evaluate(
			(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
			saveSlot,
		);

	await page.clock.install({ time: Date.now() - 2000 });
	await page.clock.pauseAt(Date.now());
	await page.goto(origin);
	await page.waitForSelector("#blocked", { state: "hidden" });
	await page.click("#shift");
	assert.equal(await page.locator("#new-game").isVisible(), true);

	assert.equal(
		await page
			.locator("#new-game")
			.evaluate((el) => getComputedStyle(el).backgroundColor),
		"rgb(188, 48, 32)",
	);
	await page.locator("#new-game").scrollIntoViewIfNeeded();
	await page.screenshot({ path: ".local/new-button.png" });
	await page.tap("#new-game");
	assert.equal((await read()).wallet, seeded.wallet);
	assert.equal(
		await page.evaluate(() => document.activeElement?.id),
		"cancel-new-game",
	);
	assert.equal(await page.locator("#confirm-new-game").isVisible(), true);
	await page.screenshot({ path: ".local/restart.png" });
	const beforeCancel = await read();
	await page.click("#cancel-new-game");
	const afterCancel = await read();
	for (const key of [
		"wallet",
		"manualEarned",
		"autoEarned",
		"appealEarned",
		"stamps",
		"seen",
		"highest",
		"packages",
		"caseSeed",
		"sound",
		"music",
		"owned",
		"departments",
		"staff",
	] as const)
		assert.deepEqual(afterCancel[key], beforeCancel[key]);
	assert.equal(await page.locator("#confirm-new-game").count(), 0);

	await page.click("#new-game");
	await page.click("#confirm-new-game");
	const reset = await read();
	assert.equal(reset.wallet, 0);
	assert.equal(reset.stamps, 0);
	assert.equal(reset.seen, 0);
	assert.equal(reset.highest, 0);
	assert.equal(reset.packages, 0);
	assert.deepEqual(reset.owned, []);
	assert.deepEqual(reset.departments, []);
	assert.notEqual(reset.caseSeed, seeded.caseSeed);
	assert.deepEqual(reset.staff, {
		active: false,
		hired: ["mabel"],
		posts: {},
		fulfilled: [],
		shelf: [null, null, null],
	});
	assert.equal(reset.sound, false);
	assert.equal(reset.music, false);
	assert.equal(await page.locator("#file[open]").count(), 0);
	assert.equal(await page.locator(".map").count(), 0);
	assert.equal(await page.locator(".records article").count(), 0);

	await page.locator("#stamp").click();
	const firstStamp = await read();
	assert.equal(firstStamp.stamps, 1);
	assert.equal(firstStamp.seen, 1);
	assert.equal(firstStamp.highest, 0);
	assert.equal(firstStamp.sound, false);
	assert.equal(firstStamp.music, false);

	await page.reload();
	await page.waitForSelector("#blocked", { state: "hidden" });
	const persisted = await read();
	assert.equal(persisted.stamps, 1);
	assert.equal(persisted.seen, 1);
	assert.equal(persisted.highest, 0);
	assert.equal(persisted.sound, false);
	assert.equal(persisted.music, false);
	assert.equal(await page.locator("#file[open]").count(), 0);
	assert.deepEqual(errors, []);
	console.log(
		"New game cancel, reset, first stamp and reload persistence passed",
	);
} finally {
	await browser.close();
}
