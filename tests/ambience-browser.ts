import assert from "node:assert/strict";
import { chromium } from "playwright";
import { fresh } from "../src/game";
import { rooms } from "../src/ambience";
const browser = await chromium.launch({ channel: "chromium", headless: true });
try {
	for (const width of [390, 1440]) {
		const page = await browser.newPage({
			viewport: { width, height: 844 },
			hasTouch: width === 390,
		});
		const errors: string[] = [];
		page.on("pageerror", (err) => errors.push(err.message));
		const origin = "https://death.pardev.net";
		await page.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		await page.addInitScript(
			(save) => {
				localStorage.setItem(
					"department-of-death.intake.v1",
					JSON.stringify(save),
				);
				const probe = { starts: 0, stops: 0 };
				Object.assign(window, { probe });
				const start = AudioBufferSourceNode.prototype.start,
					stop = AudioBufferSourceNode.prototype.stop;
				AudioBufferSourceNode.prototype.start = function (
					...args: Parameters<typeof start>
				) {
					if (this.loop && this.buffer?.duration === 12) probe.starts++;
					return start.apply(this, args);
				};
				AudioBufferSourceNode.prototype.stop = function (
					...args: Parameters<typeof stop>
				) {
					if (this.loop && this.buffer?.duration === 12) probe.stops++;
					return stop.apply(this, args);
				};
			},
			{
				...fresh(Date.now()),
				departments: ["Personnel", "Records"],
				manualEarned: 250000,
				highest: 3,
				sound: true,
				music: true,
			},
		);
		const read = () =>
			page.evaluate(
				() => Reflect.get(window, "probe") as { starts: number; stops: number },
			);
		await page.goto(origin);
		await page.waitForSelector("#blocked", { state: "hidden" });
		for (const [i, room] of rooms.entries()) {
			await page.click("#elevator");
			await page.click(`[data-floor="${room}"]`);
			assert.deepEqual(await read(), { starts: i + 1, stops: i });
			await page.click("#close");
			await page.waitForFunction(
				(n) => Reflect.get(window, "probe").stops === n,
				i + 1,
			);
			assert.deepEqual(await read(), { starts: i + 1, stops: i + 1 });
		}
		await page.click("#music");
		await page.click("#elevator");
		await page.click("[data-floor=heaven]");
		assert.equal((await read()).starts, rooms.length);
		await page.click("#close");
		await page.click("#music");
		await page.click("#elevator");
		await page.click("[data-floor=temporal]");
		await page.evaluate(() => window.dispatchEvent(new Event("blur")));
		assert.deepEqual(await read(), {
			starts: rooms.length + 1,
			stops: rooms.length + 1,
		});
		await page.evaluate(() => window.dispatchEvent(new Event("focus")));
		await page.waitForFunction(
			(n) => Reflect.get(window, "probe").starts === n,
			rooms.length + 2,
		);
		await page.click("#close");
		await page.click("#sound");
		await page.click("#elevator");
		await page.click("[data-floor=legal]");
		assert.deepEqual(await read(), {
			starts: rooms.length + 2,
			stops: rooms.length + 2,
		});
		assert.deepEqual(errors, []);
		await page.close();
		console.log(
			width,
			"eight looping rooms, no overlap, sound and music mute, blur and return passed",
		);
	}
} finally {
	await browser.close();
}
