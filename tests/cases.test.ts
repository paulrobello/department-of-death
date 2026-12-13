import { test, expect } from "bun:test";
import { causeCount, certificate, intakeFile, nameCount } from "../src/cases";
import { firstNames, surnames } from "../src/names";
import { fresh, stamp, model, reset } from "../src/game";

test("full name cycle is unique and every cause fits the certificate", () => {
	for (const list of [firstNames, surnames]) {
		expect(new Set(list).size).toBe(list.length);
		expect(list.every((n) => n.length <= 8)).toBe(true);
	}
	expect(nameCount).toBeGreaterThanOrEqual(200000);
	expect(causeCount).toBeGreaterThan(2300);
	const causes = new Set<string>();
	for (let n = 1; n <= causeCount; n++) {
		const file = certificate(n, 12345);
		expect(file.last.length).toBeGreaterThan(0);
		expect(file.cause.length).toBeLessThanOrEqual(21);
		causes.add(file.cause);
	}
	expect(causes.size).toBe(causeCount);
	for (const required of [
		"Waffle House",
		"Because Reasons",
		"Darwin",
		"Cheese",
		"Vegetables",
		"Wife",
		"Husband",
		"Lawn Mower",
		"Wood Chipper",
		"Wood Pecker",
		"Zamboni",
	])
		expect(causes.has(required)).toBe(true);
	expect(causes.has("Squirrel attack")).toBe(true);
	expect(causes.has("Toilet plunger mishap")).toBe(true);
	const names = new Set<string>();
	for (let n = 1; n <= nameCount; n++) names.add(certificate(n, 12345).name);
	expect(names.size).toBe(nameCount);
});
test("reopening and restructuring preserve filed portraits and cases", () => {
	const s = fresh(1);
	for (let i = 0; i < 101; i++) stamp(s);
	const last = model(s).current;
	stamp(s);
	const restored = JSON.parse(JSON.stringify(s));
	expect(model(restored).archive.at(101)).toEqual(last);
	restored.manualEarned = 250000;
	reset(restored);
	expect(model(restored).archive.at(101)).toEqual(last);
	expect(model(restored).current).toEqual(model(s).current);
});

test("guest filings insert six distinct visitors without replacing existing cases", () => {
	const state = fresh(0);
	state.caseSeed = 413;
	const guests = [];
	let human = state.seen;
	for (let i = 0; i < 216; i++) {
		const file = model(state).current;
		if (file.animal) guests.push(file);
		else expect(file).toEqual(certificate(human++, 413));
		stamp(state);
		expect(model(state).archive.at(state.seen - 1)).toEqual(file);
	}
	expect(guests[0].name).toBe("Jimothy the Raccoon");
	expect(guests.length).toBe(6);
	expect(new Set(guests.map((c) => c.animal)).size).toBe(6);
	const saved = model(JSON.parse(JSON.stringify(state)));
	expect(
		Array.from({ length: 216 }, (_, i) => saved.archive.at(i)).filter(
			(f) => f.animal,
		),
	).toEqual(guests);
});

test("guest timing varies by save and the animal cycle is reproducible", () => {
	const firstGuest = (seed: number) =>
		Array.from({ length: 36 }, (_, i) => intakeFile(i, seed)).findIndex(
			(c) => c.animal,
		);
	const positions = new Set(
		Array.from({ length: 40 }, (_, n) => firstGuest(n)),
	);
	expect(positions.size).toBeGreaterThan(10);
	expect(Math.min(...positions)).toBeGreaterThanOrEqual(7);
	expect(Math.max(...positions)).toBeLessThanOrEqual(28);
});
