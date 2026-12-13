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
		const context = await browser.newContext({
			viewport: { width, height: 844 },
			hasTouch: width === 390,
		});
		const page = await context.newPage();
		page.setDefaultTimeout(6000);
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		const origin = "https://death.pardev.net";
		await page.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		const saveSlot = "department-of-death.intake.v1";
		await page.addInitScript(
			({ saveSlot, saved }) => {
				if (!localStorage.getItem(saveSlot))
					localStorage.setItem(saveSlot, JSON.stringify(saved));
			},
			{
				saveSlot,
				saved: {
					...fresh(Date.now()),
					mail: undefined,
					staff: undefined,
					autoEarned: 0,
					highest: 2,
					manualEarned: 10000,
					wallet: 690,
				},
			},
		);
		const read = () =>
			page.evaluate(
				(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
				saveSlot,
			);
		const assertDialogFits = async () => {
			const dialogs = page.locator('[role="dialog"], dialog');
			assert.ok((await dialogs.count()) > 0);
			for (let index = 0; index < (await dialogs.count()); index++) {
				assert.equal(
					await dialogs
						.nth(index)
						.evaluate((element) => element.scrollWidth <= element.clientWidth),
					true,
				);
			}
		};

		const now = Date.now();
		await page.clock.install({ time: now - 2000 });
		await page.clock.pauseAt(now);
		await page.goto(origin);
		await page.waitForSelector("#blocked", { state: "hidden" });
		await page.click("#elevator");
		await page.click('[data-floor="mailroom"]');
		await page.click('[data-tool="belt"]');
		await page.click('[data-cell="8"]');
		await page.click("#test-mail");
		await assertDialogFits();
		const letter = page.locator(".mail-letter");
		const frame = await page.locator(".mail-grid").boundingBox();
		await letter.evaluate((el) => {
			const animation = el.getAnimations()[0];
			animation.pause();
			animation.currentTime = 1600;
		});
		const point = await letter.boundingBox();
		assert.ok(
			frame &&
				point &&
				Math.abs(point.x + point.width / 2 - frame.x - frame.width / 2) < 3 &&
				Math.abs(point.y + point.height / 2 - frame.y - frame.height * 0.375) <
					3,
		);
		await page.screenshot({ path: `.local/mail-${width}.png`, fullPage: true });

		let saved = await read();
		assert.equal(saved.mail.live, null);
		assert.match(await page.locator("#rate").innerText(), /\+\d/);
		const levelOne = page.locator('[data-mail-buy="L1"]');
		assert.ok(await levelOne.isDisabled());

		await page.click("#apply-mail");
		assert.ok(await levelOne.isEnabled());
		assert.equal((await read()).wallet, 690);
		assert.equal(await page.textContent("#rate"), "+10 / sec");
		await levelOne.click();
		assert.ok((await read()).owned.includes("L1"));
		saved = await read();
		assert.equal(saved.mail.live[8].tool, "belt");
		await page.screenshot({
			path: `.local/mail-applied-${width}.png`,
			fullPage: true,
		});

		await page.click('[data-tool="erase"]');
		await page.click('[data-cell="8"]');
		await page.click("#test-mail");
		assert.ok(await page.locator("#apply-mail").isDisabled());
		await page.click("#undo-mail");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await page.click("#elevator");
		await page.click('[data-floor="mailroom"]');
		assert.equal((await read()).mail.live[8].tool, "belt");
		await page.click("[data-tool=splitter]");
		await page.click('[data-cell="9"]');
		await page.click("[data-tool=belt]");
		for (const index of [15, 21, 22])
			await page.click(`[data-cell="${index}"]`);
		await page.click("[data-tool=rotate]");
		await page.click('[data-cell="15"]');
		await page.click("#test-mail");
		assert.equal(await page.locator(".mail-letter").count(), 2);
		assert.equal((await read()).wallet, 290);
		assert.match(
			await page.innerText(".mail-quote"),
			/300 souls.*Short 10 souls/i,
		);
		assert.ok(await page.isDisabled("#apply-mail"));
		await page.screenshot({ path: `.local/parts-${width}.png` });
		await page.clock.runFor(1000);
		assert.ok(await page.isEnabled("#apply-mail"));
		await page.click("#apply-mail");
		assert.equal(await page.textContent("#rate"), "+20 / sec");
		assert.equal((await read()).wallet, 0);
		assert.equal((await read()).mail.stock.belt, 6);
		assert.equal((await read()).mail.stock.splitter, 1);
		await page.screenshot({ path: `.local/split-${width}.png` });
		assert.equal(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
			true,
		);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"Mailroom layout, preview, apply, undo and persistence passed",
		);
		await context.close();
	}
} finally {
	await browser.close();
}
