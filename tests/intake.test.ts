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
import type { State } from "../src/game";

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

type Opener = (s: State) => void;
const withDepartment: Opener = (s) => {
	s.departments = ["Records"];
};
const withStaff: Opener = (s) => {
	s.departments = ["Personnel"];
};
// One prerequisite-free skill per room, the state that opens it, and the state that leaves it shut.
const roomGates: [string, string, Opener, Opener][] = [
	[
		"Records",
		"R1",
		(s) => {
			s.departments = ["Records"];
			s.records.active = true;
		},
		(s) => {
			s.departments = ["Records"];
		},
	],
	[
		"Lives",
		"N1",
		(s) => {
			withDepartment(s);
			s.lives.active = true;
		},
		withDepartment,
	],
	[
		"Temporal",
		"Z1",
		(s) => {
			s.highest = 3;
			s.temporal.active = true;
		},
		(s) => {
			s.highest = 2;
			s.temporal.active = true;
		},
	],
	[
		"Entropy",
		"G1",
		(s) => {
			s.highest = 3;
			s.entropy.active = true;
		},
		(s) => {
			s.highest = 3;
		},
	],
	[
		"Parallel",
		"O1",
		(s) => {
			withStaff(s);
			s.parallel.active = true;
		},
		(s) => {
			s.departments = ["Records"];
			s.parallel.active = true;
		},
	],
	[
		"Press",
		"V1",
		(s) => {
			s.highest = 2;
			s.press.active = true;
		},
		(s) => {
			s.highest = 1;
			s.press.active = true;
		},
	],
	[
		"Heaven",
		"W1",
		(s) => {
			withDepartment(s);
			s.heaven.active = true;
		},
		(s) => {
			s.heaven.active = true;
		},
	],
	[
		"Switchboard",
		"I1",
		(s) => {
			s.highest = 2;
			s.it.active = true;
		},
		(s) => {
			s.highest = 2;
		},
	],
	[
		"Legal",
		"Y1",
		(s) => {
			s.highest = 2;
			s.legal.number = 2;
		},
		(s) => {
			s.highest = 2;
		},
	],
	[
		"Accounting",
		"K1",
		(s) => {
			s.highest = 2;
			s.accounting.filed = { stamp: 1, auto: 1, appeal: 1 };
		},
		(s) => {
			s.highest = 2;
		},
	],
	[
		"Audit",
		"D1",
		(s) => {
			s.highest = 3;
			s.audit.active = true;
		},
		(s) => {
			s.highest = 2;
			s.audit.active = true;
		},
	],
	[
		"Executive",
		"E1",
		(s) => {
			s.highest = 3;
			s.departments = ["Records", "Personnel"];
			s.executive.active = true;
		},
		(s) => {
			s.highest = 3;
			s.departments = ["Records"];
			s.executive.active = true;
		},
	],
	[
		"Maintenance",
		"T1",
		(s) => {
			s.highest = 3;
			s.maintenance.active = true;
		},
		(s) => {
			s.highest = 3;
		},
	],
	[
		"Hell",
		"Q1",
		(s) => {
			withDepartment(s);
			s.hell.active = true;
		},
		(s) => {
			s.hell.active = true;
		},
	],
	[
		"Field",
		"X1",
		(s) => {
			s.highest = 2;
			s.field.active = true;
		},
		(s) => {
			s.highest = 1;
			s.field.active = true;
		},
	],
	[
		"Personnel",
		"P1",
		(s) => {
			withStaff(s);
			s.staff.active = true;
		},
		withStaff,
	],
	[
		"Appeals",
		"C1",
		(s) => {
			s.highest = 1;
			s.appeals.history = [
				{ caseId: "a", outcome: "honor", award: 1, index: 0 },
			];
		},
		(s) => {
			s.highest = 1;
		},
	],
];
// A skill the chart does not list is neither available nor affordable.
function skill(s: State, id: string) {
	const item = skills(s).find((n) => n.id === id);
	return {
		price: item?.price ?? 0,
		maxLevel: item?.maxLevel ?? 0,
		level: item?.level ?? 0,
		path: item?.path ?? [],
		available: item?.available ?? false,
		affordable: item?.affordable ?? false,
	};
}
function flush(s: State, opener: Opener, wallet: number): State {
	opener(s);
	s.wallet = wallet;
	return s;
}

