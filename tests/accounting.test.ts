import { expect, test } from "bun:test";
import { desks, remaining, requests, type Allocation } from "../src/accounting";
import {
	fresh,
	rates,
	model,
	buy,
	buyPath,
	fileBudget,
	issueRuling,
	reset,
	settle,
	stamp,
	gross,
	defend,
	type State,
} from "../src/game";
function draft(s: State, stamp: number, auto: number, appeal: number): void {
	fileBudget(s, { type: "clear" });
	for (const desk of desks)
		for (let n = 0; n < { stamp, auto, appeal }[desk]; n++)
			fileBudget(s, { type: "move", desk, delta: 1 });
}
test("budget is free at Senior Reaper, edits are separate and an unmatched filing activates skills", () => {
	const s = fresh(0);
	s.highest = 1;
	draft(s, 6, 0, 0);
	fileBudget(s, { type: "file" });
	expect(s.accounting.filed).toBeNull();
	expect(model(s).skills.some((k) => k.id === "K1")).toBe(false);
	s.highest = 2;
	expect(model(s).skills.some((k) => k.id === "K3")).toBe(false);
	draft(s, 5, 0, 0);
	fileBudget(s, { type: "file" });
	expect(s.accounting.filed).toBeNull();
	fileBudget(s, { type: "move", desk: "stamp", delta: 1 });
	fileBudget(s, { type: "move", desk: "auto", delta: 1 });
	fileBudget(s, { type: "move", desk: "appeal", delta: -1 });
	expect(remaining(s.accounting.draft)).toBe(0);
	fileBudget(s, { type: "file" });
	expect(s.wallet).toBe(0);
	expect(model(s).skills.find((k) => k.id === "K1")?.available).toBe(true);
	draft(s, 0, 6, 0);
	expect(stamp(s).amount).toBe(13);
	expect(settle(s, 1000, false)).toBe(0);
	fileBudget(s, { type: "restore" });
	expect(s.accounting.draft.stamp).toBe(6);
	draft(s, 0, 6, 0);
	fileBudget(s, { type: "file" });
	expect(settle(s, 2000, false)).toBe(6);
	expect(settle(s, 90000, true)).toBe(0);
	expect(s.wallet).toBe(19);
});
test("all six requests are solvable, pay exactly once and survive restructuring with a draft", () => {
	const s = fresh(0);
	s.highest = 3;
	const solutions: Allocation[] = [];
	for (const memo of requests) {
		const valid: Allocation[] = [];
		for (let stamp = 0; stamp <= 6; stamp++)
			for (let auto = 0; auto <= 6 - stamp; auto++) {
				const b = { stamp, auto, appeal: 6 - stamp - auto };
				if (memo.matches(b)) valid.push(b);
			}
		expect(valid).toHaveLength(1);
		solutions.push(valid[0]);
	}
	expect(new Set(solutions.map((b) => JSON.stringify(b))).size).toBe(6);
	for (const b of [...solutions, ...solutions]) {
		draft(s, b.stamp, b.auto, b.appeal);
		fileBudget(s, { type: "file" });
		fileBudget(s, { type: "file" });
	}
	expect(s.accounting.completed).toBe(6);
	expect(s.accountingEarned).toBe(2100);
	expect(gross(s)).toBe(2100);
	expect(s.wallet).toBe(2100);
	expect(buy(s, "K1")).toBe(true);
	expect(gross(s)).toBe(2100);
	draft(s, 4, 0, 0);
	s.manualEarned = 250000;
	const save = JSON.parse(JSON.stringify(s));
	expect(reset(save)).toBe(true);
	expect(save.lastShift.accounting).toBe(2100);
	expect(save.accountingEarned).toBe(0);
	expect(save.accounting).toEqual(s.accounting);
	expect(rates(save).manual).toBe(3);
	expect(fresh(0).accounting.filed).toBeNull();
});
test("Clean books requires both orientations, charges the shared wallet once and adds flat payouts", () => {
	const s = fresh(0);
	s.highest = 3;
	s.wallet = 5000;
	expect(buy(s, "K1")).toBe(false);
	draft(s, 2, 2, 2);
	fileBudget(s, { type: "file" });
	expect(buyPath(s, "K3")).toBe(false);
	expect(s.wallet).toBe(5150);
	defend(s, { type: "start" });
	defend(s, { type: "answer", choice: 0 });
	expect(buyPath(s, "K3")).toBe(true);
	expect(buy(s, "K3")).toBe(false);
	expect(s.wallet).toBe(2600);
	expect(rates(s)).toEqual({ manual: 9, fifth: 9, auto: 12 });
	expect(model(s).appeals.active.outcomes[0].award).toBe(90);
	expect(issueRuling(s, "resurrect")).toBe(true);
	expect(s.appealEarned).toBe(90);
	draft(s, 1, 3, 2);
	fileBudget(s, { type: "file" });
	expect(rates(s).auto).toBe(9);
});
