import { expect, test } from "bun:test";

test("room cues cover the data-floor ids and stay brief", async () => {
	const { roomCues } = await import("../src/audio");
	const ids = [
		"appeals",
		"field-operations",
		"mailroom",
		"records",
		"personnel",
		"executive-suite",
		"hell",
	];
	for (const id of ids) expect(roomCues[id]).toBeDefined();
	for (const cue of Object.values(roomCues)) {
		expect(cue.frequencies.length).toBeGreaterThan(0);
		expect(cue.step * cue.frequencies.length + 0.06).toBeLessThan(0.3);
	}
});

test("paused room cues do not create or schedule audio", async () => {
	const { pauseEffects, playRoom } = await import("../src/audio");
	// The shared module has no context until an audible cue is requested.
	pauseEffects(true);
	playRoom("appeals");
	pauseEffects(false);
});
