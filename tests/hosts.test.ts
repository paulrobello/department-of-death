import { expect, test } from "bun:test";
import type { Model } from "../src/contract";
import { fresh, model } from "../src/game";
import { hostStrip } from "../src/hosts";
import { uniformForm } from "../src/uniform";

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

test("Gary welcomes new staff without changing uniform controls", () => {
	const html = uniformForm({ visor: "green", logo: "skull" });
	expect(html).toContain("Gary");
	expect(html).toContain("The paperwork is already nervous.");
	expect(html).toContain('data-visor="green"');
	expect(html).toContain('data-logo="skull"');
	expect(html).toContain('id="save-uniform"');
});

test("Harold's recorded ruling follows him to Field Operations and IT", () => {
	const m = model(fresh(0));
	m.appeals.history.push({
		caseId: "harold-jenkins",
		outcome: "uphold",
		award: 80,
		index: 1,
	});
	const field = hostStrip("field-operations", m);
	const it = hostStrip("it", m);
	expect(field).toContain("plot number");
	expect(it).toContain("still on the mailing list");
	m.appeals.history[0].outcome = "reinstate";
	expect(hostStrip("field-operations", m)).toContain("bereavement leave");
	expect(hostStrip("it", m)).toContain("disabled Reply All");
});
