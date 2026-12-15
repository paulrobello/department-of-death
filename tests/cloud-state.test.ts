import { expect, test } from "bun:test";
import { validState } from "../src/cloud";
import { fresh, stamp, settle } from "../src/game";
test("cloud saves accept played states and reject invalid fields before applying", () => {
	const state = fresh(0);
	stamp(state, true);
	settle(state, 2000, false);
	expect(validState(JSON.parse(JSON.stringify(state)))).toBe(true);
	for (const invalid of [
		{ wallet: -1 },
		{ staff: {} },
		{ uniform: { logo: "<script>", visor: "green" } },
		{ posters: { hung: "missing", owned: ["missing"] } },
		{ seen: Infinity },
		{ hell: { groups: "none" } },
	])
		expect(validState({ ...state, ...invalid })).toBe(false);
});

test("cloud saves reject duplicate departments, unknown skills and inconsistent collections", () => {
	const state = fresh(0);
	const plain = JSON.parse(JSON.stringify(state));
	const invalid: Record<string, unknown>[] = [
		{ departments: ["Records", "Records"] },
		{ departments: ["Accounts"] },
		{ owned: ["S", "S"] },
		{ owned: ["NOPE"] },
		{ owned: ["S"], extraLevels: { S: 99 } },
		{ owned: [], extraLevels: { S: 1 } },
		{ owned: ["S"], extraLevels: { S: 1.5 } },
		{ owned: ["S"], extraLevels: [] },
		{ posters: { hung: "team", owned: ["team", "team"] } },
		{ staff: { ...plain.staff, hired: ["mabel", "mabel"] } },
		{ staff: { ...plain.staff, posts: { stamp: "kevin" } } },
		{ staff: { ...plain.staff, shelf: ["nope", null, null] } },
		{ executive: { ...plain.executive, signed: ["press", "press"] } },
		{ executive: { ...plain.executive, ending: "nothing" } },
		{ entropy: { ...plain.entropy, draft: ["Z9"] } },
		{ decor: { ...plain.decor, window: "missing" } },
		{ lives: { ...plain.lives, form: "dragon" } },
		{ manualEarned: -5 },
		{ funding: { stamp: -1, auto: 0 } },
		{ caseSeed: 2 ** 40 },
		{ lives: { ...plain.lives, pending: "bad" } },
		{ mail: { ...plain.mail, live: {} } },
		{
			mystery: { desk: true, witness: true, directive: true, reading: "nope" },
		},
		{ returns: { files: ["x"], visits: [] } },
		{ returns: { files: [], visits: [[1]] } },
	];
	for (const bad of invalid)
		expect({ bad, ok: validState({ ...plain, ...bad }) }).toEqual({
			bad,
			ok: false,
		});
});
test("cloud saves keep fractional balances and advanced legitimate progress valid", () => {
	const state = fresh(0);
	Object.assign(state, {
		owned: ["S", "M1", "A1", "B3"],
		extraLevels: { S: 2, B3: 1 },
		departments: ["Records", "Personnel"],
		wallet: 12.375,
		manualEarned: 40.5,
		highest: 3,
	});
	state.staff.hired.push("kevin");
	state.staff.posts = { stamp: "mabel" };
	state.posters.owned.push("deadline");
	state.executive.signed.push("press");
	state.hell.windows = [0, 1];
	state.mystery = {
		desk: true,
		witness: true,
		directive: true,
		reading: "directive",
	};
	expect(validState(JSON.parse(JSON.stringify(state)))).toBe(true);
});
