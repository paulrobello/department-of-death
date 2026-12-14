import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const browser = await chromium.launch({
	channel: "chromium",
	headless: true,
	args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});

const live = process.argv[2] === "--live";
const origin = "https://death.pardev.net";
const galleryUrl = `${origin}/gallery/`;
const widths = [1440, 390];

const localRoute = async (route: import("playwright").Route) => {
	const requestUrl = new URL(route.request().url());
	const path = requestUrl.pathname.replace(/\/$/, "/index.html");
	return route.fulfill({ path: `dist${path}` });
};

try {
	await mkdir(".local", { recursive: true });
	for (const width of widths) {
		const context = await browser.newContext({
			viewport: { width, height: 900 },
			hasTouch: width === 390,
			reducedMotion: "reduce",
		});
		const page = await context.newPage();
		page.setDefaultTimeout(8000);
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		if (!live) await page.route(`${origin}/**`, localRoute);

		await page.goto(galleryUrl);
		await page.locator("#shot").waitFor({ state: "visible" });
		await page.locator("[data-shot]").first().waitFor({ state: "visible" });
		const shots = page.locator("[data-shot]");
		const shotCount = await shots.count();
		assert.equal(shotCount, 25);
		assert.equal(await shots.first().getAttribute("data-shot"), "intake");
		assert.equal(await shots.nth(1).getAttribute("data-shot"), "elevator");

		const slugs = await shots.evaluateAll((buttons) =>
			buttons.map((button) => button.getAttribute("data-shot")),
		);
		assert.equal(
			new Set(slugs).size,
			shotCount,
			"screenshot slugs must be unique",
		);
		await page.locator("#photos img, #shot").evaluateAll(async (images) =>
			Promise.all(
				images.map(async (element) => {
					const image = element as HTMLImageElement;
					image.loading = "eager";
					await image.decode();
				}),
			),
		);
		assert.ok(
			await page.evaluate(
				() =>
					document.documentElement.scrollWidth <=
					document.documentElement.clientWidth + 1,
			),
			`${width}px gallery overflows horizontally`,
		);
		await page.screenshot({
			path: `.local/gallery-${width}.png`,
		});

		for (let index = 0; index < shotCount; index++) {
			const slug = slugs[index];
			assert.ok(slug);
			if (width === 390) await shots.nth(index).tap();
			else await shots.nth(index).click();
			assert.equal(new URL(page.url()).hash, `#${slug}`);
			await page
				.locator("#shot")
				.evaluate((image: HTMLImageElement) => image.decode());
			assert.equal(
				await page.locator("#original").getAttribute("href"),
				await page.locator("#shot").getAttribute("src"),
			);
		}

		await shots.first().click();
		assert.equal(new URL(page.url()).hash, "#intake");
		await page.click("#next");
		assert.equal(new URL(page.url()).hash, "#elevator");
		await page.click("#prev");
		assert.equal(new URL(page.url()).hash, "#intake");
		await page.click("#expand");
		const viewer = page.locator("dialog#viewer");
		await assert.doesNotReject(() => viewer.waitFor({ state: "visible" }));
		await viewer
			.locator("#full-shot")
			.evaluate((image: HTMLImageElement) => image.decode());
		await page.click("#forward");
		assert.equal(new URL(page.url()).hash, "#elevator");
		await page.keyboard.press("ArrowLeft");
		assert.equal(new URL(page.url()).hash, "#intake");
		await page.keyboard.press("Escape");
		await assert.doesNotReject(() => viewer.waitFor({ state: "hidden" }));

		assert.ok(
			["/", "../"].includes(
				(await page.locator("#play").getAttribute("href")) ?? "",
			),
		);
		for (const [filter, count] of [
			["mobile", 3],
			["desktop", 22],
			["all", 25],
		] as const) {
			await page.click(`[data-filter="${filter}"]`);
			assert.equal(await page.locator("[data-shot]:visible").count(), count);
			assert.equal(
				await page.locator('[data-shot][aria-current="true"]:visible').count(),
				1,
			);
		}
		assert.deepEqual(errors, []);
		assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), []);
		await context.close();
		console.log(`${width}px gallery passed`);
	}

	const context = await browser.newContext({
		viewport: { width: 1440, height: 900 },
	});
	const page = await context.newPage();
	if (!live) await page.route(`${origin}/**`, localRoute);
	await page.goto(`${galleryUrl}#elevator`);
	await page.locator('#shot[src$="elevator.jpg"]').waitFor();
	await page.locator("#shot").waitFor({ state: "visible" });
	assert.equal(new URL(page.url()).hash, "#elevator");
	await context.close();
} finally {
	await browser.close();
}
