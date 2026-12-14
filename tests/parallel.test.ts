import { expect, test } from "bun:test";
import {
	fresh,
	assign,
	planOffice,
	model,
	operate,
	buy,
	rates,
	reset,
} from "../src/game";
test("one draft, confirmation and one live roster. A clerk cannot also work in the field", () => {
	const s = fresh(0);
	s.highest = 3;
	planOffice(s, { type: "open" });
	expect(s.parallel.active).toBe(false);
	s.departments = ["Personnel"];
	s.wallet = 2000;
	planOffice(s, { type: "open" });
	planOffice(s, { type: "assign", clerk: "kevin", post: "auto" });
	expect(s.parallel.draft).toEqual({});
	planOffice(s, { type: "assign", clerk: "mabel", post: "auto" });
	expect(model(s).alternate.auto).toBe(2);
	expect(s.staff.posts).toEqual({});
	planOffice(s, { type: "apply", confirmed: false });
	expect(s.staff.posts).toEqual({});
	operate(s, { type: "team", id: "mabel" });
	operate(s, { type: "dispatch" });
	planOffice(s, { type: "apply", confirmed: true });
	expect(s.staff.posts).toEqual({});
	planOffice(s, { type: "clear", post: "auto" });
	expect(s.parallel.draft).toEqual({});
	planOffice(s, { type: "assign", clerk: "mabel", post: "auto" });
	expect(s.parallel.draft).toEqual({});
});
test("snapshots copy, optimizer respects hires and swaps preserve the original plan", () => {
	const s = fresh(0);
	s.highest = 3;
	s.departments = ["Personnel"];
	s.wallet = 5000;
	assign(s, "mabel", "auto");
	s.staff.hired.push("kevin", "brenda");
	planOffice(s, { type: "open" });
	planOffice(s, { type: "save" });
	expect(s.parallel.saved).toBeNull();
	expect(buy(s, "O1")).toBe(true);
	expect(buy(s, "O2")).toBe(true);
	planOffice(s, { type: "save" });
	planOffice(s, { type: "optimize", target: "auto" });
	expect(s.parallel.draft?.auto).toBe("kevin");
	const predicted = model(s).alternate;
	planOffice(s, { type: "apply", confirmed: true });
	expect(rates(s).auto).toBe(predicted.auto);
	expect(s.staff.fulfilled).toContain("kevin");
	expect(s.parallel.draft).toEqual({ auto: "mabel" });
	s.manualEarned = 250000;
	reset(s);
	expect(s.parallel.saved).toEqual({ auto: "mabel" });
	expect(s.staff.posts.auto).toBe("kevin");
});
