import { expect, test } from "bun:test";
import {
	newHeaven,
	welcome,
	values,
	optimum,
	score,
	capacity,
} from "../src/heaven";
import { fresh, admit, gross, reset } from "../src/game";
test("capacity, free reassignments, incomplete plans and repeat settlements", () => {
	const s = fresh(0);
	const assign = (resident: number, amenity: number) =>
		admit(s, { type: "assign", resident, amenity });
	assign(0, 1);
	expect(s.heaven.seats[0]).toBeNull();
	s.departments = ["Records"];
	assign(0, 1);
	assign(1, 1);
	expect(s.heaven.seats[1]).toBeNull();
	admit(s, { type: "welcome", group: 1 });
	expect(s.heaven.active).toBe(false);
	assign(0, 1);
	expect(s.heaven.seats[0]).toBeNull();
	for (const [i, id] of [0, 0, 1, 2].entries()) assign(i, id);
	const expected = score(s.heaven.seats, values(1, []));
	for (let i = 0; i < 2; i++) admit(s, { type: "welcome", group: 1 });
	expect(gross(s)).toBe(expected);
	s.manualEarned = 250000;
	expect(reset(s)).toBe(true);
	expect(s.lastShift?.heaven).toBe(expected);
	admit(s, { type: "next", group: 1 });
	expect(s.heaven.group).toBe(2);
	expect(s.heavenEarned).toBe(0);
});
test("automatic suggestions are feasible, unpaid until welcome, and use current training", () => {
	const h = newHeaven(),
		owned = ["W1", "W2", "W3"];
	for (let group = 1; group <= 25; group++) {
		welcome(h, { type: "suggest" }, owned);
		const v = values(group, owned);
		for (const i of [0, 1, 2])
			expect(h.seats.filter((id) => id === i)).toHaveLength(capacity(group, i));
		expect(h.paid).toBe(0);
		expect(welcome(h, { type: "welcome", group: group - 1 }, owned)).toBe(0);
		expect(welcome(h, { type: "welcome", group }, owned)).toBe(
			score(optimum(group, v), v),
		);
		expect(h.paid).toBeGreaterThan(0);
		welcome(h, { type: "next", group }, owned);
	}
});
