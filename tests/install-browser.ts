import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const origin = "https://death.pardev.net";
const browser = await chromium.launch({
	channel: "chromium",
	headless: true,
	args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
try {
	await mkdir(".local", { recursive: true });
	const page = await browser.newPage({
		viewport: { width: 1440, height: 900 },
	});
	page.setDefaultTimeout(4500);
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	await page.route(`${origin}/**`, (route) => {
		const path = new URL(route.request().url()).pathname;
		return route.fulfill({
			path: `dist${path === "/" ? "/index.html" : path}`,
		});
	});
	await page.addInitScript(() =>
		Object.defineProperty(navigator, "webdriver", { get: () => false }),
	);
	await page.goto(origin);
	const modal = page.locator("#install-dialog");
	await modal.waitFor();
	await page.evaluate(() => document.fonts.ready);
	await page.screenshot({ path: ".local/install.png" });
	await page.locator("#install-dismiss").click();
	await page.click("#save-uniform");
	await page.reload();
	await page.waitForSelector("#blocked", { state: "hidden" });
	assert.equal(await modal.isVisible(), false);
	await page.locator("#shift").click();
	await page.locator("#install-entry").click();
	await page.locator("#install-accept").click();
	assert.match(await page.locator("#install-help").innerText(), /install/i);
	await page.keyboard.press("Escape");
	await page.locator("#close").click();
	await page.setViewportSize({ width: 375, height: 812 });
	await page.goto(`${origin}/?installprompt`);
	await modal.waitFor();
	await page.screenshot({ path: ".local/install-mobile.png" });
	assert.ok(await modal.evaluate((el) => el.scrollWidth <= el.clientWidth));
	await page.evaluate(() => {
		const e = Object.assign(
			new Event("beforeinstallprompt", { cancelable: true }),
			{
				prompt: async () => {
					document.body.dataset.gesture = String(
						navigator.userActivation.isActive,
					);
					return { outcome: "accepted" };
				},
			},
		);
		window.dispatchEvent(e);
	});
	await page.locator("#install-accept").click();
	await modal.waitFor({ state: "hidden" });
	assert.equal(await page.getAttribute("body", "data-gesture"), "true");
	await page.locator("#shift").click();
	assert.ok(await page.locator("#install-entry").isDisabled());
	await page.goto(`${origin}/?installprompt&noinstall`);
	await page.waitForSelector("#blocked", { state: "hidden" });
	assert.equal(await modal.isVisible(), false);
	await page.addInitScript(() =>
		Object.defineProperty(navigator, "standalone", { value: true }),
	);
	await page.goto(`${origin}/?installprompt`);
	await page.waitForSelector("#blocked", { state: "hidden" });
	assert.equal(await modal.isVisible(), false);
	await page.locator("#shift").click();
	assert.ok(await page.locator("#install-entry").isDisabled());
	await page.click("#close");
	const cdp = await page.context().newCDPSession(page);
	const lessonKey = "department-of-death.training.chart";
	for (const [width, height, top, bottom, side] of [
		[393, 852, 59, 34, 0],
		[852, 393, 0, 21, 59],
		[393, 852, 0, 0, 0],
		[1920, 1080, 0, 0, 0],
	] as const) {
		await page.setViewportSize({ width, height });
		await cdp.send("Emulation.setSafeAreaInsetsOverride", {
			insets: { top, bottom, left: side, right: side },
		});
		await page.evaluate((key) => localStorage.removeItem(key), lessonKey);
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await page.evaluate(() => window.scrollTo(0, 0));
		const app = await page.locator("#app").boundingBox();
		assert.ok(app && app.x >= side && app.x + app.width <= width - side);
		if (width < height) {
			const title = await page.locator(".masthead").boundingBox();
			assert.equal(title?.y, top);
			assert.ok(
				await page
					.locator(".totals")
					.evaluate((el, y) => el.getBoundingClientRect().top >= y, top),
			);
		}
		await page.screenshot({ path: `.local/safe-${width}-${top}.png` });
		await page.click("#chart");
		const dialog = await page.locator("#file").boundingBox();
		assert.deepEqual(dialog, {
			x: side,
			y: top,
			width: width - 2 * side,
			height: height - top - bottom,
		});
		const room = page.locator("#room-lesson");
		const assertFrameInsideSafeArea = async (stage: string) => {
			const frame = await page.locator("#chart-frame").boundingBox();
			assert.ok(
				frame &&
					frame.height >= 140 &&
					Math.abs(frame.y + frame.height - height + bottom) < 1,
				`${stage} ${width}x${height}: ${JSON.stringify(frame)}`,
			);
		};
		assert.ok(await room.isVisible(), "first visit opens the chart lesson");
		await assertFrameInsideSafeArea("first visit");
		const steps = await room.locator("h3 span").innerText();
		const total = Number(steps.split("/")[1]);
		for (let step = 2; step <= total; step++) {
			await page.click('#room-lesson [data-lesson="next"]');
			await assertFrameInsideSafeArea(`lesson step ${step}`);
		}
		for (const skill of ["S", "B4"]) {
			await page.locator(`#chart-map [data-skill="${skill}"]`).focus();
			await assertFrameInsideSafeArea(`inspecting ${skill}`);
		}
		await page.screenshot({ path: `.local/full-chart-${width}-${top}.png` });
		await page.click('#room-lesson [data-lesson="skip"]');
		assert.ok(await room.isHidden());
		await assertFrameInsideSafeArea("dismissal");
		await page.click("#tutorial");
		assert.ok(await room.isVisible(), "tutorial button replays the lesson");
		await assertFrameInsideSafeArea("replay");
		await page.click("#close");
	}
	assert.deepEqual(errors, []);
	console.log(
		"First visit, replay and dismissal of the chart lesson, manual instructions, native prompt handoff, suppression, installed mode and safe-area bounds passed",
	);
} finally {
	await browser.close();
}
