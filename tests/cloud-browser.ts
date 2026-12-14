import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { type BrowserContext, chromium, type Route } from "playwright";
import { fresh } from "../src/game";

const browser = await chromium.launch({
	channel: "chromium",
	headless: true,
	args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});

const origin = "https://death.pardev.net";
const dbOrigin = "https://saves.example.test";
const saveSlot = "department-of-death.intake.v1";
const saved = {
	...fresh(1700000000000),
	stamps: 144,
	wallet: 1440,
	sound: false,
	music: false,
};
let mutations = 0;
let failDelete = true;
let denied = false,
	requests = 0;
let remote: {
	_id: string;
	revision: number;
	payload: string;
	updatedAt: number;
} | null = null;

function cors(route: Route, body: unknown, status = 200) {
	return route.fulfill({
		status,
		contentType: "application/json",
		headers: {
			"access-control-allow-origin": origin,
			"access-control-allow-credentials": "true",
			"access-control-allow-headers": "content-type",
		},
		body: JSON.stringify(body),
	});
}

async function routeRequest(
	route: Route,
	account: { signedIn: boolean; state: string },
) {
	const request = route.request();
	const url = new URL(request.url());
	if (url.origin === origin) {
		const path = url.pathname === "/" ? "/index.html" : url.pathname;
		return route.fulfill({ path: `.local/cloud-dist${path}` });
	}
	if (url.origin === "https://accounts.google.com") {
		assert.equal(url.searchParams.get("prompt"), "select_account");
		return route.fulfill({
			contentType: "text/html",
			body: "<title>Google mock</title>",
		});
	}
	if (url.origin !== dbOrigin) return route.abort();
	if (request.method() === "OPTIONS") return cors(route, {});
	requests++;
	if (url.pathname === "/auth/google/begin") {
		assert.equal(url.searchParams.get("origin"), origin);
		assert.equal(url.searchParams.get("mode"), "cookie");
		account.state = "state-1";
		return cors(route, {
			authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth?mock=1",
			state: account.state,
		});
	}
	const user = denied
		? { userId: "other", email: "other.account.on.this.phone@example.test" }
		: { userId: "account-1", email: "approved@example.test" };
	if (url.pathname === "/auth/state") {
		account.signedIn = true;
		return cors(route, { status: "complete", user });
	}
	if (url.pathname === "/auth/me")
		return account.signedIn
			? cors(route, { user })
			: cors(route, { error: { message: "unauthorized" } }, 401);
	if (url.pathname === "/auth/logout") {
		account.signedIn = false;
		return cors(route, { ok: true });
	}
	if (denied && url.pathname.startsWith("/api/"))
		return cors(route, { error: { code: "FORBIDDEN" } }, 403);
	if (url.pathname === "/api/query")
		return cors(route, {
			result: remote
				? { ...remote, userId: "account-1", game: "department-of-death" }
				: null,
		});
	if (url.pathname === "/api/mutate") {
		mutations++;
		const body = JSON.parse(request.postData() ?? "{}") as {
			txn?: { steps?: Array<{ op?: string; doc?: Record<string, unknown> }> };
		};
		const step = body.txn?.steps?.at(-1);
		if (step?.op === "delete") {
			if (failDelete) return cors(route, {}, 503);
			remote = null;
			return cors(route, { results: [null, null] });
		}
		if (step?.op === "insert" && step.doc) {
			remote = {
				_id: "save-1",
				revision: Number(step.doc.revision ?? 1),
				payload: String(step.doc.payload ?? ""),
				updatedAt: Number(step.doc.updatedAt ?? Date.now()),
			};
		} else if (step?.op === "replace" && step.doc) {
			remote = {
				_id: remote?._id ?? "save-1",
				revision: Number(step.doc.revision ?? 1),
				payload: String(step.doc.payload ?? ""),
				updatedAt: Number(step.doc.updatedAt ?? Date.now()),
			};
		}
		return cors(route, { results: [{ id: remote?._id ?? "save-1" }] });
	}
	return route.abort();
}

async function setup(context: BrowserContext, local: unknown) {
	const account = { signedIn: false, state: "" };
	await context.route("**/*", (route) => routeRequest(route, account));
	const page = await context.newPage();
	await page.setViewportSize({ width: 1440, height: 900 });
	page.setDefaultTimeout(15000);
	await page.addInitScript(
		({ saveSlot: slot, local }) =>
			localStorage.setItem(slot, JSON.stringify(local)),
		{ saveSlot, local },
	);
	await page.goto(origin);
	await page.waitForSelector("#blocked", { state: "hidden" });
	await page.click("#shift");
	await page.waitForSelector("#cloud");
	return { page, account };
}

