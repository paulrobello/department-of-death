import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { fresh } from "../src/game";
import { floorLessons } from "../src/lessons";

const browser = await chromium.launch({ channel: "chromium", headless: true });
try {
	await mkdir(".local", { recursive: true });
	for (const width of [390, 1440]) {
		const page = await browser.newPage({
			viewport: { width, height: 844 },
			hasTouch: width === 390,
			reducedMotion: "reduce",
		});
		page.setDefaultTimeout(4000);
		const errors: string[] = [];
		page.on("pageerror", (e) => errors.push(e.message));
		const origin = "https://death.pardev.net";
		await page.route(`${origin}/**`, (route) => {
			const path = new URL(route.request().url()).pathname;
			return route.fulfill({
				path: `dist${path === "/" ? "/index.html" : path}`,
			});
		});
		const click = (s: string) => (width === 390 ? page.tap(s) : page.click(s));
		const shot = (name: string) =>
			page.screenshot({ path: `.local/training-${name}-${width}.png` });
		await page.clock.install();
		await page.goto(origin);
		await click("#save-uniform");
		const desk = page.locator("#desk-lesson");
		assert.match(await desk.innerText(), /1 \/ 6/);
		await shot("desk");
		for (let i = 0; i < 10; i++) {
			await page.clock.fastForward(300);
			await click("#stamp");
		}
		assert.match(await desk.innerText(), /3 \/ 6/);
		await click('#mini [data-skill="S"]');
		if (width === 390) await click('#mini [data-skill="S"]');
		assert.match(await desk.innerText(), /4 \/ 6/);
		await page.reload();
		await page.waitForSelector("#desk-lesson");
		assert.match(await desk.innerText(), /4 \/ 6/);
		await click('#desk-lesson [data-lesson="skip"]');
		await click("#shift");
		await click('[data-lesson="restart"]');
		assert.match(await desk.innerText(), /1 \/ 6/);
		await click('#desk-lesson [data-lesson="skip"]');
		const room = page.locator("#room-lesson");
		const next = '#room-lesson [data-lesson="next"]';
		await page.addInitScript(() => {
			const saved = sessionStorage.getItem("fixture");
			if (saved) localStorage.setItem("department-of-death.intake.v1", saved);
		});
		const seed = async (solved: number) => {
			const state = fresh(Date.now());
			state.highest = 3;
			state.manualEarned = 250000;
			state.departments = ["Records", "Personnel"];
			state.records.solved = solved;
			state.music = state.sound = false;
			await page.evaluate(
				(saved) => sessionStorage.setItem("fixture", JSON.stringify(saved)),
				state,
			);
			await page.reload();
			await page.waitForSelector("#blocked", { state: "hidden" });
		};
		await seed(0);
		await click("#elevator");
		const stops = await page
			.locator(".directory [data-floor]")
			.evaluateAll((items) =>
				items.map((item) => item.getAttribute("data-floor")),
			);
		assert.deepEqual(
			stops.sort(),
			[
				"intake",
				...Object.keys(floorLessons).filter((id) => id !== "unlisted"),
			].sort(),
		);
		await click(next);
		await click("#close");
		await click("#elevator");
		assert.match(await room.innerText(), /2 \/ 3/);
		await click('#room-lesson [data-lesson="back"]');
		assert.match(await room.innerText(), /1 \/ 3/);
		await click('#room-lesson [data-lesson="skip"]');
		await click("#close");
		for (const key of Object.keys(
			floorLessons,
		) as (keyof typeof floorLessons)[]) {
			if (key === "unlisted") await seed(3);
			if (key === "leads") await seed(0);
			await click("#elevator");
			assert.ok(await room.isHidden());
			await click(`.directory [data-floor="${key}"]`);
			if (!["leads", "unlisted", "private-office"].includes(key)) {
				assert.match(
					await room.locator(".lesson-goal").innerText(),
					/to unlock training|Training unlocked/,
				);
				assert.doesNotMatch(await room.innerText(), /undefined/);
			}
			if (key === "appeals") await shot("appeals");
			for (const [title, body] of floorLessons[key]) {
				assert.ok((await room.textContent())?.includes(title), key);
				assert.ok((await room.textContent())?.includes(body), key);
				assert.ok(
					await room.evaluate(
						(el) =>
							el.scrollWidth <= el.clientWidth &&
							el.scrollHeight <= el.clientHeight + 1,
					),
					key,
				);
				assert.ok(
					await page
						.locator("#contents")
						.evaluate((el) => el.clientHeight > 200),
					key,
				);
				await click(next);
			}
			assert.ok(await room.isHidden());
			await page.focus("#tutorial");
			await page.keyboard.press("Enter");
			if (key === "appeals") {
				assert.match(
					await room.innerText(),
					/Issue a ruling to unlock training/,
				);
				await click('[data-testid="ruling-deny"]');
				assert.match(await room.innerText(), /Training unlocked/);
			}
			assert.ok(await room.isVisible());
			await click('#room-lesson [data-lesson="skip"]');
			await click("#close");
		}
		await click("#shift");
		await click('[data-lesson="auto"]');
		await click("#close");
		await click("#chart");
		assert.ok(await room.isHidden());
		await click("#tutorial");
		assert.ok(await room.isVisible());
		await shot("chart");
		await click("#close");
		await click("#archive");
		assert.ok(await room.isHidden());
		assert.deepEqual(errors, []);
		console.log(
			width,
			Object.keys(floorLessons).length,
			"room tutorials passed",
		);
		await page.close();
	}
} finally {
	await browser.close();
}
