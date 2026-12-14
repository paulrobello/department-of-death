import { expect, test } from "bun:test";
import {
	collectTime,
	editTime,
	newTemporal,
	recordTime,
	resetTime,
	timeBonus,
} from "../src/temporal";

test("records only the latest focused minute and caps a collection to that minute", () => {
	const t = newTemporal();
	editTime(t, { type: "inspect" }, []);
	recordTime(t, 70_000, 10);
	editTime(t, { type: "select", seconds: 10 }, []);
	editTime(t, { type: "arm" }, []);
	expect(timeBonus(t)).toBe(100);
	expect(collectTime(t)).toBe(100);
	expect(collectTime(t)).toBe(0);
});

test("selection upgrades, disarm, reset, and zero-rate observation are safe", () => {
	const t = newTemporal();
	editTime(t, { type: "inspect" }, []);
	recordTime(t, 10_000, 0);
	editTime(t, { type: "select", seconds: 60 }, []);
	expect(t.selected).toBe(10);
	editTime(t, { type: "select", seconds: 30 }, ["Z1"]);
	expect(t.selected).toBe(30);
	editTime(t, { type: "arm" }, ["Z1"]);
	editTime(t, { type: "disarm" }, ["Z1"]);
	expect(collectTime(t)).toBe(0);
	resetTime(t);
	expect(t.active).toBe(true);
	expect(timeBonus(t)).toBe(0);
});
import { fresh, reviewTime, stamp, settle, buy, reset } from "../src/game";
test("only passive output from focused seconds can be replayed once, even across reload", () => {
	const s = fresh(0);
	s.owned = ["A1"];
	s.wallet = 5000;
	reviewTime(s, { type: "inspect" });
	expect(s.temporal.active).toBe(false);
	s.highest = 3;
	reviewTime(s, { type: "inspect" });
	reviewTime(s, { type: "arm" });
	expect(s.temporal.armed).toBe(false);
	settle(s, 5500, false);
	settle(s, 800000, true);
	settle(s, 804500, false);
	expect(timeBonus(s.temporal)).toBe(10);
	expect(buy(s, "Z1")).toBe(true);
	expect(buy(s, "Z3")).toBe(true);
	reviewTime(s, { type: "arm" });
	const saved = structuredClone(s);
	saved.owned.push("A2");
	settle(saved, 900000, false);
	expect(timeBonus(saved.temporal)).toBe(10);
	expect(stamp(saved, false).amount).toBe(1);
	expect(stamp(saved).amount).toBe(11);
	expect(stamp(saved).amount).toBe(1);
	saved.manualEarned = 250000;
	reset(saved);
	expect(saved.temporal.used).toBe(false);
	expect(timeBonus(saved.temporal)).toBe(0);
});