try {
	await mkdir(".local", { recursive: true });
	const contextA = await browser.newContext();
	const a = await setup(contextA, saved);
	assert.equal(requests, 0);
	await a.page.click("[data-cloud='signin']");
	await a.page.waitForSelector("[data-cloud='local']");
	await a.page.locator("#cloud").scrollIntoViewIfNeeded();
	await a.page.screenshot({ path: ".local/cloud-1440.png" });
	await a.page.click("[data-cloud='local']");
	await a.page.click("[data-cloud='sync']");
	await a.page.waitForSelector("[data-cloud=sync]");
	const uploaded = remote as { payload: string } | null;
	assert.ok(uploaded?.payload.includes('"stamps":144'));

	const contextB = await browser.newContext({ hasTouch: true });
	const divergent = {
		...fresh(1700000000001),
		stamps: 3,
		wallet: 3,
		sound: false,
		music: false,
	};
	const b = await setup(contextB, divergent);
	await b.page.setViewportSize({ width: 390, height: 844 });
	denied = true;
	const beforeSwitch = mutations;
	await b.page.tap("[data-cloud=signin]");
	await b.page.getByText("other.account.on.this.phone@example.test").waitFor();
	await b.page.locator("#cloud").scrollIntoViewIfNeeded();
	await b.page.screenshot({ path: ".local/cloud-denied.png" });
	await b.page.tap("[data-cloud=preview]");
	await b.page.getByText(/Cloud access denied/).waitFor();
	denied = false;
	await b.page.getByRole("button", { name: "Switch Google account" }).tap();
	await b.page.waitForSelector("[data-cloud=cloud]");
	await b.page.getByText("approved@example.test").waitFor();
	assert.equal(mutations, beforeSwitch);
	assert.equal(
		await b.page.evaluate(
			(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}").stamps,
			saveSlot,
		),
		3,
	);
	assert.ok(
		!(await b.page.evaluate(() =>
			JSON.stringify(localStorage).includes("@example.test"),
		)),
	);
	await b.page.locator("#cloud").scrollIntoViewIfNeeded();
	await b.page.screenshot({ path: ".local/cloud-390.png", fullPage: true });
	await b.page.click("[data-cloud='cloud']");
	await b.page.waitForSelector("#file", { state: "hidden" });
	assert.equal(
		await b.page.evaluate(
			(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}").stamps,
			saveSlot,
		),
		144,
	);
	await b.page.getByTestId("stamp").tap();
	await b.page.tap("#shift");
	const beforeLoad = mutations;
	await b.page.getByRole("button", { name: "Load cloud save" }).click();
	await b.page.waitForSelector("[data-cloud=cancel-load]");
	assert.match(await b.page.locator("#cloud").innerText(), /144 stamps/i);
	await b.page.locator("#cloud").scrollIntoViewIfNeeded();
	await b.page.screenshot({ path: ".local/cloud-preview.png" });
	await b.page.tap("[data-cloud=cancel-load]");
	const stamps = () =>
		b.page.evaluate(
			(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}").stamps,
			saveSlot,
		);
	assert.equal(await stamps(), 145);
	await b.page.tap("[data-cloud=preview]");
	await b.page.tap("[data-cloud=cloud]");
	await b.page.waitForSelector("#file", { state: "hidden" });
	assert.equal(mutations, beforeLoad);
	assert.equal(await stamps(), 144);
	await b.page.click("#shift");
	await b.page.click("[data-cloud='sync']");
	await b.page.waitForSelector("[data-cloud=sync]");
	await b.page.click("[data-cloud='logout']");
	await b.page.click("[data-cloud=delete]");
	await b.page.locator("#cloud").scrollIntoViewIfNeeded();
	await b.page.screenshot({ path: ".local/cloud-delete.png" });
	await b.page.click("[data-cloud=cancel]");
	assert.ok(b.account.signedIn && remote);
	await b.page.click("[data-cloud=logout]");
	await b.page.click("[data-cloud=keep]");
	await b.page.waitForSelector("[data-cloud=signin]");
	assert.ok(!b.account.signedIn && remote);
	await a.page.bringToFront();
	const remove = async () => {
		await a.page.click("[data-cloud=logout]");
		await a.page.click("[data-cloud=delete]");
		await a.page.click("[data-cloud=confirm-delete]");
	};
	await remove();
	await a.page.getByText(/Couldn’t confirm deletion/).waitFor();
	assert.ok(a.account.signedIn && remote);
	failDelete = false;
	await remove();
	await a.page.waitForSelector("[data-cloud=signin]");
	assert.equal(remote, null);
	assert.equal(a.account.signedIn, false);
	assert.equal(
		await a.page.evaluate(
			(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}").stamps,
			saveSlot,
		),
		144,
	);
	await b.page.bringToFront();
	denied = true;
	await b.page.click("[data-cloud='signin']");
	await b.page.getByText(/Cloud access denied/).waitFor();
	assert.equal(await b.page.locator("[data-cloud=local]").count(), 0);
	assert.equal(
		await b.page.evaluate(
			(slot) => JSON.parse(localStorage.getItem(slot) ?? "{}").stamps,
			saveSlot,
		),
		144,
	);
	await contextA.close();
	await contextB.close();
	console.log(
		"Cloud upload, divergent-device choice, sync, cancellation, retention, failed and confirmed deletion passed",
	);
} finally {
	await browser.close();
}
