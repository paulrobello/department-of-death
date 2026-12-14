import { describe, expect, test } from "bun:test";
import {
	conclude,
	investigations,
	newCasebook,
	selectEvidence,
} from "../src/records";

describe("records investigations", () => {
	test("contains three linked, solvable cases with supplied evidence", () => {
		expect(investigations).toHaveLength(3);
		for (const investigation of investigations) {
			expect(investigation.exhibits.length).toBeGreaterThanOrEqual(4);
			expect(investigation.exhibits.length).toBeLessThanOrEqual(6);
			expect(investigation.options).toHaveLength(3);
			expect(investigation.links.length).toBeGreaterThanOrEqual(1);
		}
		expect(investigations[0].brief).toContain("century");
		expect(investigations[1].brief).toContain("4,000");
		expect(investigations[2].brief).toContain("B4");
	});

	test("links evidence, rejects duplicates, and handles deselection", () => {
		const book = newCasebook();
		expect(selectEvidence(book, 1)).toBe(false);
		expect(book.selected).toBe(1);
		expect(selectEvidence(book, 1)).toBe(false);
		expect(book.selected).toBeNull();
		expect(selectEvidence(book, 1)).toBe(false);
		expect(selectEvidence(book, 3)).toBe(true);
		expect(book.linked).toEqual([1, 3]);
		expect(selectEvidence(book, 1)).toBe(false);
		expect(book.feedback).toContain("already linked");
	});

	test("requires all links, gives useful wrong-answer feedback, and cannot replay", () => {
		const book = newCasebook();
		expect(conclude(book, 1)).toBe(0);
		expect(book.feedback).toContain("every required");
		selectEvidence(book, 1);
		selectEvidence(book, 3);
		expect(conclude(book, 0)).toBe(0);
		expect(book.feedback).toContain("signature");
		expect(conclude(book, 1)).toBe(40);
		expect(book.solved).toBe(1);
		expect(book.linked).toEqual([]);
		expect(conclude(book, 1)).toBe(0);
	});

	test("supports the later cases and survives JSON reload", () => {
		const book = newCasebook();
		selectEvidence(book, 1);
		selectEvidence(book, 3);
		expect(conclude(book, 1)).toBe(40);
		selectEvidence(book, 0);
		selectEvidence(book, 1);
		selectEvidence(book, 2);
		selectEvidence(book, 4);
		expect(conclude(book, 2)).toBe(65);
		const reloaded = JSON.parse(JSON.stringify(book));
		expect(reloaded).toEqual(book);
		selectEvidence(reloaded, 0);
		selectEvidence(reloaded, 3);
		selectEvidence(reloaded, 2);
		selectEvidence(reloaded, 4);
		expect(conclude(reloaded, 1)).toBe(90);
	});
});

import {
	fresh,
	investigate,
	unlock,
	issueRuling,
	reset,
	buy,
	display,
	model,
	gross,
	stamp,
} from "../src/game";
test("Records access, shared spending, exhibits and stories survive restructuring", () => {
	const s = fresh(0);
	s.highest = 3;
	s.wallet = 2500;
	s.manualEarned = 250000;
	s.packages = 1;
	expect(investigate(s, "link", 1)).toBe(false);
	expect(buy(s, "R1")).toBe(false);
	expect(unlock(s, "Records")).toBe(true);
	expect(buy(s, "R1")).toBe(false);
	expect(investigate(s, "link", 1)).toBe(true);
	expect(investigate(s, "link", 3)).toBe(true);
	expect(buy(s, "R1")).toBe(true);
	expect(buy(s, "R2")).toBe(true);
	expect(investigate(s, "conclude", 0)).toBe(true);
	expect(s.wallet).toBe(1600);
	expect(investigate(s, "conclude", 1)).toBe(true);
	expect(investigate(s, "conclude", 1)).toBe(false);
	expect(s.wallet).toBe(1640);
	expect(s.recordsEarned).toBe(40);
	expect(gross(s)).toBe(250040);
	expect(display(s, ["ledger", null, null])).toBe(true);
	expect(issueRuling(s, "exhibit")).toBe(false);
	expect(issueRuling(s, "deny")).toBe(true);
	expect(buy(s, "C1")).toBe(true);
	expect(buy(s, "R3")).toBe(true);
	expect(s.wallet).toBe(625);
	expect(model(s).appeals.active.outcomes.at(-1)?.award).toBe(260);
	expect(issueRuling(s, "exhibit")).toBe(true);
	expect(issueRuling(s, "exhibit")).toBe(false);
	expect(s.records.cited).toBe(1);
	for (let n = 0; n < 9; n++) expect(stamp(s).amount).toBe(2);
	expect(stamp(s).amount).toBe(6);
	investigate(s, "next", 0);
	investigate(s, "link", 2);
	investigate(s, "link", 4);
	expect(reset(s)).toBe(true);
	expect(s.records.solved).toBe(1);
	expect(s.records.cited).toBe(1);
	expect(s.records.linked).toEqual([2, 4]);
	expect(s.lastShift?.records).toBe(40);
	expect(s.recordsEarned).toBe(0);
	expect(s.staff.shelf[0]).toBe("ledger");
	expect(s.owned).not.toContain("R2");
	expect(model(s).skills.find((n) => n.id === "R1")?.available).toBe(true);
});
