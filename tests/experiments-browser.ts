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
					departments: ["Personnel"],
					owned: ["S", "A1"],
					temporal: undefined,
					parallel: undefined,
					entropy: undefined,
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
		await openFloor("temporal");
		await click("[data-temporal=inspect]");
		await page.clock.fastForward(11000);
		await page.clock.runFor(350);
		await capture("ledger");
		assert.match(await page.innerText("#time-total"), /20 souls/);
		await click("[data-temporal=arm]");
		await click("#close");
		await click("#stamp");
		assert.equal((await read()).manualEarned, 250024);
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		assert.equal((await read()).temporal.used, true);
		await openFloor("parallel");
		await click("[data-parallel=open]");
		await click("[data-parallel-assign=mabel][data-post-id=auto]");
		await capture("officeB");
		assert.deepEqual((await read()).staff.posts, {});
		await click("[data-parallel=review]");
		await click("[data-parallel=cancel]");
		assert.deepEqual((await read()).staff.posts, {});
		await click("[data-parallel=review]");
		await click("[data-parallel=apply]");
		assert.equal((await read()).staff.posts.auto, "mabel");
		await click("#close");
		await openFloor("entropy");
		await click("[data-entropy=inspect]");
		await click("[data-machine=S]");
		await capture("recycle");
		assert.deepEqual((await read()).entropy.retired, []);
		await click("[data-entropy=apply]");
		assert.deepEqual((await read()).entropy.retired, ["S"]);
		await click("[data-floor=chart]");
		const entry = await page.locator(".map [data-skill=G1]").boundingBox();
		assert.ok(entry && entry.x >= 0 && entry.x + entry.width <= width + 1);
		await click("#close");
		await page.clock.runFor(400);
		await click("#stamp");
		assert.equal((await read()).manualEarned, 250026);
		await click("#shift");
		await click("#reset");
		await click("#confirm");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		const save = await read();
		assert.equal(save.temporal.used, false);
		assert.equal(save.temporal.active, true);
		assert.equal(save.staff.posts.auto, "mabel");
		assert.deepEqual(save.entropy.retired, []);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"temporal replay, roster preview and swap, entropy and restructuring passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
