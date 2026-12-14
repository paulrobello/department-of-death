import { expect, test } from "bun:test";
import {
	fresh,
	defend,
	buy,
	model,
	reset,
	issueRuling,
	stamp,
} from "../src/game";
test("a frozen audit survives reload and restructuring, accepts free retries and never pays twice", () => {
	const s = fresh(0);
	defend(s, { type: "start" });
	expect(s.audit.frozen).toBeNull();
	s.highest = 3;
	s.manualEarned = 250000;
	s.wallet = 3000;
	issueRuling(s, "deny");
	stamp(s);
	defend(s, { type: "start" });
	expect(s.audit.active).toBe(false);
	expect(buy(s, "D1")).toBe(false);
	stamp(s);
	defend(s, { type: "start" });
	expect(s.audit.frozen?.stamps).toBe(1);
	const before = s.wallet;
	defend(s, { type: "answer", choice: 1 });
	expect(s.wallet).toBe(before);
	expect(s.audit.status).toBe("retry");
	defend(s, { type: "exempt" });
	expect(s.audit.commendations).toBe(0);
	expect(buy(s, "D1")).toBe(true);
	defend(s, { type: "retry" });
	defend(s, { type: "answer", choice: 0 });
	defend(s, { type: "answer", choice: 0 });
	expect(s.audit.commendations).toBe(1);
	const saved = structuredClone(s);
	expect(reset(saved)).toBe(true);
	expect(model(saved).trophies).toContain("commendation");
	defend(saved, { type: "next" });
	defend(saved, { type: "answer", choice: 2 });
	expect(saved.audit.commendations).toBe(2);
	defend(saved, { type: "next" });
	defend(saved, { type: "answer", choice: 1 });
	defend(saved, { type: "retry" });
	defend(saved, { type: "start" });
	defend(saved, { type: "answer", choice: 1 });
	expect(saved.audit.commendations).toBe(3);
});
test("an empty docket, missing signature exemption and expedited review all have a valid route", () => {
	const s = fresh(0);
	s.highest = 3;
	s.wallet = 5000;
	defend(s, { type: "start" });
	defend(s, { type: "answer", choice: 2 });
	for (const id of ["D1", "D2", "D3"]) expect(buy(s, id)).toBe(true);
	defend(s, { type: "exempt" });
	expect(s.audit.index).toBe(1);
	defend(s, { type: "answer", choice: 0 });
	expect(s.audit.index).toBe(2);
	defend(s, { type: "answer", choice: 1 });
	expect(s.audit.commendations).toBe(3);
});
