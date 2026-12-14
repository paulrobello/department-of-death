import { expect, test } from "bun:test";
import { ambience, ambienceRate, rooms } from "../src/ambience";
test("all shared soundtrack rooms have distinct, bounded quiet loops with silent seams", () => {
	const hashes = new Set<number>();
	for (const room of rooms) {
		const samples = ambience(room);
		expect(samples.length).toBe(ambienceRate * 12);
		let peak = 0,
			mean = 0,
			power = 0;
		for (const sample of samples) {
			peak = Math.max(peak, Math.abs(sample));
			mean += sample;
			power += sample * sample;
		}
		expect(peak).toBeGreaterThan(0.003);
		expect(peak).toBeLessThan(0.09);
		expect(Math.abs(mean / samples.length)).toBeLessThan(0.0001);
		expect(Math.sqrt(power / samples.length)).toBeLessThan(0.006);
		expect(samples[0]).toBe(0);
		expect(samples.at(-1)).toBe(0);
		hashes.add(Bun.hash.crc32(samples));
	}
	expect(hashes.size).toBe(rooms.length);
});
