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
		const page = await browser.newPage({ viewport: { width, height: 844 } });
		page.setDefaultTimeout(6000);
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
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
					highest: 3,
					manualEarned: 250000,
					wallet: 5000,
					packages: 1,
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
		await page.click("#shift");
		await page.locator('[data-unlock="Personnel"]').click();
		await page.click("#close");

		await page.click("#elevator");
		await page.locator('[data-floor="personnel"]').click();
		await page.screenshot({
			path: `.local/personnel-${width}.png`,
			fullPage: true,
		});
		assert.equal(
			await page.evaluate(
				() =>
					document.documentElement.scrollWidth <=
					document.documentElement.clientWidth,
			),
			true,
		);
		assert.match(await page.locator("#contents").innerText(), /Mabel/);
		assert.equal(
			await page.locator('[data-clerk="mabel"]').getAttribute("aria-pressed"),
			"true",
		);
		assert.equal(await page.locator("[data-course=P1]").isDisabled(), true);
		await page.locator('[data-post="stamp"]').click();
		assert.match(await page.locator(".forecast").innerText(), /2 → 5/);
		assert.deepEqual((await read()).staff.posts, {});
		await page.click("#confirm-post");
		let saved = await read();
		assert.equal(saved.staff.posts.stamp, "mabel");
		assert.equal(saved.staff.active, true);
		await page.click("[data-course=P1]");
		assert.equal((await read()).wallet, 4700);
		assert.match(await page.locator(".forecast").innerText(), /8/);

		await page.locator('[data-post="auto"]').click();
		await page.click("#confirm-post");
		saved = await read();
		assert.notEqual(saved.staff.posts.stamp, "mabel");
		assert.equal(saved.staff.posts.auto, "mabel");
		await page.click("[data-floor=chart]");
		await page.click("[data-zoom=fit]");
		await page.screenshot({ path: `.local/training-${width}.png` });
		await page.click(".map [data-skill=P2]");
		assert.ok((await read()).owned.includes("P2"));
		await page.click("#close");
		await page.click("#elevator");
		await page.click("[data-floor=personnel]");

		await page.click("[data-clerk=kevin]");
		await page.click("#hire-clerk");
		assert.ok((await read()).staff.hired.includes("kevin"));
		await page.locator('[data-floor="private-office"]').click();
		await page.screenshot({
			path: `.local/office-${width}.png`,
			fullPage: true,
		});
		assert.equal(
			await page.evaluate(
				() =>
					document.documentElement.scrollWidth <=
					document.documentElement.clientWidth,
			),
			true,
		);
		await page.locator('[data-item="stamp"]').click();
		await page.locator('[data-slot="0"]').click();
		await page.click("[data-item=ghost]");
		await page.click('[data-slot="1"]');
		await page.click("[data-item=cup]");
		await page.click('[data-slot="2"]');
		assert.deepEqual((await read()).staff.shelf, [null, null, null]);
		await page.click("#save-office");
		await page.screenshot({ path: `.local/display-${width}.png` });
		saved = await read();
		assert.deepEqual(saved.staff.shelf, ["stamp", "ghost", "cup"]);
		await page.click('[data-slot="0"]');
		assert.equal(await page.locator(".reward-stamp").count(), 0);
		await page.click("#cancel-office");
		assert.equal(await page.locator(".reward-stamp").count(), 1);

		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		saved = await read();
		assert.equal(saved.staff.active, true);
		assert.equal(saved.staff.posts.auto, "mabel");
		assert.equal(saved.staff.shelf[0], "stamp");
		await page.click("#elevator");
		await page.locator('[data-floor="private-office"]').click();
		assert.ok(await page.locator(".office-art .reward-stamp").count());

		await page.click("#close");
		await page.click("#shift");
		await page.click("#reset");
		await page.click("#confirm");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		saved = await read();
		assert.equal(saved.staff.active, true);
		assert.equal(saved.staff.posts.auto, "mabel");
		assert.equal(saved.staff.shelf[0], "stamp");
		await page.click("#elevator");
		await page.locator('[data-floor="private-office"]').click();
		assert.ok(await page.locator(".office-art .reward-stamp").count());
		assert.equal(
			await page.evaluate(
				() =>
					document.documentElement.scrollWidth <=
					document.documentElement.clientWidth,
			),
			true,
		);
		assert.deepEqual(errors, []);
		console.log(
			width,
			"Personnel assignment, office trophy and restructuring passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
