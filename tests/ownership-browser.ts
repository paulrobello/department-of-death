import assert from "node:assert/strict";
import { chromium } from "playwright";
import { fresh } from "../src/game";

const origin = "https://death.pardev.net";
const saveSlot = "department-of-death.intake.v1";
const browser = await chromium.launch({
	channel: "chromium",
	headless: true,
	args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});

try {
	const context = await browser.newContext({
		viewport: { width: 1440, height: 844 },
		reducedMotion: "reduce",
	});
	await context.addInitScript(
		({ saveSlot, saved }) => {
			Object.defineProperty(Document.prototype, "hidden", {
				configurable: true,
				get: () => false,
			});
			Object.defineProperty(Document.prototype, "visibilityState", {
				configurable: true,
				get: () => "visible",
			});
			Document.prototype.hasFocus = () => true;
			if (!localStorage.getItem(saveSlot))
				localStorage.setItem(saveSlot, JSON.stringify(saved));
		},
		{
			saveSlot,
			saved: {
				...fresh(Date.now()),
				highest: 1,
				manualEarned: 250000,
				wallet: 10,
				sound: false,
			},
		},
	);
	const page = await context.newPage();
	const handoff = await context.newPage();
	for (const tab of [page, handoff]) {
		tab.setDefaultTimeout(8000);
		await tab.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
	}
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(`owner: ${error.message}`));
	handoff.on("pageerror", (error) => errors.push(`handoff: ${error.message}`));
	const read = (tab: typeof page) =>
		tab.evaluate(
			(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
			saveSlot,
		);

	await page.goto(origin);
	await page.waitForSelector("#blocked", { state: "hidden" });
	await handoff.goto(origin);
	await handoff.waitForSelector("#blocked", { state: "visible" });
	assert.match(await handoff.innerText("#blocked"), /another tab/i);

	const initial = await read(page);
	assert.equal(initial.wallet, 10);
	assert.deepEqual(initial.owned, []);
	const skill = page.locator("#mini [data-skill=S]");
	await skill.click();
	await skill.click();
	for (let attempt = 0; attempt < 5; attempt++) await skill.click();
	const latest = await read(page);
	assert.equal(latest.wallet, 0);
	assert.deepEqual(latest.owned, ["S"]);
	assert.equal(latest.wallet, initial.wallet - 10);

	await page.close();
	await handoff.waitForSelector("#blocked", { state: "hidden" });
	const handedOff = await read(handoff);
	assert.equal(handedOff.wallet, 0);
	assert.deepEqual(handedOff.owned, ["S"]);
	assert.deepEqual(
		{ wallet: handedOff.wallet, owned: handedOff.owned },
		{ wallet: latest.wallet, owned: latest.owned },
	);
	assert.deepEqual(errors, []);
	console.log(
		"Web Locks ownership, one-debit repeated purchase, and handoff passed",
	);
	await handoff.close();
} finally {
	await browser.close();
}
