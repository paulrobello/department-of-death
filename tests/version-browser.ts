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
	page.setDefaultTimeout(6000);
	const origin = "http://127.0.0.1:4319";
	const requests: string[] = [];
	const errors: string[] = [];
	let remote = manifest.id;
	page.on("pageerror", (e) => errors.push(e.message));
	await page.route(`${origin}/**`, (route) => {
		const { pathname } = new URL(route.request().url());
		if (pathname === "/version.json")
			return route.fulfill({ json: { id: remote } });
		if (pathname === "/") requests.push(route.request().url());
		return route.fulfill({
			path: `dist${pathname === "/" ? "/index.html" : pathname}`,
		});
	});
	await page.goto(`${origin}/?version-poll=1`);
	assert.equal(
		await page.evaluate(() => Reflect.get(window, "__APP_BUILD")),
		manifest.id,
	);
	await page.click("#save-uniform");
	await page.click("#stamp");
	await page.click("#chart");
	remote = "abcdef012345";
	const alert = page.locator("#update");
	async function topmost(): Promise<void> {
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
	}
	await topmost();
	assert.equal(requests.length, 1);
	await Promise.all([
		page.waitForEvent("load"),
		page.getByRole("button", { name: "Reload" }).click(),
	]);
	assert.equal(new URL(requests[1]).searchParams.get("v"), remote);
	await page.waitForSelector("#blocked", { state: "hidden" });
	assert.equal(await page.locator("#wallet").innerText(), "1");
	await page.getByRole("button", { name: "Later" }).click();
	await page.waitForTimeout(1200);
	assert.equal(await alert.count(), 0);
	assert.equal(requests.length, 2);
	await page.click("#shift");
	await page.click("#install-entry");
	remote = "123456789abc";
	await topmost();
	await page.getByRole("button", { name: "Later" }).click();
	await page.keyboard.press("Escape");
	await page.keyboard.press("Escape");
	remote = "0123456789ab";
	await page.goto(`${origin}/?version-poll=1&keep=1#desk`);
	await topmost();
	assert.equal(requests.length, 4);
	assert.equal(new URL(requests[3]).searchParams.get("v"), remote);
	assert.equal(page.url(), `${origin}/?version-poll=1&keep=1#desk`);
	assert.deepEqual(errors, []);
	console.log(
		"Startup refresh guard, save continuity, notices over chart and install, Reload and Later passed",
	);
} finally {
	await browser.close();
}
