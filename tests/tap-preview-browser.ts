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
	const page = await browser.newPage({
		viewport: { width: 390, height: 844 },
		hasTouch: true,
		isMobile: true,
	});
	page.setDefaultTimeout(5000);
	const origin = "https://death.pardev.net";
	await page.route(`${origin}/**`, (route) => {
		const path = new URL(route.request().url()).pathname;
		return route.fulfill({
			path: `dist${path === "/" ? "/index.html" : path}`,
		});
	});
	const saveSlot = "department-of-death.intake.v1";
	await page.addInitScript(
		({ saveSlot, saved }) =>
			localStorage.setItem(saveSlot, JSON.stringify(saved)),
		{
			saveSlot,
			saved: { ...fresh(Date.now()), owned: ["S"], wallet: 500, sound: false },
		},
	);
	await page.goto(origin);
	await page.waitForSelector("#blocked", { state: "hidden" });
	await page.evaluate(() => document.fonts.ready);
	const cdp = await page.context().newCDPSession(page);
	const wallet = () =>
		page.evaluate(
			(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}").wallet,
			saveSlot,
		);
	const release = () =>
		cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
	async function press(selector: string) {
		const node = page.locator(selector);
		await node.scrollIntoViewIfNeeded();
		const rect = await node.boundingBox();
		assert.ok(rect);
		const point = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
		await cdp.send("Input.dispatchTouchEvent", {
			type: "touchStart",
			touchPoints: [point],
		});
		return point;
	}
	const layout = () =>
		page
			.locator("#mini .node")
			.evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-skill")));
	const initial = await layout();
	await page.tap("#mini [data-skill=H2]");
	assert.equal(await page.textContent("#order h3"), "Rapid Press");
	assert.equal(await wallet(), 500);
	for (const [root, description, id, name, cost] of [
		["#mini", "#order", "M1", "Rubber of Authority", 30],
		[".map", "#review", "M2", "Carbon Copies", 150],
	] as const) {
		if (root === ".map") await page.tap("#chart");
		const selector = `${root} .node[data-skill=${id}]`;
		const before = await wallet();
		await page.tap(selector);
		assert.match(await page.innerText(description), /tap again to buy/i);
		assert.equal(await page.locator(`${description} h3`).textContent(), name);
		assert.equal(await page.evaluate(() => getSelection()?.toString()), "");
		assert.ok(
			await page.locator(description).evaluate((el) => {
				const rect = el.getBoundingClientRect();
				return rect.top >= 0 && rect.bottom <= innerHeight + 1;
			}),
		);
		await page.screenshot({ path: `.local/tap-preview-${id}.png` });
		assert.equal(await page.getAttribute(selector, "aria-current"), "true");
		assert.equal(await wallet(), before);
		await page.tap(selector);
		assert.equal(await wallet(), before - cost);
		if (root === "#mini") {
			assert.deepEqual(await layout(), initial);
			assert.equal(await page.textContent("#order h3"), name);
			await page.tap("#mini [data-skill=H1]");
			assert.equal(await wallet(), 470);
			await page.tap("#mini [data-skill=H1]");
			assert.equal(await wallet(), 450);
			assert.equal(await page.textContent("#order h3"), "Steady Hand");
			assert.deepEqual(await layout(), initial);
		}
	}
	const transform = () =>
		page.locator(".map").evaluate((el) => el.getAttribute("style"));
	const start = await transform();
	const point = await press(".map [data-skill=M1]");
	await cdp.send("Input.dispatchTouchEvent", {
		type: "touchMove",
		touchPoints: [{ x: point.x + 40, y: point.y + 30 }],
	});
	await page.waitForTimeout(600);
	await release();
	assert.notEqual(await transform(), start);
	assert.equal(await wallet(), 300);
	await page.tap("#close");
	const branch = await layout();
	assert.equal(branch[2], "M2");
	await page.tap("#mini [data-skill=M1]");
	assert.deepEqual(await layout(), branch);
	assert.equal(await page.textContent("#order h3"), "Rubber of Authority");
	assert.equal(await wallet(), 300);
	await page.tap("#mini [data-skill=M1]");
	assert.equal(await wallet(), 150);
	console.log(
		"Touch preview, second-tap purchase, locked skills, stable layout and drag passed",
	);
} finally {
	await browser.close();
}
