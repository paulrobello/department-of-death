import {
	fresh,
	assign,
	buy,
	gross,
	model,
	applyMail,
	operate,
	settle,
	unlock,
	reset,
} from "../src/game";
import { expect, test } from "bun:test";
import { editMail, inspect, quoteParts, newMailroom } from "../src/mailroom";

test("starter mailroom validates a gold route when the gap is filled", () => {
	const mail = newMailroom();
	editMail(mail, 8, "belt");
	const result = inspect(mail.draft, []);
	expect(result.valid).toBe(true);
	expect(result.rate).toBe(10);
	expect(result.paths).toContainEqual([6, 7, 8, 9, 10, 11]);
	expect(mail.live).toBeNull();
});

test("one east splitter serves gold straight and teal clockwise", () => {
	const mail = newMailroom();
	editMail(mail, 8, "belt");
	editMail(mail, 9, "splitter");
	editMail(mail, 15, "belt");
	editMail(mail, 15, "rotate");
	editMail(mail, 21, "belt");
	editMail(mail, 22, "belt");
	const result = inspect(mail.draft, []);
	expect(result.valid).toBe(true);
	expect(result.rate).toBe(20);
	expect(result.paths).toContainEqual([6, 7, 8, 9, 10, 11]);
	expect(result.paths).toContainEqual([6, 7, 8, 9, 15, 21, 22, 23]);
});

test("loops and empty squares fail with a useful fault", () => {
	const mail = newMailroom();
	editMail(mail, 8, "belt");
	editMail(mail, 9, "belt");
	editMail(mail, 10, "rotate");
	const result = inspect(mail.draft, []);
	expect(result.valid).toBe(false);
	expect(result.rate).toBe(0);
	expect(result.fault).not.toBeNull();
	expect(result.message).toContain("empty");
});

test("edits protect endpoints, undo atomically, and keep the last live route", () => {
	const mail = newMailroom();
	expect(editMail(mail, 6, "erase")).toBe(false);
	expect(editMail(mail, 8, "belt")).toBe(true);
	const live = mail.live;
	expect(editMail(mail, 8, "erase")).toBe(true);
	expect(mail.live).toEqual(live);
	expect(editMail(mail, 8, "undo")).toBe(true);
	expect(mail.draft[8]).toEqual({ tool: "belt", dir: 0 });
});

test("a tested route earns only after applying, even after editing, reload and reset", () => {
	const s = fresh(0);
	const mail = s.mail;
	editMail(mail, 8, "belt");
	expect(applyMail(s)).toBe(false);
	s.highest = 2;
	expect(settle(s, 1000, false)).toBe(0);
	expect(applyMail(s)).toBe(true);
	expect(settle(s, 4000, false)).toBe(30);
	editMail(mail, 8, "erase");
	expect(applyMail(s)).toBe(false);
	expect(settle(s, 5000, false)).toBe(10);
	const restored = JSON.parse(JSON.stringify(s));
	expect(settle(restored, 6000, true)).toBe(0);
	expect(settle(restored, 6500, false)).toBe(5);
	expect(restored.wallet).toBe(45);
	expect(restored.mailEarned).toBe(45);
	expect(gross(restored)).toBe(45);
	restored.manualEarned = 250000;
	expect(reset(restored)).toBe(true);
	expect(restored.mailEarned).toBe(0);
	expect(model(restored).mailRate).toBe(10);
	expect(restored.mail.draft[8]).toBeNull();
});
test("one station bonus per bin, staff cross-training and a rotating bypass", () => {
	const s = fresh(0);
	s.highest = 3;
	s.wallet = 10000;
	s.packages = 1;
	const m = s.mail;
	expect(buy(s, "L1")).toBe(false);
	editMail(m, 7, "tube");
	expect(inspect(m.draft, []).rate).toBe(10);
	editMail(m, 7, "station");
	editMail(m, 8, "station");
	expect(inspect(m.draft, []).rate).toBe(15);
	editMail(m, 9, "splitter");
	editMail(m, 15, "belt");
	editMail(m, 15, "rotate");
	editMail(m, 21, "belt");
	editMail(m, 22, "belt");
	expect(applyMail(s)).toBe(true);
	expect(model(s).mailRate).toBe(30);
	expect(buy(s, "L1")).toBe(true);
	expect(buy(s, "L2")).toBe(true);
	expect(model(s).mailRate).toBe(60);
	expect(buy(s, "L3")).toBe(false);
	unlock(s, "Personnel");
	assign(s, "mabel", "stamp");
	expect(buy(s, "P2")).toBe(true);
	expect(buy(s, "L3")).toBe(true);
	expect(model(s).mailRate).toBe(60);
	assign(s, "mabel", null);
	expect(model(s).mailRate).toBe(70);
	expect(settle(s, 1000, false)).toBe(70);
	const trip = structuredClone(s);
	trip.highest = 2;
	operate(trip, { type: "team", id: "mabel" });
	operate(trip, { type: "dispatch" });
	expect(model(trip).mailRate).toBe(60);
	settle(trip, 31000, false);
	expect(model(trip).mailRate).toBe(60);
	operate(trip, { type: "claim", id: trip.field.jobs[0].id });
	expect(model(trip).mailRate).toBe(70);
	editMail(m, 8, "rotate");
	editMail(m, 8, "rotate");
	expect(inspect(m.draft, []).message).toContain("loops");
	expect(applyMail(s)).toBe(false);
	expect(settle(s, 2000, false)).toBe(70);
});

test("only an affordable, valid Apply buys parts, and removed stock survives restructuring", () => {
	const s = fresh(0);
	s.highest = 2;
	const m = s.mail;
	editMail(m, 8, "belt");
	expect(quoteParts(m).cost).toBe(0);
	expect(applyMail(s)).toBe(true);
	const original = structuredClone(m.live);
	s.wallet = 249.99;
	editMail(m, 7, "tube");
	editMail(m, 9, "station");
	expect(quoteParts(m).cost).toBe(250);
	expect(applyMail(s)).toBe(false);
	expect(m.live).toEqual(original);
	expect(s.wallet).toBe(249.99);
	s.wallet = 251;
	editMail(m, 9, "rotate");
	expect(applyMail(s)).toBe(false);
	expect(s.wallet).toBe(251);
	editMail(m, 0, "undo");
	expect(applyMail(s)).toBe(true);
	expect(s.wallet).toBe(1);
	expect(gross(s)).toBe(0);
	expect(quoteParts(m).cost).toBe(0);
	editMail(m, 7, "belt");
	editMail(m, 9, "belt");
	expect(applyMail(s)).toBe(true);
	expect(s.wallet).toBe(1);
	s.manualEarned = 250000;
	reset(s);
	const restored = JSON.parse(JSON.stringify(s));
	editMail(restored.mail, 7, "tube");
	editMail(restored.mail, 9, "station");
	expect(quoteParts(restored.mail).cost).toBe(0);
	expect(applyMail(restored)).toBe(true);
	expect(restored.wallet).toBe(0);
});
test("legacy saves keep live components, not unpurchased draft parts", () => {
	const s = fresh(0);
	s.highest = 2;
	editMail(s.mail, 8, "station");
	s.mail.live = structuredClone(s.mail.draft);
	expect(quoteParts(s.mail).cost).toBe(0);
	editMail(s.mail, 9, "station");
	expect(quoteParts(s.mail).cost).toBe(150);
	expect(applyMail(s)).toBe(false);
	editMail(s.mail, 8, "belt");
	expect(applyMail(s)).toBe(true);
	expect(s.mail.stock).toEqual({ belt: 4, station: 1, tube: 0, splitter: 0 });
});
