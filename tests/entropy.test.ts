import { expect, test } from "bun:test";
import {
	fresh,
	model,
	buy,
	recycle,
	rates,
	settle,
	reset,
	stamp,
} from "../src/game";
test("retiring and restoring a system trades its output without refunds, duplicating ownership or breaking prerequisites", () => {
	const s = fresh(0);
	s.wallet = 5000;
	recycle(s, { type: "inspect" });
	expect(s.entropy.active).toBe(false);
	s.highest = 3;
	recycle(s, { type: "inspect" });
	recycle(s, { type: "toggle", id: "S" });
	expect(s.entropy.draft).toEqual([]);
	expect(buy(s, "S")).toBe(true);
	recycle(s, { type: "toggle", id: "S" });
	const proposal = model(s).reclaimed;
	expect(proposal).toEqual({ manual: 1, auto: 2, fifth: 1 });
	expect(rates(s).manual).toBe(2);
	recycle(s, { type: "apply" });
	recycle(s, { type: "apply" });
	expect(s.wallet).toBe(4990);
	expect(rates(s)).toEqual(proposal);
	expect(buy(s, "M1")).toBe(true);
	expect(buy(s, "G1")).toBe(true);
	expect(settle(s, 2000, false)).toBe(6);
	expect(buy(s, "G3")).toBe(true);
	s.stamps = 4;
	expect(stamp(s).amount).toBe(14);
	recycle(s, { type: "restore" });
	recycle(s, { type: "apply" });
	expect(rates(s).manual).toBe(5);
	s.manualEarned = 250000;
	reset(s);
	expect(s.entropy.retired).toEqual([]);
	expect(s.entropy.active).toBe(true);
});
