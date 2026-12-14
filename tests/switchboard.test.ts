import { expect, test } from "bun:test";
import {
	fresh,
	model,
	buy,
	buyPath,
	setRule,
	stamp,
	processQueue,
	issueRuling,
	operate,
	settle,
	reset,
	gross,
	fileClass,
	type State,
} from "../src/game";
import { holdBonus, type Source } from "../src/switchboard";
function connect(
	s: State,
	source: Source,
	route: "express" | "delay" = "express",
): void {
	setRule(s, { type: "source", source });
	setRule(s, { type: "route", route });
	setRule(s, { type: "apply" });
}
test("only connecting a rule activates IT, previews are free and each eligible event pays once", () => {
	const s = fresh(0);
	connect(s, "appeals");
	expect(s.it.active).toBe(false);
	s.highest = 2;
	expect(model(s).skills.some((k) => k.id === "I3")).toBe(false);
	setRule(s, { type: "test" });
	expect(s.it.active).toBe(false);
	expect(s.wallet).toBe(0);
	expect(buy(s, "I1")).toBe(false);
	connect(s, "intake");
	connect(s, "intake");
	connect(s, "field");
	expect(s.it.rules).toEqual([{ source: "intake", route: "express" }]);
	expect(s.wallet).toBe(0);
	for (let i = 0; i < 5; i++) stamp(s);
	expect(s.wallet).toBe(15);
	expect(s.itEarned).toBe(10);
	expect(s.manualEarned).toBe(5);
	expect(s.seen).toBe(5);
	setRule(s, { type: "disconnect", source: "intake" });
	for (let i = 0; i < 5; i++) stamp(s);
	expect(gross(s)).toBe(20);
});
test("busy event lines reject overflow and preserve agreed payments through pause, disconnect, save and restructuring", () => {
	let s = fresh(0);
	s.highest = 3;
	s.wallet = 3000;
	connect(s, "intake", "delay");
	for (let i = 0; i < 10; i++) stamp(s);
	expect(s.it.jobs).toHaveLength(1);
	expect(s.it.jobs[0].pay).toBe(20);
	expect(buy(s, "I1")).toBe(true);
	expect(buy(s, "I2")).toBe(true);
	connect(s, "appeals", "delay");
	expect(issueRuling(s, "fake")).toBe(false);
	expect(s.it.jobs).toHaveLength(1);
	issueRuling(s, "deny");
	expect(s.it.jobs[1].pay).toBe(60);
	settle(s, 5000, false);
	settle(s, 800000, true);
	s = JSON.parse(JSON.stringify(s));
	expect(s.it.jobs[0].remaining).toBe(10000);
	s.manualEarned = 250000;
	expect(reset(s)).toBe(true);
	expect(s.it.rules).toHaveLength(1);
	setRule(s, { type: "disconnect", source: "intake" });
	settle(s, 809999, false);
	expect(s.wallet).toBe(0);
	settle(s, 810000, false);
	expect(s.wallet).toBe(80);
	settle(s, 850000, false);
	expect(s.itEarned).toBe(80);
	expect(s.it.jobs).toHaveLength(0);
	expect(s.seen).toBe(10);
});
test("no IT ticket resolves an active choice and only successful claims, seals and hearings count", () => {
	const s = fresh(0);
	s.highest = 2;
	s.departments = ["Records"];
	connect(s, "field");
	operate(s, { type: "dispatch" });
	settle(s, 50000, false);
	expect(s.itEarned).toBe(0);
	operate(s, { type: "claim", id: "1" });
	operate(s, { type: "claim", id: "1" });
	expect(s.itEarned).toBe(35);
	setRule(s, { type: "disconnect", source: "field" });
	connect(s, "legal");
	fileClass(s, { type: "select", row: 0, brief: 0 });
	expect(s.itEarned).toBe(35);
	for (let i = 0; i < 2; i++)
		fileClass(s, { type: "seal", row: 0, brief: 0, docket: 1 });
	expect(s.itEarned).toBe(65);
	setRule(s, { type: "disconnect", source: "legal" });
	connect(s, "hell");
	processQueue(s, { type: "seat", id: 1 });
	expect(s.itEarned).toBe(65);
	for (let i = 0; i < 2; i++) processQueue(s, { type: "route", id: 1 });
	expect(s.itEarned).toBe(80);
});
test("one hold clock for all seats, only a direct stamp spends earned minutes, no offline catch-up or repeat bonus", () => {
	const s = fresh(0);
	s.highest = 3;
	s.wallet = 5000;
	s.departments = ["Personnel"];
	connect(s, "field");
	expect(buyPath(s, "I3")).toBe(false);
	expect(s.wallet).toBe(5000);
	processQueue(s, { type: "route", id: 1 });
	expect(buyPath(s, "I3")).toBe(true);
	settle(s, 90000, false);
	expect(s.it.holdMs).toBe(0);
	for (const id of [2, 3]) processQueue(s, { type: "seat", id });
	settle(s, 149999, false);
	expect(holdBonus(s.it)).toBe(0);
	settle(s, 150000, false);
	expect(holdBonus(s.it)).toBe(50);
	settle(s, 999000, true);
	expect(holdBonus(s.it)).toBe(50);
	for (const id of [2, 3]) processQueue(s, { type: "seat", id });
	settle(s, 1200000, false);
	expect(holdBonus(s.it)).toBe(50);
	expect(stamp(s, false).amount).toBe(2);
	expect(stamp(s).amount).toBe(52);
	expect(stamp(s).amount).toBe(2);
	processQueue(s, { type: "seat", id: 2 });
	settle(s, 1300000, false);
	expect(stamp(s).amount).toBe(52);
	expect(s.it.holdMs).toBe(40000);
	settle(s, 1800000, false);
	expect(holdBonus(s.it)).toBe(150);
	expect(stamp(s).amount).toBe(152);
	expect(holdBonus(s.it)).toBe(0);
	settle(s, 1900000, false);
	s.manualEarned = 250000;
	reset(s);
	expect(s.it.holdMs).toBe(0);
	expect(s.it.active).toBe(true);
});
