import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
const browser = await chromium.launch({
	channel: "chromium",
	headless: true,
	args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
try {
	await mkdir(".local", { recursive: true });
	for (const width of [1440, 390]) {
		const p = await browser.newPage({
			viewport: { width, height: 900 },
			hasTouch: width === 390,
		});
		p.setDefaultTimeout(6000);
		const errors: string[] = [];
		p.on("pageerror", (e) => errors.push(e.message));
		const origin = "https://death.pardev.net";
		await p.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		await p.clock.install();
		await p.goto(origin);
		await p.waitForSelector("#save-uniform");
		await p.evaluate(() => document.fonts.ready);
		assert.equal(
			await p.getAttribute("button[data-visor=green]", "aria-pressed"),
			"true",
		);
		assert.equal(
			await p.getAttribute("button[data-logo=skull]", "aria-pressed"),
			"true",
		);
		for (const logo of ["skull", "ghost", "clock", "heart", "stamp", "star"]) {
			const button = p.locator(`button[data-logo=${logo}]`);
			await button.click();
			assert.equal(await button.getAttribute("aria-pressed"), "true");
			const colors = await button.evaluate((el) => {
				const icon = el.querySelector("svg");
				if (!icon) throw new Error("Missing mug logo");
				const style = getComputedStyle(icon);
				const detail = icon.querySelector(`[fill]:not([fill="none"]),[stroke]`);
				return {
					background: getComputedStyle(el).backgroundColor,
					body: style.fill,
					detail: detail
						? getComputedStyle(detail).getPropertyValue(
								detail.hasAttribute("stroke") ? "stroke" : "fill",
							)
						: null,
				};
			});
			assert.notEqual(colors.body, colors.background);
			if (["skull", "ghost", "clock"].includes(logo))
				assert.equal(colors.detail, colors.background, logo);
			await p
				.locator(".logo-choices")
				.screenshot({ path: `.local/logos-${width}-${logo}.png` });
		}
		await p.click("button[data-visor=blue]");
		await p.click("button[data-logo=heart]");
		await p.screenshot({ path: `.local/customize-${width}.png` });
		assert.ok(
			await p
				.locator("#contents")
				.evaluate((el) => el.scrollWidth <= el.clientWidth),
		);
		await p.click("#save-uniform");
		await p.reload();
		await p.waitForSelector("#blocked", { state: "hidden" });
		assert.equal(await p.locator("#file").isVisible(), false);
		assert.equal(await p.getAttribute("#visor", "data-visor"), "blue");
		assert.equal(await p.getAttribute("#emblem", "data-logo"), "heart");
		await p.screenshot({ path: `.local/custom-${width}.png`, fullPage: true });
		await p.click("#shift");
		await p.click("#uniform");
		await p.click("button[data-visor=red]");
		await p.click("button[data-logo=ghost]");
		await p.click("#save-uniform");
		assert.equal(await p.getAttribute("#visor", "data-visor"), "red");
		await p.screenshot({ path: `.local/red-${width}.png` });
		if (width === 1440) {
			await p.clock.pauseAt(
				new Date(await p.evaluate(() => Date.now() + 1000)),
			);
			await p.clock.fastForward(50000);
			assert.equal(await p.locator(".coffee-ghost").count(), 0);
			await p.clock.fastForward(101000);
			const guest = p.locator(".coffee-ghost");
			await guest.waitFor({ state: "attached" });
			await guest.evaluate((el) => {
				const animation = el.getAnimations()[0];
				animation.pause();
				animation.currentTime = 1500;
			});
			await p.screenshot({ path: ".local/ghost.png" });
			const bounds = await guest.boundingBox(),
				cup = await p.locator(".coffee").boundingBox();
			assert.ok(
				bounds &&
					cup &&
					bounds.y > cup.y + cup.height * 0.25 &&
					bounds.y + bounds.height < cup.y + cup.height * 0.94,
			);
			await guest.evaluate((el) => el.getAnimations()[0].finish());
			await guest.waitFor({ state: "detached" });
		}
		assert.deepEqual(errors, []);
		console.log(width, "uniform preview and persistence passed");
		await p.close();
	}
} finally {
	await browser.close();
}
