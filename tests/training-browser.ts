import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, type Locator, type Page } from "playwright";
import { allowance } from "../src/accounting";
import { fresh, type State } from "../src/game";
import { floorLessons } from "../src/lessons";

type Opener = (state: State) => void;
type Controls = {
	page: Page;
	press: (target: string | Locator) => Promise<void>;
};
// Each floor's first skill, the assignment text that promises it, and the live controls that complete it.
const firstAssignments: Record<
	string,
	[string, string, (c: Controls) => Promise<void>]
> = {
	records: [
		"R1",
		"Connect two related exhibits",
		async ({ press }) => {
			await press('[data-exhibit="1"]');
			await press('[data-exhibit="3"]');
		},
	],
	personnel: [
		"P1",
		"Assign a clerk to a post",
		async ({ press }) => {
			await press('[data-post="stamp"]');
			await press("#confirm-post");
		},
	],
	appeals: [
		"C1",
		"Issue a ruling",
		async ({ press }) => {
			await press('[data-testid="ruling-deny"]');
		},
	],
	reincarnation: [
		"N1",
		"Release a soul",
		async ({ press }) => {
			await press("[data-life-action=release]");
		},
	],
	"divine-audit": [
		"D1",
		"Answer a finding",
		async ({ press }) => {
			await press("[data-audit=start]");
			await press("[data-audit-answer='1']");
		},
	],
	"executive-suite": [
		"E1",
		"Sign a policy",
		async ({ press }) => {
			await press("[data-policy=press]");
		},
	],
	accounting: [
		"K1",
		"File a complete budget",
		async ({ press }) => {
			for (let i = 0; i < allowance; i++) await press('[data-plus="stamp"]');
			await press('[data-budget="file"]');
		},
	],
	legal: [
		"Y1",
		"Seal a class action",
		async ({ press }) => {
			await press('[data-class="0"][data-brief="0"]');
			await press("[data-seal]");
		},
	],
	it: [
		"I1",
		"Connect a rule",
		async ({ page, press }) => {
			await press(page.locator("[data-event]:not([disabled])").first());
			await press("[data-route-it=express]");
			await press("[data-it=apply]");
		},
	],
	press: [
		"V1",
		"Publish a statement",
		async ({ page, press }) => {
			for (const i of [0, 1])
				await press(page.locator("[data-press-piece]").nth(i));
			await press("[data-publish]");
		},
	],
	heaven: [
		"W1",
		"Welcome a group",
		async ({ press }) => {
			for (const [resident, amenity] of [
				[0, 1],
				[1, 0],
				[2, 2],
				[3, 0],
			])
				await press(
					`[data-heaven-assign="${resident}"][data-heaven-amenity="${amenity}"]`,
				);
			await press("[data-heaven-welcome]");
		},
	],
	temporal: [
		"Z1",
		"Start the ledger",
		async ({ press }) => {
			await press("[data-temporal=inspect]");
		},
	],
	parallel: [
		"O1",
		"Copy the live roster",
		async ({ press }) => {
			await press("[data-parallel=open]");
		},
	],
	entropy: [
		"G1",
		"Inspect the machinery",
		async ({ press }) => {
			await press("[data-entropy=inspect]");
		},
	],
	mailroom: [
		"L1",
		"Apply a working route",
		async ({ press }) => {
			await press('[data-tool="belt"]');
			await press('[data-cell="8"]');
			await press("#test-mail");
			await press("#apply-mail");
		},
	],
	maintenance: [
		"T1",
		"Repair the demonstration machine",
		async ({ press }) => {
			for (const part of [0, 1, 4, 5]) await press(`[data-part="${part}"]`);
			await press("[data-fix=valve]");
			await press("[data-fix=test]");
		},
	],
	hell: [
		"Q1",
		"Hear a complaint",
		async ({ press }) => {
			await press("[data-serve='1']");
		},
	],
	"field-operations": [
		"X1",
		"Send a team into the field",
		async ({ press }) => {
			await press("[data-field-play]");
		},
	],
};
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
		const click = (target: string | Locator) =>
			width === 390
				? typeof target === "string"
					? page.tap(target)
					: target.tap()
				: typeof target === "string"
					? page.click(target)
					: target.click();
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
		const seed = async (solved: number, open?: Opener) => {
			const state = fresh(Date.now());
			state.highest = 3;
			state.manualEarned = 250000;
			state.departments = ["Records", "Personnel"];
			state.records.solved = solved;
			state.music = state.sound = false;
			open?.(state);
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
		let unlocked = 0;
		for (const key of Object.keys(
			floorLessons,
		) as (keyof typeof floorLessons)[]) {
			const first = firstAssignments[key];
			if (key === "unlisted") await seed(3);
			else if (key === "leads" || first) await seed(0);
			await click("#elevator");
			assert.ok(await room.isHidden());
			await click(`.directory [data-floor="${key}"]`);
			if (first) {
				assert.equal(
					await room.locator(".lesson-goal").innerText(),
					`${first[1]} to unlock training`,
					`${key} promises ${first[0]}`,
				);
				assert.doesNotMatch(await room.innerText(), /undefined/);
			} else if (!["leads", "unlisted", "private-office"].includes(key)) {
				assert.fail(`${key} has no first-assignment expectation`);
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
			assert.ok(await room.isVisible());
			await click('#room-lesson [data-lesson="skip"]');
			await click("#close");
			if (first) {
				await seed(0, (s) => {
					s.wallet = 5000;
				});
				await click("#elevator");
				await click(`.directory [data-floor="${key}"]`);
				await click("#tutorial");
				assert.match(
					await room.locator(".lesson-goal").innerText(),
					/ to unlock training$/,
					`${key} is locked before its first assignment`,
				);
				await first[2]({ page, press: click });
				assert.equal(
					await room.locator(".lesson-goal").innerText(),
					"First assignment complete \u00b7 Training unlocked",
					`${key} unlocks through its first assignment`,
				);
				await click('#room-lesson [data-lesson="skip"]');
				await click("#close");
				unlocked++;
			}
		}
		assert.equal(unlocked, Object.keys(firstAssignments).length);
		const trainingKey = (floor: string) =>
			`department-of-death.training.${floor}`;
		const stepOf = (floor: string) =>
			page.evaluate((k) => localStorage.getItem(k), trainingKey(floor));
		const visitFloor = async (floor: string) => {
			await click("#elevator");
			await click(`.directory [data-floor="${floor}"]`);
		};
		// A partly read lesson resumes where it stopped, per floor, across a reload.
		await page.evaluate(
			(keys) => {
				for (const k of keys) localStorage.removeItem(k);
			},
			[trainingKey("records"), trainingKey("personnel")],
		);
		await seed(0);
		await visitFloor("records");
		assert.match(await room.innerText(), /1 \/ 3/);
		await click(next);
		assert.match(await room.innerText(), /2 \/ 3/);
		await click("#close");
		await visitFloor("personnel");
		assert.match(
			await room.innerText(),
			/1 \/ 3/,
			"floors keep separate steps",
		);
		await click(next);
		await click(next);
		assert.match(await room.innerText(), /3 \/ 3/);
		assert.equal(await stepOf("records"), "1");
		assert.equal(await stepOf("personnel"), "2");
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await visitFloor("records");
		assert.match(
			await room.innerText(),
			/2 \/ 3/,
			"records resumes after reload",
		);
		await click("#close");
		await visitFloor("personnel");
		assert.match(
			await room.innerText(),
			/3 \/ 3/,
			"personnel resumes after reload",
		);
		assert.match(await room.innerText(), /Finish/i);
		// Skipping one floor leaves the other floor's saved step alone.
		await click('#room-lesson [data-lesson="skip"]');
		assert.ok(await room.isHidden());
		assert.equal(await stepOf("personnel"), "-1");
		assert.equal(await stepOf("records"), "1");
		await click("#close");
		await visitFloor("records");
		assert.match(
			await room.innerText(),
			/2 \/ 3/,
			"skip on one floor spares the other",
		);
		await click("#close");
		// A skipped floor stays quiet on revisit and replays from its first step.
		await page.reload();
		await page.waitForSelector("#blocked", { state: "hidden" });
		await visitFloor("personnel");
		assert.ok(
			await room.isHidden(),
			"skipped lesson stays hidden after reload",
		);
		assert.equal(
			await page.getAttribute("#tutorial", "aria-expanded"),
			"false",
		);
		await click("#tutorial");
		assert.match(
			await room.innerText(),
			/1 \/ 3/,
			"replay restarts at step one",
		);
		assert.equal(await page.getAttribute("#tutorial", "aria-expanded"), "true");
		assert.equal(await stepOf("personnel"), "0");
		await click("#tutorial");
		assert.ok(await room.isHidden(), "the toggle closes the replay");
		await click("#close");
		await click("#shift");
		await click('[data-lesson="auto"]');
		await click("#close");
		await click("#chart");
		assert.ok(await room.isHidden());
		await page.focus("#tutorial");
		await page.keyboard.press("Enter");
		assert.ok(await room.isVisible());
		assert.equal(
			await page.evaluate(() =>
				document.activeElement?.getAttribute("data-lesson"),
			),
			"next",
			"replaying a room lesson focuses its first action",
		);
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
