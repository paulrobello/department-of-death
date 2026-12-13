export type AudioCue = "stamp" | "critical" | "ui" | "buy";

const sources: Record<AudioCue, string> = {
	stamp: "/sfx/stamp-impact.mp3",
	critical: "/sfx/critical-confirm.mp3",
	ui: "/sfx/ui-click.mp3",
	buy: "/sfx/buy-confirm.mp3",
};

let context: AudioContext | undefined;
const buffers = new Map<AudioCue, AudioBuffer>();
const loading = new Map<AudioCue, Promise<boolean>>();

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
