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
					wallet: 10000,
					departments: ["Records"],
					owned: ["S", "A1", "A2"],
					it: undefined,
					itEarned: undefined,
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
		await openFloor("it");
		await capture("it");
		await click("[data-route-it=delay]");
		await click("[data-it=test]");
		assert.deepEqual(await page.locator(".test-card td").allTextContents(), [
			"+30",
			"+20",
			"+30",
			"+60",
		]);
		await capture("trial");
		assert.equal((await read()).it.active, false);
		assert.ok(await page.isDisabled("[data-it-buy=I1]"));
		await click("[data-it=apply]");
		await click("[data-it=guard]");
		await click("[data-it-buy=I1]");
		await click("[data-it-buy=I2]");
		await click("[data-event=appeals]");
		await click("[data-route-it=express]");
		await click("[data-it=apply]");
		assert.equal((await read()).it.rules.length, 2);
		await click("[data-floor=chart]");
		const node = await page.locator(".map [data-skill=I1]").boundingBox();
		assert.ok(node && node.x >= 0 && node.x + node.width <= width + 1);
		await click("#close");
		for (let i = 0; i < 5; i++) {
			await click("#stamp");
			await page.clock.runFor(300);
		}
		assert.equal((await read()).it.jobs[0].pay, 30);
		await page.evaluate(() => window.dispatchEvent(new Event("blur")));
		const frozen = await read();
		await page.clock.fastForward(65000);
		await page.evaluate(() => window.dispatchEvent(new Event("focus")));
		assert.equal(
			(await read()).it.jobs[0].remaining,
			frozen.it.jobs[0].remaining,
		);
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await page.clock.fastForward(16000);
		await page.clock.runFor(400);
		await openFloor("appeals");
		await click("[data-ruling=deny]");
		assert.equal((await read()).itEarned, 50);
		await click("#close");
		await openFloor("hell");
		await click("[data-serve='1']");
		await click("[data-hell-buy=Q1]");
		await click("[data-hell-buy=I3]");
		await click("[data-seat='2']");
		await page.clock.fastForward(61000);
		await page.clock.runFor(300);
		assert.match(await page.innerText("#hold-status"), /50 banked/i);
		await click("#close");
		await click("#repeat");
		await page.clock.runFor(800);
		await click("#repeat");
		assert.ok((await read()).it.holdMs >= 60000);
		await page.clock.runFor(300);
		const before = await read();
		await click("#stamp");
		assert.equal((await read()).manualEarned - before.manualEarned, 54);
		await openFloor("reincarnation");
		await click("[data-life-action=release]");
		await click("#close");
		await page.clock.runFor(400);
		await click("#repeat");
		await page.clock.runFor(1400);
		assert.equal(await page.getAttribute("#repeat", "aria-pressed"), "false");
		assert.match(await page.innerText("#name"), /Ginny/i);
		await openFloor("it");
		await page.locator(".lines-it").scrollIntoViewIfNeeded();
		await capture("connected");
		await click("[data-unplug=appeals]");
		assert.equal((await read()).it.rules.length, 1);
		await click("#close");
		await click("#shift");
		assert.match(await page.innerText("#income"), /50 IT/i);
		await click("#reset");
		await click("#confirm");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		const saved = await read();
		assert.equal(saved.it.holdMs, 0);
		assert.equal(saved.lastShift.it, 50);
		assert.equal(saved.it.rules[0].source, "intake");
		assert.deepEqual(errors, []);
		console.log(
			width,
			"IT preview, live routing, pause, manual hold bonus, Repeat guard and reset passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
