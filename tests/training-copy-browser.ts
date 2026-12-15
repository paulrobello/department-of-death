import assert from "node:assert/strict";
import { chromium } from "playwright";

const built = await Bun.build({
	entrypoints: ["src/training.ts"],
	target: "browser",
	format: "esm",
});
assert.ok(built.success, "training.ts bundles for the browser");
const script = built.outputs.find((out) => out.kind === "entry-point");
assert.ok(script);
const code = await script.text();

const browser = await chromium.launch({ channel: "chromium", headless: true });
try {
	const page = await browser.newPage();
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	await page.setContent(`<button id="stamp">Stamp</button>
		<section id="desk" hidden></section>
		<button id="tutorial">Tutorial</button>
		<section id="room" hidden></section>`);
	const result = await page.evaluate(async (source) => {
		const url = URL.createObjectURL(
			new Blob([source], { type: "text/javascript" }),
		);
		const { training } = await import(url);
		const hostile = `<img src=x onerror="window.__pwned = 1"> <b>bold</b> & "quotes" &amp; &lt;i&gt;`;
		const copy = {
			intake: [
				[hostile, `Press <script>window.__pwned = 1</script> then ${hostile}`],
				["Second step", "Plain body"],
			],
			room: [
				[hostile, `Body ${hostile}`],
				["Second room step", "Plain room body"],
			],
		};
		const desk = document.getElementById("desk") as HTMLElement;
		const room = document.getElementById("room") as HTMLElement;
		const toggle = document.getElementById("tutorial") as HTMLElement;
		const lessons = training(desk, room, toggle, copy);
		const model = (open: boolean) =>
			({ skills: [{ id: "R1", available: open, owned: false }] }) as never;
		const button = (action: string) => {
			const el = document.createElement("button");
			el.dataset.lesson = action;
			return el;
		};
		const next = (panel: HTMLElement) =>
			panel.querySelector<HTMLButtonElement>('[data-lesson="next"]');
		const shape = (panel: HTMLElement) => ({
			heading: panel.querySelector("h3")?.textContent,
			progress: panel.querySelector("h3 span")?.textContent,
			body: panel.querySelector("p")?.textContent,
			goal: panel.querySelector(".lesson-goal")?.textContent ?? null,
			goalInsideLiveRegion: !!panel.querySelector(
				'[aria-live="polite"][aria-atomic="true"] .lesson-goal',
			),
			injected: panel.querySelectorAll("img, script, b, i").length,
			buttons: Array.from(panel.querySelectorAll("button")).map(
				(b) => b.textContent,
			),
		});

		lessons.click(button("restart"));
		const deskFirst = shape(desk);
		lessons.click(next(desk) as HTMLButtonElement);
		const deskFocus = document.activeElement === next(desk);
		const deskSecond = shape(desk);
		lessons.click(
			desk.querySelector('[data-lesson="skip"]') as HTMLButtonElement,
		);
		const deskSkipped = {
			hidden: desk.hidden,
			focus: document.activeElement?.id,
			empty: desk.childElementCount,
		};

		lessons.visit("room", "R1", model(false));
		const roomFirst = shape(room);
		const roomToggle = toggle.getAttribute("aria-expanded");
		lessons.update(model(true));
		const roomOriented = shape(room).goal;
		lessons.click(next(room) as HTMLButtonElement);
		const roomFocus = document.activeElement === next(room);
		const roomSecond = shape(room);
		lessons.click(
			room.querySelector('[data-lesson="skip"]') as HTMLButtonElement,
		);
		const roomSkipped = {
			hidden: room.hidden,
			focus: document.activeElement?.id,
			expanded: toggle.getAttribute("aria-expanded"),
		};
		return {
			hostile,
			deskFirst,
			deskFocus,
			deskSecond,
			deskSkipped,
			roomFirst,
			roomToggle,
			roomOriented,
			roomFocus,
			roomSecond,
			roomSkipped,
			pwned: (window as unknown as { __pwned?: number }).__pwned ?? 0,
		};
	}, code);

	const { hostile } = result;
	assert.equal(result.pwned, 0, "authored markup never executes");
	for (const shown of [result.deskFirst, result.roomFirst]) {
		assert.equal(shown.heading, `1 / 2 ${hostile}`, "title shows literally");
		assert.equal(shown.progress, "1 / 2");
		assert.equal(shown.injected, 0, "no element is created from copy");
		assert.deepEqual(shown.buttons, ["Skip tutorial", "Next"]);
	}
	assert.equal(
		result.deskFirst.body,
		`Press <script>window.__pwned = 1</script> then ${hostile}`,
	);
	assert.equal(
		result.deskFirst.goal,
		null,
		"the desk lesson has no assignment",
	);
	assert.equal(result.roomFirst.body, `Body ${hostile}`);
	assert.equal(
		result.roomFirst.goal,
		"Connect two related exhibits to unlock training",
	);
	assert.ok(
		result.roomFirst.goalInsideLiveRegion,
		"the assignment is announced with the lesson",
	);
	assert.equal(result.roomToggle, "true");
	assert.equal(
		result.roomOriented,
		"First assignment complete · Training unlocked",
		"the announced status updates in place",
	);
	assert.equal(result.deskFocus, true, "Next keeps focus on the desk lesson");
	assert.equal(result.roomFocus, true, "Next keeps focus on the room lesson");
	assert.equal(result.deskSecond.progress, "2 / 2");
	assert.deepEqual(result.deskSecond.buttons, [
		"Skip tutorial",
		"Back",
		"Finish",
	]);
	assert.equal(result.roomSecond.heading, "2 / 2 Second room step");
	assert.deepEqual(result.deskSkipped, {
		hidden: true,
		focus: "stamp",
		empty: 0,
	});
	assert.deepEqual(result.roomSkipped, {
		hidden: true,
		focus: "tutorial",
		expanded: "false",
	});
	assert.deepEqual(errors, []);
	console.log(
		"Lesson copy renders as literal text with announcements and focus intact",
	);
} finally {
	await browser.close();
}
