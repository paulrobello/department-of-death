import { expect, test } from "bun:test";
import {
	fresh,
	buyPath,
	invest,
	reset,
	model,
	gross,
	rates,
	issueRuling,
} from "../src/game";
test("funding is permanent, repeatable and only spends surplus packages", () => {
	const s = fresh(0);
	s.packages = 3;
	expect(invest(s, "stamp")).toBe(false);
	s.departments = ["Records", "Personnel"];
	s.owned = ["S", "A1"];
	expect(invest(s, "auto")).toBe(true);
	expect(invest(s, "stamp")).toBe(true);
	expect(invest(s, "stamp")).toBe(true);
	expect(invest(s, "stamp")).toBe(false);
	expect(rates(s)).toMatchObject({ manual: 12, auto: 5 });
	expect(gross(s)).toBe(0);
	s.manualEarned = 250000;
	reset(s);
	expect(s.funding).toEqual({ stamp: 2, auto: 1 });
	expect(rates(s).manual).toBe(6);
	expect(s.packages).toBe(1);
});
test("buying a path is atomic, skips owned nodes and respects orientation", () => {
	const s = fresh(0);
	s.highest = 1;
	s.wallet = 5000;
	expect(model(s).skills.find((n) => n.id === "J1")?.pathReady).toBe(false);
	expect(buyPath(s, "J1")).toBe(false);
	expect(s.owned).toEqual([]);
	expect(s.wallet).toBe(5000);
	issueRuling(s, "deny");
	s.wallet = 889;
	expect(buyPath(s, "J1")).toBe(false);
	expect(s.owned).toEqual([]);
	s.wallet = 890;
	expect(buyPath(s, "J1")).toBe(true);
	expect(s.wallet).toBe(0);
	expect(s.owned).toEqual(["S", "M1", "M2", "C1", "J1"]);
	expect(buyPath(s, "J1")).toBe(false);
	expect(gross(s)).toBe(75);
	s.wallet = 290;
	expect(buyPath(s, "A2")).toBe(true);
	expect(s.wallet).toBe(0);
});
