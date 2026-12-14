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
