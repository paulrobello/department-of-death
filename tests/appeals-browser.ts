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
		});
		page.setDefaultTimeout(6000);
		const errors: string[] = [];
		page.on("pageerror", (e) => errors.push(e.message));
		const origin = "https://death.pardev.net";
		await page.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		const saveSlot = "department-of-death.intake.v1";
		await page.addInitScript(
			({ saveSlot, saved }) => {
				if (!localStorage.getItem(saveSlot))
					localStorage.setItem(saveSlot, JSON.stringify(saved));
			},
			{
				saveSlot,
				saved: {
					...fresh(Date.now()),
					wallet: 1000,
					manualEarned: 1500,
					highest: 1,
					owned: ["S", "M1", "M2"],
					appeals: undefined,
					appealEarned: undefined,
				},
			},
		);
		const read = () =>
			page.evaluate(
				(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}"),
				saveSlot,
			);
		await page.goto(origin);
		await page.waitForSelector("#blocked", { state: "hidden" });
		await page.screenshot({ path: `.local/desk-${width}.png`, fullPage: true });
		await page.click("#elevator");
		await page.screenshot({ path: `.local/lift-${width}.png` });
		await page.click('[data-floor="appeals"]');
		await page.screenshot({ path: `.local/appeals-${width}.png` });
		assert.ok(await page.locator("[data-appeal-buy=C1]").isDisabled());
		await page.getByTestId("ruling-deny").click();
		assert.equal((await read()).wallet, 1075);
		await page.click("[data-appeal-buy=C1]");
		await page.getByTestId("question").click();
		assert.ok(await page.isVisible(".callback"));
		await page.click("[data-floor=chart]");
		assert.equal(await page.locator(".map .node").count(), 29);
		await page.click(".map [data-skill=J1]");
		assert.equal((await read()).wallet, 375);
		await page.keyboard.press("Escape");
		await page.click("#elevator");
		await page.click("[data-floor=appeals]");
		const referral = page.getByTestId("return-to-sender");
		assert.match(
			await referral.evaluate(
				(el) =>
					document.getElementById(el.getAttribute("aria-describedby") ?? "")
						?.textContent ?? "",
			),
			/one extra normal stamp payout/,
		);
		await referral.scrollIntoViewIfNeeded();
		const tip = page.locator(".referral [role=tooltip]");
		assert.equal(await tip.isVisible(), false);
		if (width === 390) {
			await page.getByRole("button", { name: "About Return to Sender" }).tap();
			await tip.waitFor();
			assert.equal((await read()).appeals.pending, undefined);
			await page.locator("#heading").tap();
			await tip.waitFor({ state: "hidden" });
		}
		await referral.hover();
		await tip.waitFor();
		assert.match(await tip.innerText(), /Once per case/);
		await page.screenshot({ path: `.local/referral-${width}.png` });
		await page.mouse.move(0, 0);
		await tip.waitFor({ state: "hidden" });
		await page.keyboard.press("Tab");
		await referral.focus();
		assert.ok(await tip.isVisible());
		await referral.click();
		await page.click("#close");
		await page.click("#stamp");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		assert.match((await page.textContent("#name")) ?? "", /Bernard/);
		await page.click("#stamp");
		assert.equal((await read()).wallet, 405);
		await page.click("#archive");
		assert.match(await page.innerText(".records"), /bernard-whitmore/i);
		await page.keyboard.press("Escape");
		assert.equal(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
			true,
		);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"legacy save, Appeals, cross-floor spending, amendment and archive passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
