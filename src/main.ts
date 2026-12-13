import { StampRate } from "./stamp-rate";
import { setupInstall } from "./install";
import { play } from "./audio";
import {
	buy,
	fresh,
	model,
	reset,
	settle,
	stamp,
	unlock,
	type State,
} from "./game";
import { mount, surprise } from "./view";
import type { Feedback } from "./contract";
import { startVersionCheck } from "./version";

const stampRate = new StampRate();
const saveSlot = "department-of-death.intake.v1";
let state = fresh(Date.now());
let active = false,
	held = false,
	repeat = false,
	offline = 0;
let lastHit = -Infinity,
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
			held = true;
			hit();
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
		if (state.sound) play("ui");
		draw();
		save();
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
					state = restored;
				}
			} catch {
				writable = false;
			}
			active = true;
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
	stampRate.clear();
	releaseLock?.();
	releaseLock = undefined;
	draw();
}
window.addEventListener("blur", () => {
	held = repeat = false;
	if (active) draw();
});
document.addEventListener("visibilitychange", () =>
	document.hidden ? suspend() : start(),
);
window.addEventListener("pagehide", suspend);
window.addEventListener("pageshow", start);
draw();
start();
setInterval(() => {
	if (!active) return;
	if ((held || repeat) && performance.now() - lastHit >= 500) hit();
	const now = Date.now();
	if (
		now - lastRender >= 200 &&
		(state.owned.includes("A1") || stampRate.pending)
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
