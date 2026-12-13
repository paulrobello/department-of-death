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
	assert.deepEqual(errors, []);
	console.log(
		"First visit, dismissal, manual instructions, native prompt handoff, suppression and installed mode passed",
	);
} finally {
	await browser.close();
}
