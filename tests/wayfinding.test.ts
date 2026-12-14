import { describe, expect, test } from "bun:test";
import { fresh, model } from "../src/game";
import { chartJumps, pendingWork, skillRoom } from "../src/wayfinding";

describe("wayfinding", () => {
	test("maps every skill branch, including the Personnel joint", () => {
		expect(skillRoom("R1")).toEqual({ id: "records", name: "Records" });
		expect(skillRoom("P4")).toEqual({ id: "personnel", name: "Personnel" });
		expect(skillRoom("M2")).toEqual({ id: "intake", name: "Intake" });
	});

	test("jumps only to rooms represented by the current model", () => {
		const m = model(fresh(0));
		const html = chartJumps(m, "S");
		expect(html).toContain('id="jump-skill"');
		expect(html).toContain('value="S"');
		expect(html).not.toContain("Records");
	});

	test("reports ready and waiting work once per room", () => {
		const m = model(fresh(0));
		m.appeals.amended = true;
		m.field.jobs = [
			{
				id: "1",
				location: "cemetery",
				team: "training",
				equipment: "compass",
				remaining: 0,
				reward: 120,
				stage: "ready",
			},
		];
		const html = pendingWork(m);
		expect(html.match(/data-floor="intake"/g)).toHaveLength(1);
		expect(html).toContain('data-floor="field-operations"');
		expect(html).not.toContain('data-floor="chart"');
	});
});

test("every prerequisite resolves once, with no cycles or duplicate nodes", () => {
	const s = fresh(0);
	s.highest = 3;
	s.departments = ["Records", "Personnel"];
	const nodes = model(s).skills;
	const map = new Map(nodes.map((n) => [n.id, n]));
	expect(map.size).toBe(nodes.length);
	for (const n of nodes) {
		expect(new Set(n.path).size).toBe(n.path.length);
		expect(n.path.at(-1)).toBe(n.id);
		for (const id of n.requires) {
			expect(map.has(id)).toBe(true);
			expect(n.path).toContain(id);
			expect(map.get(id)?.path.includes(n.id)).toBe(false);
		}
	}
});
