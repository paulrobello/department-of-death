import { expect, test } from "bun:test";
import {
	fresh,
	model,
	buy,
	stamp,
	settle,
	reset,
	unlock,
	rates,
	gross,
	skills,
} from "../src/game";
import catalog from "../src/skills.json";

test("only funded, reachable, unique filings can be purchased", () => {
	const s = fresh(0);
	expect(buy(s, "S")).toBe(false);
	expect(model(s).current.name).toBe("Harold Jenkins");
	for (let i = 0; i < 10; i++) stamp(s);
	expect(buy(s, "S")).toBe(true);
	expect(s.wallet).toBe(0);
	expect(gross(s)).toBe(10);
	s.wallet = 1000000;
	expect(buy(s, "S")).toBe(false);
	expect(buy(s, "B4")).toBe(false);
	expect(skills(s).find((n) => n.id === "B4")?.path).toContain("B2");
	for (const n of catalog.slice(1)) expect(buy(s, n.id)).toBe(true);
	expect(s.owned.length).toBe(24);
	expect(rates(s)).toEqual({ auto: 468.75, manual: 268.75, fifth: 1668.75 });
	for (let i = 1; i <= 5; i++)
		expect(stamp(s).amount).toBe(i === 5 ? 1668.75 : 268.75);
});

test("offline settlement caps duration and never double counts", () => {
	const s = fresh(0);
	s.owned = ["S", "A1"];
	expect(settle(s, 3600000, true)).toBe(1800);
	expect(settle(s, 3600000, true)).toBe(0);
	expect(settle(s, 1000, true)).toBe(0);
	expect(settle(s, 36000000, true)).toBe(7200);
	s.owned.push("F1", "F2", "F3");
	expect(settle(s, 72000000, true)).toBe(28800);
	expect(settle(s, 72000250, false)).toBe(0.25);
	expect(s.stamps).toBe(0);
});
test("severance, permanent filings, archive and departments persist", () => {
	const s = fresh(0);
	expect(reset(s)).toBe(false);
	stamp(s);
	s.manualEarned = 1000000;
	s.owned = catalog.map((n) => n.id);
	expect(reset(s)).toBe(true);
	expect(model(s).archive.length).toBe(1);
	expect(s.packages).toBe(2);
	expect(gross(s)).toBe(0);
	expect(s.owned).toEqual(["F4", "F5", "F6", "S", "M1", "A1", "B1", "A2"]);
	expect(unlock(s, "Personnel")).toBe(true);
	expect(unlock(s, "Personnel")).toBe(false);
	expect(unlock(s, "Records")).toBe(true);
	expect(rates(s).manual).toBe(28);
	expect(rates(s).auto).toBe(24);
});
const mixed = "S M1 A1 B1 M2 A2 M3 A3 B2 B3 A4 M4 A5 M5 B4 A6 B5 M6";
for (const [route, hz, seconds] of [
	["S M1 M2 M3 M4 M5 M6", 2, 1112],
	["S A1 A2 A3 A4 A5 A6", 0, 1996],
	[mixed, 1, 905],
	[mixed, 2, 582.5],
] as const)
	test(`first restructuring at ${seconds} seconds`, () => {
		const s = fresh(0);
		const queue = route.split(" ");
		let tick = 0;
		while (gross(s) < 250000 && tick < 10000) {
			tick++;
			settle(s, tick * 250, false);
			if (tick % (hz === 1 ? 4 : 2) === 0 && (hz || s.stamps < 30)) stamp(s);
			while (queue.length && buy(s, queue[0])) queue.shift();
		}
		expect(tick / 4).toBe(seconds);
		expect(model(s).payout).toBe(1);
	});
