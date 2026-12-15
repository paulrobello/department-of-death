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
	await handoff.close();

	const seed = (saved: string) => async () => {
		const tab = await browser.newContext({
			viewport: { width: 1440, height: 844 },
			reducedMotion: "reduce",
		});
		await tab.addInitScript(
			({ saveSlot, saved }) => {
				Object.defineProperty(Document.prototype, "hidden", {
					configurable: true,
					get: () => false,
				});
				Document.prototype.hasFocus = () => true;
				if (!localStorage.getItem(saveSlot))
					localStorage.setItem(saveSlot, saved);
			},
			{ saveSlot, saved },
		);
		const owner = await tab.newPage();
		owner.setDefaultTimeout(8000);
		await owner.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		owner.on("pageerror", (error) => errors.push(`recovery: ${error.message}`));
		await owner.goto(origin);
		await owner.waitForSelector("#blocked", { state: "hidden" });
		return { tab, owner };
	};
	const stored = (tab: typeof page) =>
		tab.evaluate((slot) => localStorage.getItem(slot), saveSlot);

	const old = JSON.stringify({
		...fresh(Date.now()),
		highest: 1,
		wallet: 77,
		owned: ["S"],
		sound: false,
	});
	const legacy = JSON.stringify(
		Object.fromEntries(
			Object.entries(JSON.parse(old)).filter(
				([key]) =>
					!["decor", "posters", "staff", "mail", "records"].includes(key),
			),
		),
	);
	assert.ok(!legacy.includes('"posters"'), "legacy fixture lacks newer fields");
	const migrated = await seed(legacy)();
	assert.equal(
		JSON.parse((await stored(migrated.owner)) ?? "{}").wallet >= 77,
		true,
	);
	assert.deepEqual(JSON.parse((await stored(migrated.owner)) ?? "{}").owned, [
		"S",
	]);
	await migrated.tab.close();

	for (const [name, broken] of [
		["malformed JSON", "{not json"],
		[
			"malformed collections",
			JSON.stringify({ ...JSON.parse(old), owned: null, departments: "x" }),
		],
		[
			"duplicate departments",
			JSON.stringify({
				...JSON.parse(old),
				departments: ["Records", "Records"],
			}),
		],
	] as const) {
		const { tab, owner } = await seed(broken)();
		await owner.reload();
		await owner.waitForSelector("#blocked", { state: "hidden" });
		assert.equal(await stored(owner), broken, `${name}: original bytes kept`);
		assert.match(
			await owner.locator("#notice").innerText(),
			/could not be read/i,
			`${name}: recovery notice shown`,
		);
		const extra = await tab.newPage();
		await extra.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		await owner.close();
		await extra.goto(origin);
		await extra.waitForSelector("#blocked", { state: "hidden" });
		assert.equal(await stored(extra), broken, `${name}: handoff keeps bytes`);
		await tab.close();
	}

	assert.deepEqual(errors, []);
	console.log(
		"Web Locks ownership, one-debit repeated purchase, handoff and damaged-save recovery passed",
	);
} finally {
	await browser.close();
}
