import { StampRate } from "../src/stamp-rate";
import { expect, test } from "bun:test";
import {
	fresh,
	holdRate,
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

test("first levels require funds and prerequisites and retain their original payouts", () => {
	const s = fresh(0);
	expect(buy(s, "S")).toBe(false);
	expect(model(s).current.name).toBe("Harold Jenkins");
	for (let i = 0; i < 10; i++) stamp(s);
	expect(buy(s, "S")).toBe(true);
	expect(s.wallet).toBe(0);
	expect(gross(s)).toBe(10);
	s.wallet = 2_000_000;
	expect(buy(s, "missing")).toBe(false);
	expect(buy(s, "B4")).toBe(false);
	expect(skills(s).find((n) => n.id === "B4")?.path).toContain("B2");
	for (const n of catalog.slice(1)) expect(buy(s, n.id)).toBe(true);
	expect(s.owned.length).toBe(26);
	expect(rates(s)).toEqual({ auto: 494.75, manual: 268.75, fifth: 1668.75 });
	for (let i = 1; i <= 5; i++)
		expect(stamp(s).amount).toBe(i === 5 ? 1668.75 : 268.75);
});

test("inactive time pays nothing even with the three focused production perks", () => {
	const s = fresh(0);
	s.owned = ["S", "A1"];
	expect(settle(s, 3600000, true)).toBe(0);
	expect(settle(s, 3600000, true)).toBe(0);
	expect(settle(s, 1000, true)).toBe(0);
	expect(settle(s, 36000000, true)).toBe(0);
	s.owned.push("F1", "F2", "F3");
	expect(settle(s, 72000000, true)).toBe(0);
	expect(settle(s, 72000250, false)).toBe(6.75);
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
const reinvest =
	"S M1 A1 S B1 M1 A1 M2 A2 S M3 B1 A3 B2 B3 A4 M4 A2 M2 M1 A5 M5 B4 A6 B5 M6";
for (const [route, hz, seconds] of [
	["S M1 M2 M3 M4 M5 M6", 2, 2977],
	["S A1 A2 A3 A4 A5 A6", 0, 2655.75],
	[mixed, 1, 2855],
	[mixed, 2, 1839],
	[reinvest, 2, 1092.5],
	[reinvest, 4, 603.5],
] as const)
	test(`first restructuring at ${seconds} seconds`, () => {
		const s = fresh(0);
		const queue = route.split(" ");
		let tick = 0;
		while (gross(s) < 250000 && tick < 4 * 3600) {
			tick++;
			settle(s, tick * 250, false);
			if (tick % (4 / (hz || 2)) === 0 && (hz || s.stamps < 30)) stamp(s);
			while (queue.length && buy(s, queue[0])) queue.shift();
			if (tick === 600 * 4 && route === reinvest) {
				expect(queue[0]).toBe(hz === 2 ? "B3" : "B4");
				expect(model(s).payout).toBe(0);
			}
		}
		expect(tick / 4).toBe(seconds);
		expect(model(s).payout).toBe(1);
	});

test("every level spends the quoted amount and caps without blocking branches", () => {
	const s = fresh(0);
	s.wallet = 200_000_000;
	for (const node of catalog) expect(buy(s, node.id)).toBe(true);
	expect(skills(s).filter((n) => n.maxLevel > 1)).toHaveLength(19);
	for (const node of catalog) {
		const info = () => {
			const item = skills(s).find((n) => n.id === node.id);
			if (!item) throw Error(node.id);
			return item;
		};
		for (let rank = 1; rank < info().maxLevel; rank++) {
			const next = info();
			expect(next.level).toBe(rank);
			expect(next.path).toEqual([node.id]);
			expect(next.price).toBe(node.price * [1, 5, 50, 500, 5000][rank]);
			const before = { ...rates(s), holdRate: holdRate(s) };
			const money = s.wallet;
			expect(buy(s, node.id)).toBe(true);
			expect(s.wallet).toBe(money - next.price);
			expect({ ...rates(s), holdRate: holdRate(s) }).not.toEqual(before);
		}
		const balance = s.wallet;
		expect(buy(s, node.id)).toBe(false);
		expect(info().available).toBe(false);
		expect(s.wallet).toBe(balance);
	}
	expect(s.owned.length).toBe(26);
	const saved = JSON.parse(JSON.stringify(s));
	expect(rates(saved)).toEqual(rates(s));
	saved.manualEarned = 250000;
	expect(reset(saved)).toBe(true);
	expect(skills(saved).find((n) => n.id === "S")?.level).toBe(1);
	expect(skills(saved).find((n) => n.id === "A3")?.level).toBe(0);
});
test("upgrading a prerequisite is optional and each additional rank needs funds", () => {
	const s = fresh(0);
	s.wallet = 59;
	buy(s, "S");
	expect(buy(s, "S")).toBe(false);
	expect(skills(s).find((n) => n.id === "M1")?.affordable).toBe(true);
	s.wallet++;
	expect(buy(s, "S")).toBe(true);
	expect(rates(s).manual).toBe(3);
	expect(s.wallet).toBe(0);
});

test("the displayed stamp rate counts real payouts and expires without changing income", () => {
	const s = fresh(0);
	s.owned = ["S", "M1", "M2", "M3", "A1", "A2", "B2"];
	const tracker = new StampRate();
	for (let i = 0; i < 5; i++) tracker.record(i * 500, stamp(s).amount);
	expect(tracker.perSecond(2500)).toBeCloseTo(72 / 5);
	expect(tracker.perSecond(5000)).toBeCloseTo((72 - 10.4) / 5);
	expect(tracker.perSecond(7000)).toBe(0);
	expect(tracker.pending).toBe(false);
	expect(settle(s, 5000, false)).toBe(20);
	expect(s.wallet).toBeCloseTo(92);
	tracker.record(7100, 1000);
	tracker.clear();
	expect(tracker.perSecond(7200)).toBe(0);
});

test("held stamping is a shift purchase independent of Repeat and payouts", () => {
	const s = fresh(0);
	s.owned = ["S", "A1", "A2"];
	s.wallet = 620;
	const payout = rates(s);
	expect(holdRate(s)).toBe(0);
	expect(buy(s, "H2")).toBe(false);
	for (const [id, hz] of [
		["H1", 2],
		["H2", 3],
		["H2", 4],
	] as const) {
		expect(buy(s, id)).toBe(true);
		expect(model(s).holdRate).toBe(hz);
		expect(rates(s)).toEqual(payout);
	}
	expect(s.wallet).toBe(0);
	const saved = JSON.parse(JSON.stringify(s));
	expect(holdRate(saved)).toBe(4);
	saved.manualEarned = 250000;
	expect(reset(saved)).toBe(true);
	expect(holdRate(saved)).toBe(0);
});

test("resume reconciles previously earned floor access before chart interaction without catch-up", () => {
	const s = fresh(0);
	s.manualEarned = 250010;
	s.wallet = 2000;
	s.owned = ["S"];
	expect(settle(s, 10000, true)).toBe(0);
	expect(s.highest).toBe(3);
	expect(s.wallet).toBe(2000);
	const visible = model(s).skills.map((n) => n.id);
	expect(visible).toContain("L1");
	expect(buy(s, "M1")).toBe(true);
	expect(model(s).skills.map((n) => n.id)).toEqual(visible);
	reset(s);
	settle(s, 20000, true);
	expect(s.highest).toBe(3);
});
