import { strict as assert } from "node:assert";
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
const manifest = JSON.parse(await readFile("dist/version.json", "utf8"));

const browser = await chromium.launch({
	channel: "chromium",
	headless: true,
	args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
try {
	const page = await browser.newPage();
	page.setDefaultTimeout(5000);
	const origin = "http://127.0.0.1:4319";
	await page.route(origin + "/**", (route) => {
		const { pathname } = new URL(route.request().url());
		if (pathname === "/version.json")
			return route.fulfill({ json: { id: "abcdef012345" } });
		return route.fulfill({
			path: "dist" + (pathname === "/" ? "/index.html" : pathname),
		});
	});
	await page.goto(origin + "/?version-poll=1");
	assert.equal(
		await page.evaluate(() => Reflect.get(window, "__APP_BUILD")),
		manifest.id,
	);
	await page.click("#chart");
	const alert = page.locator("#update");
	await alert.waitFor();
	assert.ok(
		await alert.evaluate((el) => {
			const rect = el.getBoundingClientRect();
			return (
				getComputedStyle(el).opacity === "1" &&
				el.contains(
					document.elementFromPoint(
						rect.x + rect.width / 2,
						rect.y + rect.height / 2,
					),
				)
			);
		}),
	);
	await Promise.all([
		page.waitForEvent("load"),
		page.getByRole("button", { name: "Reload" }).click(),
	]);
	await page.getByRole("button", { name: "Later" }).click();
	await page.waitForTimeout(1200);
	assert.equal(await alert.count(), 0);
	console.log("Build ID, update over chart, reload, dismissal passed");
} finally {
	await browser.close();
}
