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
		await openFloor("personnel");
		await click("[data-post=stamp]");
		await click("#confirm-post");
		await click("[data-course=P1]");
		await click("[data-floor=chart]");
		await click("[data-zoom=fit]");
		await page.selectOption("#jump-skill", "N1");
		assert.equal(await page.innerText("#chart-scale"), "100%");
		assert.match(await page.innerText("#review"), /Previous Life/i);
		await capture("jump");
		await click("[data-visit=reincarnation]");
		assert.equal((await read()).wallet, 4700);
		await click("[data-life-action=release]");
		await click("[data-life-buy=N1]");
		await click("[data-life-buy=P4]");
		assert.equal((await read()).wallet, 2850);
		await click("[data-floor=chart]");
		assert.match(await page.innerText("#review"), /Previous Life/i);
		await click("#return-room");
		assert.ok(await page.isVisible(".lives"));
		await click("#close");
		await click("#stamp");
		await page.clock.runFor(400);
		await click("#shift");
		assert.ok(await page.isVisible(".pending-work [data-floor=intake]"));
		await click(".pending-work [data-floor=intake]");
		await click("#stamp");
		assert.equal((await read()).staff.trainee, "mabel");
		for (const form of ["cat", "frog"]) {
			await openFloor("reincarnation");
			await click(`[data-life-form=${form}]`);
			await click("[data-life-action=release]");
			await click("#close");
			await page.clock.runFor(400);
			await click("#stamp");
			await page.clock.runFor(400);
			await click("#stamp");
		}
		await openFloor("private-office");
		await click("[data-decor-tab=furniture]");
		await click("[data-decor-id=bone-desk]");
		await click("[data-floor=chart]");
		await click("#return-room");
		assert.match(await page.innerText("#equip"), /bone desk/i);
		await click("#undo-preview");
		await click("[data-item=pet]");
		await click("[data-slot='0']");
		await click("#save-office");
		await page.locator(".office-scene").scrollIntoViewIfNeeded();
		await capture("cat");
		await click("#close");
		await click("#shift");
		await click("#reset");
		await click("#confirm");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		assert.equal((await read()).staff.remembered, "mabel");
		await click("#stamp");
		assert.equal((await read()).wallet, 8);
		await openFloor("personnel");
		assert.match(await page.innerText(".people"), /remembers/i);
		assert.ok((await page.isEnabled("[data-course=P4]")) === false);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"chart travel, no accidental purchase, next-shift training and pet passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
