import { test, expect } from "bun:test";
import {
	fresh,
	settle,
	stamp,
	issueRuling,
	gross,
	buy,
	model,
	returnAppeal,
} from "../src/game";
test("A2–3: from zero funds, preview, participate and spend across floors after reload", () => {
	const s = fresh(0);
	s.manualEarned = 1000;
	settle(s, 0, true);
	expect(s.wallet).toBe(0);
	expect(model(s).skills.find((n) => n.id === "C1")?.available).toBe(false);
	expect(issueRuling(s, "resurrect")).toBe(true);
	const restored = structuredClone(s);
	expect(buy(restored, "S")).toBe(true);
	expect(restored.wallet).toBe(40);
	for (let i = 0; i < 80; i++) stamp(restored);
	expect(restored.wallet).toBe(200);
	expect(buy(restored, "C1")).toBe(true);
	expect(restored.wallet).toBe(0);
	expect(gross(restored)).toBe(1210);
});
test("the PRD wallet example preserves gross and every room sees the same balance", () => {
	const s = fresh(0);
	s.manualEarned = 1000;
	s.wallet = 1000;
	for (const id of ["S", "H1", "M1", "M2", "A1", "A2", "A1"])
		expect(buy(s, id)).toBe(true);
	expect(s.wallet).toBe(300);
	settle(s, 0, true);
	issueRuling(s, "resurrect");
	expect(model(s).wallet).toBe(350);
	expect(gross(s)).toBe(1050);
	expect(buy(s, "C1")).toBe(true);
	expect(model(s).wallet).toBe(150);
	expect(buy(s, "H2")).toBe(true);
	expect(model(s).wallet).toBe(50);
	expect(75 - model(s).wallet).toBe(25);
	expect(gross(s)).toBe(1050);
});
test("A6: linked files identify the original ruling before and after stamping across a reload", () => {
	const s = fresh(0);
	s.highest = 1;
	s.owned = ["J1"];
	issueRuling(s, "resurrect");
	returnAppeal(s);
	stamp(s);
	const file = model(s).archive.link(s.seen);
	expect(file?.name).toBe("Bernard Whitmore");
	expect(file?.details.join(" ")).toContain("Approve resurrection");
	const restored = structuredClone(s);
	expect(stamp(restored).amount).toBe(2);
	expect(model(restored).archive.link(1)).toEqual(file);
	expect(stamp(restored).amount).toBe(1);
});
