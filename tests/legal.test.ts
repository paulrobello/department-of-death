import { expect, test } from "bun:test";
import {
	activeLegal,
	available,
	best,
	litigate,
	newLegal,
	quote,
} from "../src/legal";
import {
	buy,
	buyPath,
	fileBudget,
	fileClass,
	fresh,
	gross,
	model,
	reset,
	settle,
	stamp,
	type State,
} from "../src/game";

function settleClass(s: State, row: number, brief: number): void {
	fileClass(s, { type: "select", row, brief });
	fileClass(s, { type: "seal", row, brief, docket: s.legal.number });
}
test("a free manual seal closes the matching class once, including after reload", () => {
	const s = fresh(0);
	s.highest = 1;
	settleClass(s, 0, 1);
	expect(model(s).skills.some((k) => k.id === "Y1")).toBe(false);
	expect(s.legal.selected).toBeNull();
	s.highest = 2;
	fileClass(s, { type: "select", row: 0, brief: 1 });
	expect(activeLegal(s.legal)).toBe(false);
	expect(model(s).skills.find((k) => k.id === "Y1")?.available).toBe(false);
	fileClass(s, { type: "seal", docket: 1, row: 1, brief: 1 });
	expect(s.wallet).toBe(0);
	const saved: State = JSON.parse(JSON.stringify(s));
	expect(saved.legal.classes[0].people).toHaveLength(4);
	const press = { type: "seal", docket: 1, row: 0, brief: 1 } as const;
	fileClass(saved, press);
	fileClass(saved, press);
	expect(saved.wallet).toBe(220);
	expect(saved.legalEarned).toBe(220);
	expect(gross(saved)).toBe(220);
	expect(saved.stamps).toBe(0);
	expect(saved.seen).toBe(0);
	expect(model(saved).skills.find((k) => k.id === "Y1")?.available).toBe(true);
	settleClass(saved, 1, 1);
	settleClass(saved, 0, 2);
	fileClass(saved, { type: "next" });
	expect(saved.legal.sealed).toHaveLength(1);
	expect(saved.legal.number).toBe(1);
	settleClass(saved, 1, 2);
	settleClass(saved, 2, 0);
	expect(saved.wallet).toBe(675);
	expect(saved.legal.perfect).toBe(1);
	fileClass(saved, { type: "next" });
	expect(saved.legal.lastTotal).toBe(675);
	expect(activeLegal(saved.legal)).toBe(true);
	fileClass(saved, { type: "select", row: 0, brief: 1 });
	fileClass(saved, press);
	expect(saved.legal.sealed).toHaveLength(0);
	expect(saved.wallet).toBe(675);
});
test("all six assignments finish and only a best total gets a single bonus", () => {
	const scores: number[] = [];
	for (let a = 0; a < 3; a++)
		for (let b = 0; b < 3; b++) {
			if (b === a) continue;
			const l = newLegal();
			let score = 0;
			for (const [row, brief] of [a, b, 3 - a - b].entries()) {
				const p = { row, brief };
				const preview = quote(l, p, [], 0);
				litigate(l, { ...p, type: "select" }, [], 0);
				const paid = litigate(l, { ...p, type: "seal", docket: 1 }, [], 0);
				expect(paid).toBe(preview.paid);
				score += paid;
			}
			scores.push(score);
			expect(l.perfect).toBe(Number(score === 675));
		}
	expect(scores).toHaveLength(6);
	expect(Math.max(...scores)).toBe(675);
	expect(scores.filter((n) => n === 675)).toHaveLength(1);
});
test("legal payments use the filed budget and previously sealed awards stay fixed through a reset", () => {
	const s = fresh(0);
	s.highest = 2;
	s.wallet = 3000;
	expect(buy(s, "Y1")).toBe(false);
	settleClass(s, 0, 1);
	expect(buyPath(s, "Y3")).toBe(false);
	expect(s.wallet).toBe(3220);
	for (let i = 0; i < 6; i++)
		fileBudget(s, { type: "move", desk: "stamp", delta: 1 });
	fileBudget(s, { type: "file" });
	expect(buyPath(s, "Y3")).toBe(true);
	expect(s.wallet).toBe(1170);
	fileBudget(s, { type: "clear" });
	settleClass(s, 1, 2);
	expect(s.legalEarned).toBe(220 + 60 + 110 + 60);
	fileClass(s, { type: "select", row: 2, brief: 0 });
	stamp(s);
	settle(s, 50000, false);
	expect(s.legal.sealed).toHaveLength(2);
	s.manualEarned = 250000;
	expect(reset(s)).toBe(true);
	expect(s.lastShift?.legal).toBe(450);
	expect(s.legalEarned).toBe(0);
	expect(s.legal.selected).toEqual({ row: 2, brief: 0 });
	fileClass(s, { type: "seal", docket: 1, row: 2, brief: 0 });
	expect(s.legalEarned).toBe(305);
	expect(s.legal.sealed.map((j) => j.paid)).toEqual([220, 230, 305]);
	expect(fresh(0).legal.sealed).toHaveLength(0);
});
test("new dockets stay bounded and the adviser always has an optimal path", () => {
	const l = newLegal();
	for (let docket = 1; docket <= 100; docket++) {
		expect(new Set(l.classes.map((c) => c.cause)).size).toBe(3);
		expect(new Set(l.classes.flatMap((c) => c.people)).size).toBe(9);
		for (const row of [1, 0, 2]) {
			const brief = [0, 1, 2].find(
				(brief) =>
					available(l, { row, brief }) &&
					best(l, [...l.sealed, { row, brief }]) === best(l, []),
			);
			if (brief === undefined) throw Error("No legal move");
			litigate(l, { type: "select", row, brief }, [], 0);
			litigate(l, { type: "seal", docket, row, brief }, [], 0);
		}
		expect(l.perfect).toBe(docket);
		litigate(l, { type: "next" }, [], 0);
		expect(l.sealed).toHaveLength(0);
	}
});
