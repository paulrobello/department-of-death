import { expect, test } from "bun:test";
import { newPress, publish, currentStory, forecast } from "../src/press";
import { fresh, issueStatement, buy, reset, gross } from "../src/game";
test("issue only complete statements, no duplicate rewards after restoring a draft or a published edition", () => {
	const s = fresh(0);
	issueStatement(s, { type: "piece", id: "teacup-fact" });
	expect(s.press.selected).toEqual([]);
	s.highest = 2;
	issueStatement(s, { type: "piece", id: "teacup-fact" });
	issueStatement(s, { type: "publish", edition: 1 });
	expect(s.press.active).toBe(false);
	issueStatement(s, { type: "piece", id: "teacup-callback" });
	expect(forecast(s.press, []).award).toBe(70);
	expect(buy(s, "V1")).toBe(false);
	issueStatement(s, { type: "publish", edition: 1 });
	issueStatement(s, { type: "publish", edition: 1 });
	expect(s.pressEarned).toBe(70);
	expect(gross(s)).toBe(70);
	s.manualEarned = 250000;
	expect(reset(s)).toBe(true);
	expect(s.lastShift?.press).toBe(70);
	const restored = structuredClone(s);
	issueStatement(restored, { type: "publish", edition: 1 });
	expect(restored.wallet).toBe(0);
	issueStatement(restored, { type: "next", edition: 1 });
	expect(restored.press.callback).toContain("cabinet");
});
test("cycling scandals retain bounded reputation and upgraded previews", () => {
	const p = newPress();
	const owned = ["V1", "V2", "V3"];
	const ids = new Set<string>();
	for (let edition = 1; edition < 16; edition++) {
		const story = currentStory(p);
		ids.add(story.id);
		for (const piece of [story.pieces[0], story.pieces[1]])
			publish(p, { type: "piece", id: piece.id }, owned);
		expect(publish(p, { type: "publish", edition: edition - 1 }, owned)).toBe(
			0,
		);
		expect(publish(p, { type: "publish", edition }, owned)).toBe(145);
		expect(p.reputation).toBe(0);
		publish(p, { type: "next", edition }, owned);
	}
	expect(ids.size).toBe(5);
});
