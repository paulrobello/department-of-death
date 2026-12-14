import { expect, test } from "bun:test";
import { lifeAction, newLives, repeatLife, recipe } from "../src/lives";
import {
	fresh,
	buy,
	stamp,
	reset,
	model,
	reincarnate,
	issueRuling,
	returnAppeal,
} from "../src/game";
test("free release waits behind the current file, pays once, and preserves the next regular identity", () => {
	const s = fresh(0);
	s.highest = 3;
	reincarnate(s, { type: "release" });
	expect(s.lives.active).toBe(false);
	s.departments = ["Records"];
	s.wallet = 400;
	expect(buy(s, "N1")).toBe(false);
	const first = model(s).current;
	const control = structuredClone(s);
	reincarnate(s, { type: "release" });
	expect(s.lives.discoveries).toHaveLength(1);
	expect(s.wallet).toBe(400);
	expect(model(s).current).toEqual(first);
	expect(buy(s, "N1")).toBe(true);
	stamp(s);
	stamp(control);
	const resumed = JSON.parse(JSON.stringify(s));
	expect(model(resumed).current.name).toBe("Ginny the Goose");
	expect(stamp(resumed).amount).toBe(12);
	expect(model(resumed).archive.at(1).last).toContain("accountant");
	expect(model(resumed).current).toEqual(model(control).current);
	expect(stamp(resumed).amount).toBe(2);
});
test("known recipes only, optional inheritance, no repeat payout chain", () => {
	const l = newLives();
	const owned = ["N1", "N2", "N3"];
	lifeAction(l, { type: "toggle-auto" }, owned);
	expect(l.auto).toBe(false);
	lifeAction(l, { type: "release" }, owned);
	const first = l.pending;
	lifeAction(l, { type: "select-form", value: "cat" }, owned);
	lifeAction(l, { type: "release" }, owned);
	expect(l.pending).toBe(first);
	l.pending = null;
	lifeAction(l, { type: "select-occupation", value: "gardener" }, owned);
	lifeAction(l, { type: "inherit", enabled: true }, owned);
	expect(recipe(l, owned).trait).toBe("ledger-brain");
	expect(recipe(l, owned).last).toContain("Next of kin: self");
	lifeAction(l, { type: "recall", index: 0 }, owned);
	lifeAction(l, { type: "toggle-auto" }, owned);
	repeatLife(l, owned);
	expect(l.pending).not.toBeNull();
	expect(l.discoveries).toHaveLength(1);
	const s = fresh(0);
	s.departments = ["Records"];
	s.lives = l;
	s.owned = owned;
	l.pending = null;
	for (let i = 0; i < 10; i++) stamp(s);
	expect(s.returning?.bonus).toBe(25);
	stamp(s);
	expect(s.returning).toBeNull();
	expect(l.pending).toBeNull();
});
test("referrals and returning souls queue without replacing each other through reset", () => {
	const s = fresh(0);
	s.highest = 3;
	s.departments = ["Records"];
	s.manualEarned = 250000;
	s.owned = ["J1"];
	issueRuling(s, "deny");
	returnAppeal(s);
	reincarnate(s, { type: "release" });
	stamp(s);
	expect(model(s).appeals.amended).toBe(true);
	expect(reset(s)).toBe(true);
	stamp(s);
	expect(model(s).current.form).toBe("goose");
	stamp(s);
	expect(model(s).archive.at(1).cause).toContain("AMENDED");
	expect(model(s).archive.at(2).form).toBe("goose");
	expect(s.lives.discoveries).toHaveLength(1);
});
