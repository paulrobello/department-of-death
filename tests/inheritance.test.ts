import { expect, test } from "bun:test";
import {
	fresh,
	model,
	buy,
	buyPath,
	assign,
	stamp,
	reincarnate,
	reset,
	rates,
} from "../src/game";
test("previously owned souls honors both orientations and the named clerk for just one shift", () => {
	const s = fresh(0);
	s.highest = 3;
	s.wallet = 5000;
	s.departments = ["Personnel"];
	expect(buyPath(s, "P4")).toBe(false);
	assign(s, "mabel", "stamp");
	expect(buyPath(s, "P4")).toBe(false);
	expect(s.wallet).toBe(5000);
	reincarnate(s, { type: "release" });
	expect(buyPath(s, "P4")).toBe(true);
	expect(s.wallet).toBe(2850);
	stamp(s);
	expect(s.staff.trainee).toBeUndefined();
	stamp(s);
	expect(s.staff.trainee).toBe("mabel");
	s.manualEarned = 250000;
	reset(s);
	expect(rates(s).manual).toBe(8);
	s.wallet = 500;
	expect(buy(s, "P1")).toBe(true);
	expect(rates(s).manual).toBe(8);
	s.manualEarned = 250000;
	reset(s);
	expect(rates(s).manual).toBe(5);
});
test("completed editions and temporal replays preserve souvenirs across resets", () => {
	const s = fresh(0);
	s.manualEarned = 250000;
	s.temporal.used = true;
	s.press.edition = 4;
	reset(s);
	expect(model(s).trophies).toContain("painting");
	expect(model(s).trophies).toContain("relic");
});
