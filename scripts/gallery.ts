import { execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium, type Page } from "playwright";
import { fresh, type State } from "../src/game";

const origin = "https://death.pardev.net";
const output = "public/screenshots";
await mkdir(`${output}/thumbs`, { recursive: true });
const browser = await chromium.launch({ channel: "chromium", headless: true });
const errors: string[] = [];
async function desk(mobile: boolean, starter = false): Promise<Page> {
	const page = await browser.newPage({
		viewport: mobile
			? { width: 390, height: 844 }
			: { width: 1440, height: 900 },
		hasTouch: mobile,
		deviceScaleFactor: mobile ? 2 : 1,
		reducedMotion: "reduce",
	});
	page.setDefaultTimeout(8000);
	page.on("pageerror", (error) => errors.push(error.message));
	await page.route("**/*", (route) => {
		const url = new URL(route.request().url());
		if (url.origin !== origin) return route.abort();
		return route.fulfill({
			path: `dist${url.pathname === "/" ? "/index.html" : url.pathname}`,
		});
	});
	const now = Date.UTC(2026, 11, 14, 12);
	await page.clock.setFixedTime(now);
	const s: State = fresh(now);
	s.caseSeed = 7319;
	if (!starter) {
		s.highest = 3;
		s.manualEarned = 168420;
		s.wallet = 12640;
		s.departments = ["Records", "Personnel"];
		s.stamps = s.seen = 178;
		s.owned = ["S", "A1", "M1", "M2", "A2", "H1", "B1", "C1", "P1", "P2"];
		s.staff.active = true;
		s.staff.hired.push("brenda", "kevin", "dave");
		s.staff.posts = { stamp: "mabel", auto: "kevin", appeal: "brenda" };
		s.staff.fulfilled = ["mabel", "kevin", "brenda"];
		s.staff.shelf = ["stamp", "ghost", "cup"];
		s.decor.window = "garden";
		s.decor.furniture = "velvet-sofa";
		s.decor.owned.push("velvet-sofa", "garden");
		if (mobile) s.uniform = { visor: "red", logo: "ghost" };
	}
	await page.addInitScript(
		(save) =>
			localStorage.setItem(
				"department-of-death.intake.v1",
				JSON.stringify(save),
			),
		s,
	);
	await page.goto(origin);
	await page.waitForSelector("#blocked", { state: "hidden" });
	await page.evaluate(() => document.fonts.ready);
	return page;
}
async function capture(page: Page, id: string) {
	await page.mouse.move(1, 1);
	await page.evaluate(async () => {
		const pane = document.querySelector("#contents");
		if (pane) pane.scrollTop = 0;
		await document.fonts.ready;
		await new Promise<void>((done) =>
			requestAnimationFrame(() => requestAnimationFrame(() => done())),
		);
	});
	const file = id === "intake" ? "docs/intake.png" : `${output}/${id}.jpg`;
	const options = {
		path: file,
		animations: "disabled" as const,
		fullPage: id === "mobile-intake",
	};
	await page.screenshot(
		id === "intake" ? options : { ...options, quality: 92 },
	);
	execFileSync("magick", [
		file,
		"-thumbnail",
		"420x420>",
		"-quality",
		"84",
		`${output}/thumbs/${id}.webp`,
	]);
	console.log(file);
}
async function room(page: Page, id: string, actions: string[] = [], file = id) {
	if (await page.isVisible("#file")) await page.click("#close");
	await page.click("#elevator");
	if (id !== "elevator") await page.click(`[data-floor="${id}"]`);
	for (const selector of actions) await page.click(selector);
	await capture(page, file);
}
try {
	const first = await desk(false, true);
	await capture(first, "intake");
	await first.close();
	const page = await desk(false);
	await page.setViewportSize({ width: 1280, height: 1080 });
	await room(page, "elevator");
	await page.setViewportSize({ width: 1440, height: 900 });
	await room(page, "records", ["[data-exhibit='1']", "[data-exhibit='3']"]);
	await room(page, "appeals");
	await room(page, "personnel", ["[data-clerk=kevin]"]);
	await room(page, "field-operations", ["[data-field-location=station]"]);
	await room(page, "reincarnation");
	await room(page, "private-office");
	await room(page, "maintenance", [
		"[data-part='0']",
		"[data-part='1']",
		"[data-fix=valve]",
	]);
	await room(page, "hell", ["[data-seat='1']", "[data-seat='3']"]);
	await room(
		page,
		"accounting",
		["stamp", "stamp", "auto", "auto", "appeal", "appeal"].map(
			(d) => `[data-plus=${d}]`,
		),
	);
	await room(page, "legal", ["[data-class='0'][data-brief='1']"]);
	await room(page, "it", ["[data-route-it=delay]"]);
	await room(page, "press", ["[data-press-piece=teacup-fact]"]);
	await room(page, "heaven", [
		"[data-heaven-assign='0'][data-heaven-amenity='1']",
		"[data-heaven-assign='1'][data-heaven-amenity='0']",
	]);
	await room(page, "divine-audit", ["[data-audit=start]"]);
	await room(page, "executive-suite");
	await room(page, "parallel", [
		"[data-parallel=open]",
		"[data-parallel-assign=dave][data-post-id=stamp]",
	]);
	await room(page, "entropy", ["[data-entropy=inspect]", "[data-machine=S]"]);
	await page.click("#close");
	await page.click("#elevator");
	await page.click("[data-floor=temporal]");
	await page.click("[data-temporal=inspect]");
	await page.clock.setFixedTime(Date.UTC(2026, 11, 14, 12, 0, 35));
	await page.waitForFunction(() =>
		document.querySelector("#time-total")?.textContent?.includes("480"),
	);
	await capture(page, "temporal");
	await room(page, "mailroom", [
		"[data-tool=belt]",
		"[data-cell='8']",
		"[data-tool=splitter]",
		"[data-cell='9']",
		"[data-tool=belt]",
		"[data-cell='15']",
		"[data-cell='21']",
		"[data-cell='22']",
		"[data-tool=rotate]",
		"[data-cell='15']",
		"#test-mail",
	]);
	await page.click("#close");
	await page.click("#chart");
	await page.selectOption("#jump-skill", "S");
	await capture(page, "chart");
	await page.close();
	const phone = await desk(true);
	await capture(phone, "mobile-intake");
	await room(
		phone,
		"legal",
		["[data-class='0'][data-brief='1']"],
		"mobile-legal",
	);
	await room(phone, "heaven", [], "mobile-heaven");
	if (errors.length) throw Error(errors.join("\n"));
} finally {
	await browser.close();
}
