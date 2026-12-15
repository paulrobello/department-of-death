import { expect, test } from "bun:test";
import { validState } from "../src/cloud";
import {
	buy,
	fresh,
	model,
	reset,
	skillIds,
	stamp,
	type State,
} from "../src/game";

const earned = (s: State) =>
	model(s)
		.achievements()
		.filter((row) => row.earned)
		.map((row) => row.name);

test("the ledger starts locked with distinct goals and one entry per skill", () => {
	const s = fresh(0);
	const rows = model(s).achievements();
	expect(rows.length).toBeGreaterThanOrEqual(100);
	expect(new Set(rows.map((row) => row.name)).size).toBe(rows.length);
	expect(new Set(rows.map((row) => row.goal)).size).toBe(rows.length);
	expect(earned(s)).toEqual([]);
	s.owned = [...skillIds];
	expect(earned(s)).toHaveLength(skillIds.size);
});

test("existing saves earn credit and restructuring retains skill achievements without ownership", () => {
	const s = fresh(0);
	stamp(s);
	expect(earned(s)).toEqual(["First impression"]);
	s.wallet = s.manualEarned = 250000;
	expect(buy(s, "S")).toBe(true);
	expect(validState(s)).toBe(true);
	expect(earned(s)).toContain("Probationary Ink");
	expect(reset(s)).toBe(true);
	const restored = JSON.parse(JSON.stringify(s));
	expect(validState(restored)).toBe(true);
	expect(restored.owned).not.toContain("S");
	expect(earned(restored)).toContain("Probationary Ink");
	expect(earned(restored)).toContain("Exit interview");
	expect(earned(restored)).toContain("First impression");
	for (const previousSkills of [["S", "S"], ["unknown"], "S", null])
		expect(validState({ ...restored, previousSkills })).toBe(false);
});
