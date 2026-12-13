import { newStaff } from "./personnel";
import { play } from "./audio";
import type { Feedback } from "./contract";
import {
	buy,
	hire,
	assign,
	display,
	fresh,
	holdRate,
	model,
	reset,
	type State,
	settle,
	stamp,
	unlock,
	issueRuling,
	setAsideAppeal,
	returnAppeal,
	questionAppeal,
	reuseRuling,
} from "./game";
import { setupInstall } from "./install";
import { MusicPlayer } from "./music";
import { StampRate } from "./stamp-rate";
import { startVersionCheck } from "./version";
import { mount, surprise } from "./view";

const stampRate = new StampRate();
const saveSlot = "department-of-death.intake.v1";
let state = fresh(Date.now());
const music = new MusicPlayer(false);
let active = false,
	held = false,
	repeat = false,
	offline = 0;
let nextHeldHit = 0,
	lastHit = -Infinity,
	lastSave = 0,
	lastRender = 0;
let releaseLock: (() => void) | undefined;
let pending: AbortController | undefined;
let writable = true;
function save(): void {
	if (!active || !writable) return;
	try {
		localStorage.setItem(saveSlot, JSON.stringify(state));
		lastSave = Date.now();
	} catch {
		writable = false;
		draw({
			type: "notice",
			text: "Storage unavailable. This shift will not be saved.",
		});
	}
}
function draw(event?: Feedback): void {
	render(
		{
			...model(state),
			stampRate: stampRate.perSecond(performance.now()),
			blocked: !active,
			repeat,
			offline,
		},
		event,
	);
	offline = 0;
	lastRender = Date.now();
}
function hit(): void {
	if (!active || document.hidden || performance.now() - lastHit < 250) return;
	lastHit = performance.now();
	settle(state, Date.now(), false);
	const result = stamp(state);
	stampRate.record(lastHit, result.amount);
	if (state.sound) play(result.critical ? "critical" : "stamp");
	draw({ type: "stamp", ...result });
	save();
}
function change(action: () => boolean, event: Feedback): void {
	if (!active) return;
	settle(state, Date.now(), false);
	if (!action()) return;
	if (state.sound) play("buy");
	draw(event);
	save();
}
const render = mount({
	press() {
		if (active) {
			repeat = false;
			const rate = holdRate(state);
			held = rate > 0;
			hit();
			if (held) nextHeldHit = performance.now() + 1000 / rate;
		}
	},
	release() {
		held = false;
	},
	toggleRepeat() {
		if (!active || !state.owned.includes("A2")) return;
		held = false;
		repeat = !repeat;
		if (repeat) hit();
		draw();
	},
	toggleSound() {
		if (!active) return;
		state.sound = !state.sound;
		music.setEnabled(state.sound && state.music);
		if (state.sound) {
			music.gesture();
			play("ui");
		}
		draw();
		save();
	},
	toggleMusic() {
		if (!active) return;
		state.music = !state.music;
		music.setEnabled(state.music && state.sound);
		music.gesture();
		draw();
		save();
	},
	musicCue(cue) {
		music.setCue(cue);
	},

	buy(id) {
		change(() => buy(state, id), { type: "buy", id });
	},
	reset() {
		held = repeat = false;
		change(
			() => {
				if (!reset(state)) return false;
				stampRate.clear();
				music.setCue("restructuring");
				return true;
			},
			{
				type: "notice",
				text: "Position eliminated. Welcome back, intern.",
			},
		);
	},
	unlock(d) {
		change(() => unlock(state, d), {
			type: "notice",
			text: `${d} opened. Both rates doubled.`,
		});
	},
	hire(clerk) {
		change(() => hire(state, clerk), {
			type: "notice",
			text: "Hiring approved.",
		});
	},
	assign(clerk, post) {
		change(() => assign(state, clerk, post), {
			type: "notice",
			text: "Duty roster updated.",
		});
	},
	display(shelf) {
		change(() => display(state, shelf), {
			type: "notice",
			text: "Office arrangement saved.",
		});
	},
	issueRuling(outcome) {
		change(() => issueRuling(state, outcome), {
			type: "notice",
			text: "Ruling filed. The department has opinions.",
		});
	},
	setAsideAppeal() {
		change(() => setAsideAppeal(state), {
			type: "notice",
			text: "Petition set aside. It will wait patiently.",
		});
	},
	returnAppeal(caseId) {
		change(() => returnAppeal(state, caseId), {
			type: "notice",
			text: "Amendment queued behind the current certificate.",
		});
	},
	questionAppeal() {
		change(() => questionAppeal(state), {
			type: "notice",
			text: "The witness answers one follow-up question. It is not helpful.",
		});
	},
	reuseRuling() {
		change(() => reuseRuling(state), {
			type: "notice",
			text: "Precedent reused after reviewing its consequences.",
		});
	},
	ui() {
		if (active && state.sound) play("ui");
	},
});
function start(): void {
	if (active || pending || document.hidden) return;
	pending = new AbortController();
	const signal = pending.signal;
	void navigator.locks
		.request(saveSlot, { signal }, async () => {
			if (signal.aborted) return;
			pending = undefined;
			try {
				const raw = localStorage.getItem(saveSlot);
				if (raw) {
					const restored = JSON.parse(raw) as State;
					if (!Number.isFinite(restored.caseSeed))
						restored.caseSeed = state.caseSeed;
					restored.staff ??= newStaff(
						restored.departments.includes("Personnel"),
					);
					restored.appeals ??= state.appeals;
					restored.appealEarned ??= 0;
					state = restored;
					if (typeof restored.music !== "boolean") restored.music = true;
				}
			} catch {
				writable = false;
			}
			active = true;
			music.setEnabled(state.music && state.sound);
			offline = settle(state, Date.now(), true);
			save();
			draw(
				writable
					? undefined
					: {
							type: "notice",
							text: "Storage unavailable. Progress is temporary.",
						},
			);
			await new Promise<void>((resolve) => {
				releaseLock = resolve;
			});
		})
		.catch((error) => {
			if (!signal.aborted) throw error;
		});
}
function suspend(): void {
	pending?.abort();
	pending = undefined;
	if (!active) return;
	held = repeat = false;
	settle(state, Date.now(), false);
	save();
	active = false;
	music.setEnabled(false);
	stampRate.clear();
	releaseLock?.();
	releaseLock = undefined;
	draw();
}
function unlockAudio(): void {
	if (active) music.gesture();
}
window.addEventListener("pointerdown", unlockAudio, true);
window.addEventListener("keydown", unlockAudio, true);
window.addEventListener("blur", () => {
	held = repeat = false;
	music.setFocused(false);
	if (active) draw();
});
window.addEventListener("focus", () => music.setFocused(true));
document.addEventListener("visibilitychange", () => {
	if (document.hidden) {
		music.setVisible(false);
		suspend();
	} else {
		music.setVisible(true);
		start();
	}
});
window.addEventListener("pagehide", suspend);
window.addEventListener("pageshow", start);
draw();
start();
setInterval(() => {
	if (!active) return;
	const nowMs = performance.now();
	if (repeat && nowMs - lastHit >= 500) hit();
	else if (held && nowMs >= nextHeldHit && nowMs - lastHit >= 250) {
		const interval = 1000 / holdRate(state);
		hit();
		// Preserve fractional intervals between ticks without replaying missed stamps.
		nextHeldHit = Math.max(nextHeldHit + interval, nowMs + 250);
	}
	const now = Date.now();
	if (
		now - lastRender >= 200 &&
		(state.owned.includes("A1") || state.staff.posts.auto || stampRate.pending)
	) {
		settle(state, now, false);
		draw();
		if (now - lastSave >= 2000) save();
	}
}, 25);

let lastGag = -1;
function cameo(): void {
	if (
		active &&
		document.hasFocus() &&
		!matchMedia("(prefers-reduced-motion: reduce)").matches
	) {
		lastGag = (lastGag + 1 + Math.floor(Math.random() * 3)) % 4;
		surprise(lastGag);
	}
	setTimeout(cameo, 25000 + Math.random() * 45000);
}
setTimeout(cameo, 12000 + Math.random() * 10000);
setupInstall();
startVersionCheck(() => {
	save();
	return writable;
});