test("each room gate opens its first skill only when its own state is met", () => {
	for (const [room, id, open, shut] of roomGates) {
		const locked = flush(fresh(0), shut, 1_000_000);
		expect(skill(locked, id).available, `${room} closed`).toBe(false);
		expect(skill(locked, id).affordable, `${room} closed funds`).toBe(false);
		expect(buy(locked, id), `${room} cannot buy while closed`).toBe(false);
		expect(locked.wallet).toBe(1_000_000);
		const active = flush(fresh(0), open, 1_000_000);
		expect(skill(active, id).available, `${room} open`).toBe(true);
		expect(skill(active, id).affordable, `${room} open funds`).toBe(true);
	}
});

test("an open room keeps available distinct from affordable and charges only on purchase", () => {
	for (const [room, id, open] of roomGates) {
		const s = flush(fresh(0), open, 0);
		const poor = skill(s, id);
		expect(poor.available, room).toBe(true);
		expect(poor.affordable, room).toBe(false);
		expect(buy(s, id), room).toBe(false);
		s.wallet = poor.price - 1;
		expect(skill(s, id).affordable, `${room} one short`).toBe(false);
		s.wallet = poor.price;
		expect(skill(s, id).affordable, `${room} exact`).toBe(true);
		expect(buy(s, id), room).toBe(true);
		expect(s.wallet, room).toBe(0);
	}
});

test("room gates share the same boundaries as the rank thresholds", () => {
	const press = (highest: number) => {
		const s = flush(
			fresh(0),
			(n) => {
				n.highest = highest;
				n.press.active = true;
			},
			100_000,
		);
		return skill(s, "V1").available;
	};
	expect([press(1), press(2), press(3)]).toEqual([false, true, true]);
	const temporal = (highest: number) =>
		flush(
			fresh(0),
			(n) => {
				n.highest = highest;
				n.temporal.active = true;
			},
			100_000,
		);
	expect([2, 3].map((h) => skill(temporal(h), "Z1").available)).toEqual([
		false,
		true,
	]);
});

test("Switchboard's third skill also needs Hell and a department", () => {
	const reach = (hell: boolean, departments: State["departments"]) => {
		const s = fresh(0);
		s.highest = 2;
		s.it.active = true;
		s.hell.active = hell;
		s.departments = departments;
		s.wallet = 1_000_000;
		s.owned = ["I1", "Q1"];
		return skill(s, "I3");
	};
	expect(reach(false, ["Records"]).available).toBe(false);
	expect(reach(true, []).available).toBe(false);
	expect(reach(true, ["Records"]).available).toBe(true);
	expect(reach(true, ["Records"]).affordable).toBe(true);
});

test("joint skills need every prerequisite and their own room", () => {
	const s = fresh(0);
	s.highest = 3;
	s.departments = ["Records", "Personnel"];
	s.legal.number = 2;
	s.accounting.filed = { stamp: 1, auto: 1, appeal: 1 };
	s.audit.active = true;
	s.wallet = 10_000_000;
	expect(skill(s, "K3").available).toBe(false);
	expect(buy(s, "K3")).toBe(false);
	expect(skill(s, "K3").path).toEqual(["K1", "K2", "D1", "K3"]);
	for (const id of ["K1", "K2", "D1"]) expect(buy(s, id)).toBe(true);
	expect(skill(s, "K3").available).toBe(true);
	const before = s.wallet;
	const price = skill(s, "K3").price;
	expect(buy(s, "K3")).toBe(true);
	expect(s.wallet).toBe(before - price);
	expect(s.owned.filter((id) => id === "K3")).toHaveLength(1);
});

test("Previously Owned Souls needs Personnel, staff and Lives together", () => {
	const reach = (staff: boolean, lives: boolean, personnel: boolean) => {
		const s = fresh(0);
		s.departments = personnel ? ["Personnel"] : ["Records"];
		s.staff.active = staff;
		s.lives.active = lives;
		s.owned = ["P1", "N1"];
		s.wallet = 1_000_000;
		return skill(s, "P4").available;
	};
	expect(reach(true, true, true)).toBe(true);
	expect(reach(false, true, true)).toBe(false);
	expect(reach(true, false, true)).toBe(false);
	expect(reach(true, true, false)).toBe(false);
});

test("level caps close a skill in an open room until restructuring", () => {
	const s = flush(
		fresh(0),
		(n) => {
			n.highest = 3;
			n.maintenance.active = true;
		},
		1e12,
	);
	const cap = skill(s, "T1").maxLevel;
	for (let rank = 1; rank <= cap; rank++) {
		expect(skill(s, "T1").available).toBe(true);
		expect(buy(s, "T1")).toBe(true);
	}
	expect(skill(s, "T1").level).toBe(cap);
	expect(skill(s, "T1").available).toBe(false);
	expect(skill(s, "T1").affordable).toBe(false);
	expect(buy(s, "T1")).toBe(false);
});
