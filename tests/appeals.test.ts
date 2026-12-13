import { expect, test } from "bun:test";
import {
	setAsideAppeal,
	reuseRuling,
	questionAppeal,
	reset,
	fresh,
	issueRuling,
	model,
	buy,
	returnAppeal,
	rates,
	stamp,
} from "../src/game";

test("Appeals opens at Junior Reaper and keeps three authored petitions", () => {
	const s = fresh(0);
	s.highest = 1;
	const first = model(s);
	expect(first.appeals.unlocked).toBe(true);
	expect(first.appeals.active.name).toBe("Bernard Whitmore");
	expect(issueRuling(s, "deny")).toBe(true);
	expect(model(s).appeals.history[0]).toMatchObject({
		caseId: "bernard-whitmore",
		outcome: "deny",
		award: 75,
	});
	expect(model(s).appeals.active.name).toBe("Harold Jenkins");
});

test("shared Appeals skills and Return to Sender award are one-shot", () => {
	const s = fresh(0);
	s.highest = 1;
	s.wallet = 1000;
	s.owned = ["M1", "M2"];
	model(s);
	expect(buy(s, "C1")).toBe(false);
	expect(issueRuling(s, "resurrect")).toBe(true);
	expect(buy(s, "C1")).toBe(true);
	expect(buy(s, "J1")).toBe(true);
	const before = s.wallet;
	const bonus = rates(s).manual;
	expect(returnAppeal(s)).toBe(true);
	expect(s.wallet).toBe(before);
	stamp(s);
	expect(model(s).appeals.pending).toBe(true);
	stamp(s);
	expect(s.wallet).toBe(before + 3 * bonus);
	expect(returnAppeal(s)).toBe(false);
	const restored = JSON.parse(JSON.stringify(s));
	expect(returnAppeal(restored)).toBe(false);
});

test("set aside, callback, witnesses and precedents follow the actual docket", () => {
	const s = fresh(0);
	s.wallet = 2000;
	expect(issueRuling(s, "deny")).toBe(false);
	s.highest = 1;
	expect(model(s).skills.find((n) => n.id === "J1")?.path).toEqual([
		"S",
		"M1",
		"M2",
		"C1",
		"J1",
	]);
	expect(setAsideAppeal(s)).toBe(true);
	expect(model(s).appeals.active.name).toBe("Harold Jenkins");
	expect(s.appeals.history).toHaveLength(0);
	expect(buy(s, "C1")).toBe(false);
	expect(issueRuling(s, "uphold")).toBe(true);
	expect(model(s).appeals.active.name).toBe("Bernard Whitmore");
	expect(buy(s, "C1")).toBe(true);
	expect(buy(s, "C2")).toBe(true);
	expect(questionAppeal(s)).toBe(true);
	expect(model(s).appeals.answer).toContain("waiter");
	expect(issueRuling(s, "deny")).toBe(true);
	expect(model(s).appeals.callback).toBeUndefined();
	expect(issueRuling(s, "honor")).toBe(true);
	expect(model(s).appeals.callback).toContain("Mrs. Whitmore");
	for (let i = 0; i < 4; i++) expect(issueRuling(s, "approve")).toBe(true);
	expect(model(s).appeals.precedent).toContain("Approve");
	expect(reuseRuling(s)).toBe(true);
	expect(s.appeals.history.at(-1)?.caseId).toBe("docket-4");
	expect(s.appealEarned).toBe(80 + 75 + 70 + 125);
	expect(s.manualEarned).toBe(0);
});
test("amendments preserve Intake sequence and pending work across reset", () => {
	const s = fresh(0);
	s.highest = 3;
	s.wallet = s.manualEarned = 250000;
	s.owned = ["S", "M1", "M2"];
	issueRuling(s, "deny");
	buy(s, "C1");
	buy(s, "J1");
	const first = model(s).current;
	expect(returnAppeal(s, "bernard-whitmore")).toBe(true);
	expect(model(s).current).toEqual(first);
	stamp(s);
	const saved = JSON.parse(JSON.stringify(s));
	expect(reset(saved)).toBe(true);
	expect(model(saved).appeals.returnToSender).toBe(false);
	expect(model(saved).current.name).toBe("Bernard Whitmore");
	expect(stamp(saved).amount).toBe(2);
	expect(model(saved).archive.length).toBe(2);
	expect(model(saved).archive.at(1).last).toContain("bernard-whitmore");
	const control = fresh(0);
	control.caseSeed = saved.caseSeed;
	stamp(control);
	expect(model(saved).current).toEqual(model(control).current);
	expect(stamp(saved).amount).toBe(1);
});
