// Sparse mechanical sounds leave room for the existing big-band score.
export const ambienceRate = 16000;
export const rooms = [
	"accounting",
	"legal",
	"it",
	"press",
	"heaven",
	"temporal",
	"parallel",
	"entropy",
] as const;
export type AmbienceRoom = (typeof rooms)[number];
export function ambience(room: AmbienceRoom): Float32Array<ArrayBuffer> {
	const data = new Float32Array(ambienceRate * 12);
	let seed = 1234;
	function note(
		start: number,
		hz: number,
		length: number,
		level: number,
		noise = 0,
		slide = 0,
	) {
		let low = 0;
		const offset = Math.round(start * ambienceRate);
		for (let i = 0; i < length * ambienceRate; i++) {
			const t = i / ambienceRate,
				progress = t / length;
			seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
			low = 0.8 * low + 0.2 * (seed / 2147483648 - 1);
			const envelope = Math.min(1, t / 0.004) * (1 - progress) ** 3;
			const phase = Math.PI * 2 * t * (hz + slide * progress * 0.5);
			data[offset + i] +=
				level * envelope * ((1 - noise) * Math.sin(phase) + noise * low);
		}
	}
	function click(t: number, hz: number) {
		note(t, hz, 0.066, 0.043, 0.62, -hz * 0.32);
	}
	switch (room) {
		case "accounting":
			for (const start of [0.7, 4.5, 8.25]) {
				for (let i = 0; i < 5; i++)
					click(start + i * 0.135, i === 4 ? 430 : 770);
				note(start + 0.8, 180, 0.45, 0.024, 0.95, 180);
			}
			note(9.32, 1396, 0.72, 0.013);
			break;
		case "legal":
			for (const start of [1.1, 6.8, 10.5]) {
				note(start, 90, 0.34, 0.023, 0.35, -24);
				click(start + 0.042, 390);
				note(start + 0.6, 480, 0.48, 0.018, 0.98, -130);
			}
			break;
		case "it":
			for (const start of [0.8, 5.1, 9.3]) {
				click(start, 1280);
				click(start + 0.11, 645);
				note(start + 0.19, 580, 0.26, 0.011, 0.2);
				note(start + 0.25, 870, 0.29, 0.009, 0.1);
			}
			break;
		case "press":
			for (const start of [0.6, 3.7, 8.2, 10.6]) {
				note(start, 390, 0.25, 0.048, 0.91, -200);
				click(start + 0.08, 1840);
				click(start + 0.17, 845);
			}
			break;
		case "heaven":
			for (const [t, hz] of [
				[0.5, 660],
				[0.82, 990],
				[3.8, 880],
				[6.65, 1320],
				[9, 990],
			]) {
				note(t, hz, 2.4, 0.007);
				note(t + 0.015, hz * 2.02, 1.1, 0.002);
			}
			break;
		case "temporal":
			for (let i = 0; i < 12; i++) {
				click(i + 0.14, i % 2 ? 1150 : 830);
				note(i + 0.18, 180, 0.085, 0.012, 0.4);
			}
			break;
		case "parallel":
			for (const start of [0.7, 4.8, 8.5]) {
				for (const gap of [0, 0.17, 0.24, 0.47, 0.9]) {
					click(start + gap, 660);
					click(start + gap + 0.055, 910);
				}
			}
			break;
		case "entropy":
			for (const start of [0.6, 3.5, 7.25, 10.1]) {
				note(start, 150, 1.5, 0.021, 0.85, -90);
				for (let i = 0; i < 5; i++) click(start + 0.1 * i, 1350 / (i + 1));
			}
			break;
	}
	return data;
}
