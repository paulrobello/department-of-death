import { test, expect } from "bun:test";
import { causeCount, certificate, nameCount } from "../src/cases";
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
	expect(causes.has("Squirrel attack")).toBe(true);
	expect(causes.has("Toilet plunger mishap")).toBe(true);
	const names = new Set<string>();
	for (let n = 1; n <= nameCount; n++) names.add(certificate(n, 12345).name);
	expect(names.size).toBe(nameCount);
});
test("reopening, restructuring and loading an old save preserve files", () => {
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
	delete s.caseSeed;
	s.seen = 24;
	expect(model(s).archive.at(23).name).toBe("Gary");
	expect(model(s).archive.at(1).name).toBe("Edna Pritchard");
});
