import { expect, test } from "bun:test";
import type { Model } from "../src/contract";
import { fresh, model } from "../src/game";
import { hostStrip } from "../src/hosts";

test("host strips are available for each real room and skip auxiliary dialogs", () => {
	const m = model(fresh(0));
	for (const room of [
		"intake",
		"records",
		"personnel",
		"private-office",
		"appeals",
		"field-operations",
		"executive-suite",
		"press",
		"accounting",
		"legal",
		"divine-audit",
		"heaven",
		"reincarnation",
		"it",
		"hell",
		"maintenance",
		"unlisted",
		"leads",
		"mailroom",
		"parallel",
		"temporal",
		"entropy",
	]) {
		expect(hostStrip(room, m)).toContain('data-host="hide"');
	}
	for (const page of [
		"chart",
		"shift",
		"uniform",
		"elevator",
		"posters",
		"archive",
		"new-game",
	])
		expect(hostStrip(page, m)).toBe("");
});

test("hidden hosts leave a reread control", () => {
	const m = model(fresh(0)) as Model & { hiddenHosts: string[] };
	m.hiddenHosts = ["records"];
	const html = hostStrip("records", m);
	expect(html).toContain('data-host="show"');
	expect(html).toContain("Show staff note");
});

test("host dialogue reflects saved callbacks", () => {
	const m = model(fresh(0));
	m.press.last = { award: 20, reaction: "A correction" };
	m.press.reputation = 4;
	m.appeals.history.push({ caseId: "x", outcome: "deny", award: 75, index: 0 });
	expect(hostStrip("press", m)).toContain("Reputation is 4");
	expect(hostStrip("appeals", m)).toContain("deny");
});
