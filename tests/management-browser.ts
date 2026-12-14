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
		const page = await browser.newPage({
			viewport: { width, height: 844 },
			hasTouch: width === 390,
			reducedMotion: "reduce",
		});
		page.setDefaultTimeout(8000);
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		const origin = "https://death.pardev.net";
		const saveSlot = "department-of-death.intake.v1";
		await page.clock.install();
		await page.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		await page.addInitScript(
			({ saveSlot, saved }) => {
				if (!localStorage.getItem(saveSlot))
					localStorage.setItem(saveSlot, JSON.stringify(saved));
			},
			{
				saveSlot,
				saved: {
					...fresh(Date.now()),
					highest: 3,
					manualEarned: 250000,
					wallet: 15000,
					departments: ["Personnel", "Records"],
					records: {
						...fresh(0).records,
						solved: 3,
						active: true,
						review: true,
					},
					audit: undefined,
					executive: undefined,
					sound: false,
				},
			},
		);
		const read = () =>
			page.evaluate(
				(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
				saveSlot,
			);
		const openFloor = async (name: string) => {
			await page.click("#elevator");
			await page.click(`[data-floor="${name}"]`);
		};
		const capture = async (name: string) => {
			await page.screenshot({ path: `.local/${name}-${width}.png` });
			assert.ok(
				await page
					.locator("#contents")
					.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
			);
		};
		await page.goto(origin);
		await page.waitForSelector("#blocked", { state: "hidden" });
		const click = async (sel: string) =>
			width === 390 ? page.tap(sel) : page.click(sel);
		await openFloor("divine-audit");
		await click("[data-audit=start]");
		await capture("sample");
		assert.ok(await page.isDisabled("[data-audit-buy=D1]"));
		await click("[data-audit-answer='1']");
		assert.equal((await read()).wallet, 15000);
		await click("#close");
		await click("#stamp");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await openFloor("divine-audit");
		assert.match(await page.innerText(".audit-sample"), /0 stamps/i);
		await click("[data-audit=retry]");
		await click("[data-audit-answer='0']");
		await click("[data-audit-buy=D1]");
		await click("[data-audit=next]");
		await click("[data-audit-answer='0']");
		await click("[data-audit=next]");
		await click("[data-audit-answer='1']");
		assert.equal((await read()).audit.commendations, 3);
		await click("[data-floor=executive-suite]");
		await capture("suite");
		assert.ok(await page.isDisabled("[data-suite-buy=E1]"));
		await click("[data-policy=press]");
		assert.ok(await page.isDisabled("[data-policy=docket]"));
		assert.match(await page.innerText(".docket-note"), /\+25%/);
		await click("[data-policy=press]");
		assert.deepEqual((await read()).executive.signed, []);
		await click("[data-policy=amnesty]");
		await click("[data-suite-buy=E1]");
		await click("[data-policy=docket]");
		assert.deepEqual((await read()).executive.signed, ["amnesty", "docket"]);
		await click("[data-floor=chart]");
		const entry = await page.locator(".map [data-skill=E1]").boundingBox();
		assert.ok(entry && entry.x >= 0 && entry.x + entry.width <= width + 1);
		await click("#close");
		await openFloor("unlisted");
		for (const id of ["desk", "witness", "directive"])
			await click(`[data-lead=${id}]`);
		await click("[data-floor=executive-suite]");
		for (const id of ["preserve", "reform", "disclose"]) {
			await click("[data-session=hearing]");
			await click(`[data-ending=${id}]`);
			assert.notEqual((await read()).executive.ending, id);
			await click(`[data-ratify=${id}]`);
			assert.equal((await read()).executive.ending, id);
			await capture(id);
		}
		const before = await read();
		await click("[data-floor=intake]");
		await click("#stamp");
		assert.ok((await read()).wallet > before.wallet);
		await openFloor("private-office");
		assert.ok(await page.isEnabled("[data-item=commendation]"));
		for (const [slot, id] of ["seal", "bell", "lantern"].entries()) {
			await click(`[data-item=${id}]`);
			await click(`[data-slot="${slot}"]`);
		}
		await click("#save-office");
		await click("#close");
		await click("#shift");
		await click("#reset");
		await click("#confirm");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		const saved = await read();
		assert.deepEqual(saved.executive.souvenirs, [
			"preserve",
			"reform",
			"disclose",
		]);
		assert.deepEqual(saved.executive.signed, ["amnesty"]);
		assert.deepEqual(saved.staff.shelf, ["seal", "bell", "lantern"]);
		assert.equal(saved.audit.commendations, 3);
		await openFloor("private-office");
		await capture("souvenirs");
		for (const id of saved.staff.shelf)
			assert.ok(await page.isVisible(`.office-art .reward-${id}`));
		await click("#close");
		await openFloor("executive-suite");
		await click("[data-session=hearing]");
		await click("[data-ending=reform]");
		await click("[data-ratify=reform]");
		assert.equal((await read()).executive.souvenirs.length, 3);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"audit, policy preview and repeal, three endings, credits, trophies and restructuring passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
