import { expect, test } from "bun:test";
import {
	assign,
	buy,
	display,
	fresh,
	gross,
	hire,
	issueRuling,
	model,
	rates,
	reset,
	settle,
	stamp,
	unlock,
} from "../src/game";
import { move } from "../src/personnel";

test("Personnel ownership and free orientation are separate from soul purchases", () => {
	const s = fresh(0);
	s.highest = 3;
	s.wallet = 5000;
	expect(assign(s, "mabel", "stamp")).toBe(false);
	expect(hire(s, "brenda")).toBe(false);
	expect(buy(s, "P1")).toBe(false);
	expect(model(s).skills.some((n) => n.id === "P1")).toBe(false);
	s.packages = 1;
	expect(unlock(s, "Personnel")).toBe(true);
	expect(buy(s, "P1")).toBe(false);
	expect(hire(s, "brenda")).toBe(false);
	expect(model(s).skills.find((n) => n.id === "P3")?.path).toEqual([
		"P1",
		"P2",
		"S",
		"A1",
		"A2",
		"P3",
	]);
	s.wallet = 0;
	expect(assign(s, "mabel", "auto")).toBe(true);
	expect(s.staff.active).toBe(true);
	expect(holdings(s)).toEqual([2, 2]);
	expect(settle(s, 10000, true)).toBe(10);
	expect(settle(s, 10000, true)).toBe(0);
	expect(assign(s, "mabel", "stamp")).toBe(true);
	expect(holdings(s)).toEqual([5, 0]);
	expect(stamp(s).amount).toBe(5);
	expect(assign(s, "mabel", null)).toBe(true);
	expect(holdings(s)).toEqual([2, 0]);
	expect(hire(s, "brenda")).toBe(false);
	expect(gross(s)).toBe(15);
});
function holdings(s: ReturnType<typeof fresh>): number[] {
	const { manual, auto } = rates(s);
	return [manual, auto];
}
test("training, exclusive posts, shared purchases and appeal awards survive or reset as specified", () => {
	const s = fresh(0);
	s.highest = 3;
	s.manualEarned = 250000;
	s.wallet = 5000;
	s.packages = 1;
	unlock(s, "Personnel");
	assign(s, "mabel", "stamp");
	expect(hire(s, "brenda")).toBe(true);
	expect(hire(s, "brenda")).toBe(false);
	expect(hire(s, "kevin")).toBe(true);
	expect(s.wallet).toBe(3900);
	expect(move(s.staff, "brenda", "stamp")).toEqual({ stamp: "brenda" });
	expect(s.staff.posts.stamp).toBe("mabel");
	assign(s, "brenda", "appeal");
	assign(s, "kevin", "auto");
	expect(holdings(s)).toEqual([5, 12]);
	expect(buy(s, "P3")).toBe(false);
	for (const id of ["P1", "P2", "S", "A1", "A2", "P3"])
		expect(buy(s, id)).toBe(true);
	expect(holdings(s)).toEqual([10, 42]);
	expect(model(s).appeals.active.outcomes[0].award).toBe(100);
	expect(issueRuling(s, "resurrect")).toBe(true);
	expect(s.appealEarned).toBe(100);
	expect(gross(s)).toBe(250100);
	expect(s.wallet).toBe(2000);
	expect(display(s, ["cup", "ghost", "cookie"])).toBe(true);
	expect(reset(s)).toBe(true);
	const restored = JSON.parse(JSON.stringify(s));
	expect(restored.staff).toEqual(s.staff);
	expect(holdings(restored)).toEqual([5, 12]);
	expect(restored.staff.fulfilled).toEqual(["mabel", "brenda", "kevin"]);
	expect(restored.staff.shelf).toEqual(["cup", "ghost", "cookie"]);
	expect(assign(restored, "brenda", "stamp")).toBe(true);
	expect(restored.staff.posts).toEqual({ stamp: "brenda", auto: "kevin" });
	expect(holdings(restored)).toEqual([4, 12]);
});
test("office rejects inaccessible, duplicate or unearned displays and never changes production", () => {
	const s = fresh(0);
	expect(display(s, ["stamp", null, null])).toBe(false);
	s.highest = 1;
	const before = rates(s);
	expect(display(s, ["stamp", null, null])).toBe(true);
	expect(display(s, ["stamp", "stamp", null])).toBe(false);
	expect(display(s, ["cup", null, null])).toBe(false);
	expect(display(s, [])).toBe(false);
	expect(s.staff.shelf).toEqual(["stamp", null, null]);
	expect(display(s, [null, null, null])).toBe(true);
	expect(model(s).trophies).toContain("stamp");
	expect(display(s, [null, "stamp", null])).toBe(true);
	expect(rates(s)).toEqual(before);
});
