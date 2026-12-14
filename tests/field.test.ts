import { fresh, settle, operate, assign, reset, gross, buy } from "../src/game";
import { expect, test } from "bun:test";
import { advanceField, busy, fieldAction, newField, ready } from "../src/field";

test("training team can dispatch and claim exactly once", () => {
	const f = newField();
	fieldAction(f, { type: "location", id: "cemetery" }, [], []);
	fieldAction(f, { type: "team", id: "training" }, [], []);
	fieldAction(f, { type: "equipment", id: "lantern" }, [], []);
	fieldAction(f, { type: "dispatch" }, [], []);
	expect(f.active).toBe(true);
	advanceField(f, 30_000);
	expect(ready(f)).toBe(1);
	const id = f.jobs[0].id;
	const reward = fieldAction(f, { type: "claim", id }, [], []);
	expect(reward).toBe(120);
	expect(fieldAction(f, { type: "claim", id }, [], [])).toBe(0);
});

test("a hired team remains busy during travel", () => {
	const f = newField();
	for (const action of [
		{ type: "location", id: "hotel" },
		{ type: "team", id: "mabel" },
		{ type: "equipment", id: "kit" },
		{ type: "dispatch" },
	] as const)
		fieldAction(f, action, [], ["mabel"]);
	expect(f.jobs).toHaveLength(1);
	expect(busy(f, "mabel")).toBe(true);
	expect(fieldAction(f, { type: "team", id: "mabel" }, [], [])).toBe(0);
});
test("dispatch snapshots a reward, respects the focus clock and frees its team only once", () => {
	const s = fresh(0);
	operate(s, { type: "dispatch" });
	expect(s.field.jobs).toHaveLength(0);
	s.highest = 3;
	s.manualEarned = 250000;
	s.wallet = 3000;
	s.departments = ["Personnel"];
	expect(buy(s, "X1")).toBe(false);
	assign(s, "mabel", "stamp");
	operate(s, { type: "team", id: "mabel" });
	expect(s.field.team).toBe("training");
	assign(s, "mabel", null);
	operate(s, { type: "team", id: "mabel" });
	operate(s, { type: "dispatch" });
	const job = s.field.jobs[0];
	expect(job.reward).toBe(135);
	expect(assign(s, "mabel", "auto")).toBe(false);
	expect(buy(s, "X1")).toBe(true);
	settle(s, 10000, false);
	settle(s, 1000000, true);
	expect(job.remaining).toBe(20000);
	expect(reset(s)).toBe(true);
	const restored = JSON.parse(JSON.stringify(s));
	settle(restored, 1020000, false);
	expect(ready(restored.field)).toBe(1);
	for (let i = 0; i < 2; i++) operate(restored, { type: "claim", id: job.id });
	expect(gross(restored)).toBe(135);
	expect(restored.wallet).toBe(135);
	expect(restored.field.compass).toBe(true);
	expect(assign(restored, "mabel", "auto")).toBe(true);
});
test("parallel assignments respect both slots, and interviews have no automatic answer", () => {
	const s = fresh(0);
	s.highest = 3;
	s.departments = ["Personnel"];
	s.owned = ["X3"];
	operate(s, { type: "location", id: "station" });
	operate(s, { type: "dispatch", interactive: true });
	const job = s.field.jobs[0];
	operate(s, { type: "team", id: "mabel" });
	operate(s, { type: "dispatch" });
	operate(s, { type: "dispatch" });
	expect(s.field.jobs).toHaveLength(2);
	settle(s, 100000, false);
	expect(job.stage).toBe("interview");
	operate(s, { type: "choice", id: job.id, route: 1 });
	expect(job.stage).toBe("evidence");
	operate(s, { type: "report", id: job.id });
	operate(s, { type: "claim", id: job.id });
	expect(s.staff.hired).toContain("scout");
	expect(s.field.leads).toContain("station");
	expect(s.fieldEarned).toBe(240);
	expect(s.field.routes.station).toBe(1);
});
