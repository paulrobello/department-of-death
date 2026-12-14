import { ambience, ambienceRate, rooms } from "./ambience";
export type AudioCue = "stamp" | "critical" | "ui" | "buy";

export type RoomCueDefinition = {
	frequencies: readonly number[];
	step: number;
};

/** Short, dry office tones for the floor buttons. Values are intentionally tiny. */
export const roomCues: Readonly<Record<string, RoomCueDefinition>> = {
	intake: { frequencies: [392, 494], step: 0.045 },
	records: { frequencies: [330, 415], step: 0.05 },
	personnel: { frequencies: [262, 330], step: 0.055 },
	appeals: { frequencies: [294, 370, 440], step: 0.04 },
	reincarnation: { frequencies: [440, 554], step: 0.05 },
	"divine-audit": { frequencies: [247, 311], step: 0.06 },
	"executive-suite": { frequencies: [349, 440], step: 0.06 },
	accounting: { frequencies: [196, 247], step: 0.055 },
	legal: { frequencies: [220, 277], step: 0.06 },
	it: { frequencies: [523, 659], step: 0.04 },
	press: { frequencies: [392, 523], step: 0.04 },
	heaven: { frequencies: [587, 740], step: 0.055 },
	temporal: { frequencies: [311, 415, 311], step: 0.045 },
	parallel: { frequencies: [330, 392, 330], step: 0.045 },
	entropy: { frequencies: [262, 233], step: 0.065 },
	hell: { frequencies: [147, 185], step: 0.065 },
	mailroom: { frequencies: [294, 349], step: 0.05 },
	maintenance: { frequencies: [185, 233], step: 0.06 },
	"field-operations": { frequencies: [370, 494], step: 0.05 },
	"private-office": { frequencies: [262, 392], step: 0.055 },
	unlisted: { frequencies: [220, 208], step: 0.07 },
	leads: { frequencies: [277, 311], step: 0.065 },
	elevator: { frequencies: [196, 262, 330], step: 0.04 },
	chart: { frequencies: [330, 415, 523], step: 0.04 },
};

const sources: Record<AudioCue, string> = {
	stamp: "/sfx/stamp-impact.mp3",
	critical: "/sfx/critical-confirm.mp3",
	ui: "/sfx/ui-click.mp3",
	buy: "/sfx/buy-confirm.mp3",
};

let context: AudioContext | undefined;
const buffers = new Map<AudioCue, AudioBuffer>();
const loading = new Map<AudioCue, Promise<boolean>>();
const roomSources = new Set<OscillatorNode>();

function getContext(resume = true): AudioContext {
	context ??= new AudioContext();
	// Calling resume from the input handler preserves the browser's user gesture.
	if (resume) void context.resume();
	return context;
}

function preload(cue: AudioCue): Promise<boolean> {
	const existing = loading.get(cue);
	if (existing) return existing;
	const task = fetch(sources[cue])
		.then((response) => {
			if (!response.ok)
				throw new Error(`Audio request failed: ${response.status}`);
			return response.arrayBuffer();
		})
		.then((data) => getContext(false).decodeAudioData(data))
		.then((buffer) => {
			buffers.set(cue, buffer);
			return true;
		})
		.catch(() => false);
	loading.set(cue, task);
	return task;
}

for (const cue of Object.keys(sources) as AudioCue[]) void preload(cue);

let paused = false;
export function pauseEffects(value: boolean): void {
	paused = value;
	if (value) {
		for (const source of roomSources) {
			try {
				source.stop();
			} catch {
				// A source may have ended between the pause event and this cleanup.
			}
		}
		roomSources.clear();
	}
	if (context) void (value ? context.suspend() : context.resume());
}
export function play(cue: AudioCue): void {
	if (paused) return;
	const audio = getContext();
	const buffer = buffers.get(cue);
	if (!buffer) {
		void preload(cue).then((loaded) => {
			if (loaded) play(cue);
		});
		return;
	}

	const source = audio.createBufferSource();
	const gain = audio.createGain();
	source.buffer = buffer;
	source.playbackRate.value =
		cue === "stamp" ? 0.96 + Math.random() * 0.08 : 0.98 + Math.random() * 0.04;
	gain.gain.value =
		cue === "stamp" ? 0.82 + Math.random() * 0.12 : 0.7 + Math.random() * 0.16;
	source.connect(gain).connect(audio.destination);
	source.start();

	if (cue === "stamp") {
		const layer = audio.createBufferSource();
		const layerGain = audio.createGain();
		layer.buffer = buffer;
		layer.playbackRate.value = 1.08;
		layerGain.gain.value = 0.12;
		layer.connect(layerGain).connect(audio.destination);
		layer.start(audio.currentTime + 0.012);
	}
}

/** Play a very short procedural room cue, falling back to the familiar UI click. */
export function playRoom(room: string): void {
	if (paused) return;
	const cue = roomCues[room];
	if (!cue) {
		play("ui");
		return;
	}

	const audio = getContext();
	const start = audio.currentTime;
	for (const [index, frequency] of cue.frequencies.entries()) {
		const oscillator = audio.createOscillator();
		const gain = audio.createGain();
		const at = start + index * cue.step;
		oscillator.type = "triangle";
		oscillator.frequency.setValueAtTime(frequency, at);
		gain.gain.setValueAtTime(0.0001, at);
		gain.gain.exponentialRampToValueAtTime(0.14, at + 0.006);
		gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.055);
		oscillator.connect(gain).connect(audio.destination);
		roomSources.add(oscillator);
		oscillator.addEventListener("ended", () => roomSources.delete(oscillator));
		oscillator.start(at);
		oscillator.stop(at + 0.06);
	}
}

let bed:
	| { id: string; source: AudioBufferSourceNode; gain: GainNode }
	| undefined;
export function setRoomTone(id: string): void {
	if (id === bed?.id) return;
	if (bed) {
		const { source, gain } = bed;
		const now = source.context.currentTime;
		gain.gain.cancelScheduledValues(now);
		gain.gain.setTargetAtTime(0, now, 0.01);
		source.stop(now + 0.05);
		bed = undefined;
	}
	const room = rooms.find((key) => key === id);
	if (!room || paused) return;
	const audio = getContext();
	const samples = ambience(room);
	const buffer = audio.createBuffer(1, samples.length, ambienceRate);
	buffer.copyToChannel(samples, 0);
	const source = audio.createBufferSource();
	const gain = audio.createGain();
	source.buffer = buffer;
	source.loop = true;
	source.connect(gain).connect(audio.destination);
	source.start();
	bed = { id, source, gain };
}
