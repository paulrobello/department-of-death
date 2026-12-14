import assert from "node:assert/strict";
import { chromium } from "playwright";
import { fresh } from "../src/game";

const browser = await chromium.launch({
	channel: "chromium",
	headless: true,
	args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
try {
	const page = await browser.newPage({
		viewport: { width: 390, height: 844 },
		hasTouch: true,
	});
	page.setDefaultTimeout(6500);
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	const origin = "https://death.pardev.net";
	await page.route(`${origin}/**`, (route) => {
		const path = new URL(route.request().url()).pathname;
		return route.fulfill({
			path: `dist${path === "/" ? "/index.html" : path}`,
		});
	});
	await page.addInitScript(
		(saved) => {
			const saveSlot = "department-of-death.intake.v1";
			if (!localStorage.getItem(saveSlot))
				localStorage.setItem(saveSlot, JSON.stringify(saved));
			const NativeAudio = window.Audio;
			window.Audio = class extends NativeAudio {
				constructor() {
					super();
					this.id = "playing-music";
					document.addEventListener("DOMContentLoaded", () =>
						document.body.append(this),
					);
				}
			};
		},
		{
			...fresh(Date.now()),
			manualEarned: 999,
			wallet: 999,
			music: undefined,
			staff: undefined,
			departments: ["Personnel"],
		},
	);
	await page.goto(origin);
	await page.waitForSelector("#blocked", { state: "hidden" });
	const audio = page.locator("#playing-music");
	const playing = async (cue: string) => {
		await page.waitForFunction((id) => {
			const a = document.querySelector<HTMLAudioElement>("#playing-music");
			return a?.src.endsWith(`/${id}.mp3`) && !a.paused && a.currentTime > 0;
		}, cue);
	};
	assert.equal(await audio.evaluate((a: HTMLAudioElement) => a.paused), true);
	await page.getByTestId("stamp").click();
	await playing("06");
	await playing("01");
	await page.click("#elevator");
	await playing("08");
	await page.click("[data-floor=personnel]");
	await playing("10");
	assert.equal(await page.locator("[data-course=P1]").isEnabled(), true);
	await page.click("[data-floor=private-office]");
	await playing("11");
	await page.click("[data-floor=elevator]");
	await playing("08");
	await page.click("[data-floor=appeals]");
	await playing("09");
	await page.click("#close");
	await playing("01");
	await page.click("#chart");
	await playing("05");
	await page.keyboard.press("Escape");
	await playing("01");
	await page.click("#archive");
	await playing("04");
	await page.click("#close");
	await playing("01");
	await page.tap("#shift");
	await page.screenshot({ path: ".local/shift-audio.png" });
	for (const control of ["music", "sound"]) {
		const toggle = page.locator(`#shift-${control}`);
		assert.ok(
			await toggle.evaluate((el) => {
				const r = el.getBoundingClientRect();
				return r.height >= 44 && r.top >= 0 && r.bottom <= innerHeight;
			}),
		);
		await toggle.tap();
		assert.equal(await toggle.getAttribute("aria-pressed"), "false");
		assert.equal(
			await page.getAttribute(`#${control}`, "aria-pressed"),
			"false",
		);
		assert.ok(await audio.evaluate((a: HTMLAudioElement) => a.paused));
		await toggle.tap();
		await playing("01");
	}
	for (const option of await page.locator("#music-room option").all()) {
		const value = await option.getAttribute("value");
		if (!value || value === "automatic") continue;
		await page.selectOption("#music-room", value);
		await playing((await option.innerText()).slice(0, 2));
	}
	await page.selectOption("#music-room", "automatic");
	await page.click("#close");
	await playing("01");
	await page.click("#music");
	assert.ok(await audio.evaluate((a: HTMLAudioElement) => a.paused));
	await page.reload();
	await page.waitForSelector("#blocked", { state: "hidden" });
	assert.equal(await page.textContent("#music"), "Music off");
	await page.click("#music");
	await playing("01");
	assert.equal(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
		true,
	);
	assert.deepEqual(errors, []);
	console.log(
		"Verified music playback, promotion return, room changes, mute, restore and mobile width",
	);
} finally {
	await browser.close();
}
