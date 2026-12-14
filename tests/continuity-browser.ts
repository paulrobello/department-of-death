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
					wallet: 12000,
					departments: ["Records", "Personnel"],
					owned: ["J1"],
					decor: undefined,
					hiddenHosts: undefined,
					plainLift: undefined,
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
		await click("#elevator");
		await capture("lift");
		assert.ok(await page.isVisible(".cutaway-grid"));
		await click("#lift-mode");
		assert.equal(await page.locator(".cutaway-grid").count(), 0);
		await click("#lift-mode");
		await click("[data-floor=appeals]");
		await click("[data-ruling=deny]");
		assert.match(await page.innerText(".host-strip"), /widow/i);
		await click("[data-host=hide]");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("appeals");
		await click("[data-host=show]");
		assert.match(await page.innerText(".host-strip"), /widow/i);
		await click("[data-return]");
		await click("#close");
		await click("#stamp");
		const before = await read();
		await capture("amendment");
		await click("#linked-case");
		assert.match(await page.innerText(".previous-file"), /Bernard Whitmore/i);
		assert.equal((await read()).seen, before.seen);
		await click("#close");
		await page.clock.runFor(400);
		await click("#stamp");
		await click("#archive");
		await click("[data-prior]");
		await click("[data-floor=archive]");
		await click("#close");
		await openFloor("reincarnation");
		await click("[data-life-action=release]");
		await click("#close");
		await page.clock.runFor(400);
		await click("#stamp");
		await click("#linked-case");
		assert.match(await page.innerText(".previous-file"), /accountant/i);
		await click("#close");
		await openFloor("private-office");
		const start = await read();
		for (const [kind, id] of [
			["furniture", "velvet-sofa"],
			["lighting", "moon-lantern"],
			["window", "garden"],
		]) {
			await click(`[data-decor-tab=${kind}]`);
			const money = (await read()).wallet;
			await click(`[data-decor-id=${id}]`);
			assert.equal((await read()).wallet, money);
			await click("#equip");
		}
		assert.equal((await read()).wallet, start.wallet - 6600);
		await capture("studio");
		await click("[data-decor-tab=furniture]");
		await click("[data-decor-id=filing-cabinet]");
		await click("#equip");
		await click("[data-decor-id=velvet-sofa]");
		await click("#equip");
		assert.equal((await read()).wallet, start.wallet - 6600);
		await click("#close");
		await click("#shift");
		await click("#reset");
		await click("#confirm");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		const saved = await read();
		assert.equal(saved.decor.furniture, "velvet-sofa");
		assert.equal(saved.decor.window, "garden");
		assert.deepEqual(errors, []);
		console.log(
			width,
			"illustrated lift, host dialogue, linked files and decor passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
