import { expect, test } from "bun:test";
import {
	buy,
	fresh,
	service,
	operate,
	reset,
	issueRuling,
	gross,
} from "../src/game";
import { accessB4, examine } from "../src/unlisted";
import { circuit } from "../src/maintenance";
test("repairs validate the power path, grant one award each and expose a second way into B4", () => {
	const s = fresh(0);
	const turn = (index: number) => service(s, { type: "rotate", index });
	const testRig = () => service(s, { type: "test" });
	turn(0);
	expect(s.maintenance.turns[0]).toBe(0);
	s.highest = 3;
	s.wallet = 9000;
	expect(buy(s, "T1")).toBe(false);
	turn(0);
	turn(1);
	turn(4);
	turn(5);
	testRig();
	expect(gross(s)).toBe(0);
	service(s, { type: "valve" });
	testRig();
	testRig();
	expect(s.repairEarned).toBe(75);
	expect(buy(s, "T1")).toBe(true);
	expect(buy(s, "T3")).toBe(false);
	operate(s, { type: "dispatch" });
	expect(s.field.jobs[0].remaining).toBe(30000);
	expect(buy(s, "X1")).toBe(true);
	expect(buy(s, "T3")).toBe(true);
	expect(s.field.jobs[0].remaining).toBe(30000);
	service(s, { type: "bridge", index: 0 });
	expect(s.maintenance.bypass).toBeNull();
	expect(buy(s, "T2")).toBe(true);
	service(s, { type: "bridge", index: 0 });
	for (const i of [1, 2, 3, 4, 5]) turn(i);
	service(s, { type: "valve" });
	expect(circuit(s.maintenance).complete).toBe(true);
	testRig();
	testRig();
	expect(s.repairEarned).toBe(225);
	expect(accessB4(s)).toBe(false);
	expect(issueRuling(s, "deny")).toBe(true);
	expect(accessB4(s)).toBe(true);
	examine(s, "desk");
	examine(s, "witness");
	examine(s, "directive");
	s.manualEarned = 250000;
	expect(reset(s)).toBe(true);
	expect(s.lastShift?.repairs).toBe(225);
	expect(s.mystery.directive).toBe(true);
	expect(accessB4(s)).toBe(true);
	expect(s.repairEarned).toBe(0);
	testRig();
	expect(gross(s)).toBe(0);
});
test("a completed Records investigation opens the floor but the directive still needs both clues", () => {
	const s = fresh(0);
	s.records.solved = 2;
	examine(s, "witness");
	expect(s.mystery.witness).toBe(false);
	s.records.solved = 3;
	examine(s, "witness");
	examine(s, "directive");
	expect(s.mystery.directive).toBe(false);
	examine(s, "desk");
	examine(s, "directive");
	expect(s.mystery.directive).toBe(true);
	expect(fresh(0).mystery.reading).toBeNull();
});
