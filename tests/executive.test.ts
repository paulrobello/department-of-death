import { expect, test } from "bun:test";
import {
	fresh,
	buy,
	rates,
	model,
	manage,
	stamp,
	gross,
	settle,
	issueRuling,
	reset,
} from "../src/game";
import { endingIds } from "../src/executive";
test("suite requires authority and both departments, and only signing activates it", () => {
	const s = fresh(0);
	s.wallet = 20000;
	s.departments = ["Personnel", "Records"];
	const sign = () => manage(s, { type: "sign", policy: "press" });
	sign();
	expect(s.executive.active).toBe(false);
	s.highest = 3;
	s.departments = ["Personnel"];
	sign();
	expect(s.executive.active).toBe(false);
	s.departments.push("Records");
	expect(buy(s, "E1")).toBe(false);
	manage(s, { type: "sign", policy: "amnesty" });
	manage(s, { type: "resolve", ending: "disclose" });
	expect(s.executive.ending).toBeNull();
	expect(s.executive.active).toBe(false);
	s.owned = ["A1"];
	settle(s, 1000, false);
	sign();
	sign();
	expect(s.executive.signed).toEqual(["press"]);
	expect(stamp(s).amount).toBe(5);
	expect(settle(s, 2000, false)).toBeCloseTo(3.2);
	expect(gross(s)).toBeCloseTo(12.2);
	manage(s, { type: "revoke", policy: "press" });
	expect(rates(s).manual).toBe(4);
	expect(rates(s).auto).toBe(4);
	expect(s.executive.active).toBe(true);
});
test("policy limits and tradeoffs are shared by previews, production and Appeals", () => {
	const s = fresh(0);
	s.highest = 3;
	s.wallet = 20000;
	s.departments = ["Personnel", "Records"];
	s.owned = ["A1"];
	manage(s, { type: "sign", policy: "open" });
	expect(model(s).appeals.active.outcomes[0].award).toBe(75);
	expect(issueRuling(s, "resurrect")).toBe(true);
	expect(s.appealEarned).toBe(75);
	manage(s, { type: "sign", policy: "press" });
	expect(s.executive.signed).toHaveLength(1);
	expect(buy(s, "E1")).toBe(true);
	manage(s, { type: "sign", policy: "docket" });
	expect(s.executive.signed).toHaveLength(1);
	expect(buy(s, "E2")).toBe(true);
	expect(rates(s).auto).toBeCloseTo(3.7);
	expect(buy(s, "E3")).toBe(true);
	manage(s, { type: "sign", policy: "docket" });
	manage(s, { type: "sign", policy: "press" });
	expect(s.executive.signed).toHaveLength(3);
	expect(rates(s).auto).toBeCloseTo(4.7);
	s.manualEarned = 250000;
	expect(reset(s)).toBe(true);
	expect(s.executive.signed).toEqual(["open"]);
});
test("hearing keeps one souvenir per resolution and never grants money or requires an audit", () => {
	const s = fresh(0);
	s.highest = 3;
	s.departments = ["Records", "Personnel"];
	s.mystery.directive = true;
	for (const ending of [...endingIds, ...endingIds])
		manage(s, { type: "resolve", ending });
	expect(s.executive.souvenirs).toEqual(endingIds);
	expect(gross(s)).toBe(0);
	expect(fresh(0).executive.ending).toBeNull();
});
