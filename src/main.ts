import { setupCloud, validState } from "./cloud";
import { newDecor } from "./decor";
import { newHeaven } from "./heaven";
import { newTemporal } from "./temporal";
import { newParallel } from "./parallel";
import { newEntropy } from "./entropy";
import { newPress } from "./press";
import { newSwitchboard, banking } from "./switchboard";
import { newLegal } from "./legal";
import { newAccounting } from "./accounting";
import { newAudit } from "./audit";
import { newExecutive } from "./executive";
import { newHell, clockRunning } from "./hell";
import { newMaintenance } from "./maintenance";
import { newMystery, examine } from "./unlisted";
import { newLives } from "./lives";
import { newField } from "./field";
import { newCasebook } from "./records";
import { editMail, newMailroom } from "./mailroom";
import { coffeeGhost } from "./illustrations";
import { newCollection, posters } from "./posters";
import { newStaff } from "./personnel";
import { setRoomTone, playRoom, play, pauseEffects } from "./audio";
import type { Feedback } from "./contract";
import {
	buy,
	admit,
	furnish,
	reviewTime,
	planOffice,
	recycle,
	issueStatement,
	setRule,
	fileClass,
	fileBudget,
	defend,
	manage,
	service,
	processQueue,
	operate,
	reincarnate,
	investigate,
	buyPath,
	invest,
	applyMail,
	choosePoster,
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
	repeat = false;
let nextHeldHit = 0,
	lastHit = -Infinity,
	lastSave = 0,
	lastRender = 0;
let releaseLock: (() => void) | undefined;
let pending: AbortController | undefined;
let writable = true;
let damaged: string | null = null;
const isSection = (v: unknown): v is Record<string, unknown> =>
	!!v && typeof v === "object" && !Array.isArray(v);
function fill(target: Record<string, unknown>, base: Record<string, unknown>) {
	for (const [key, value] of Object.entries(base)) {
		if (target[key] === undefined) target[key] = value;
		else if (isSection(value) && isSection(target[key]))
			fill(target[key], value);
	}
}
function backfill(restored: State, base: State): void {
	for (const [key, value] of Object.entries(base))
		if (isSection(value) && isSection(restored[key as keyof State]))
			fill(restored[key as keyof State] as never, value);
}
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
		},
		event,
	);
	lastRender = Date.now();
}
function repeatBlocked(): boolean {
	return (
		repeat &&
		state.it.guard &&
		!!(state.returning || state.appeals.pending?.ready)
	);
}
function hit(direct = false): void {
	if (!direct && repeatBlocked()) {
		repeat = false;
		draw({ type: "notice", text: "IT paused Repeat for a special file." });
		return;
	}
	if (!active || document.hidden || performance.now() - lastHit < 250) return;
	lastHit = performance.now();
	settle(state, Date.now(), false);
	const result = stamp(state, direct);
	const stopped = repeatBlocked();
	if (stopped) repeat = false;
	stampRate.record(lastHit, result.amount);
	if (state.sound) play(result.critical ? "critical" : "stamp");
	draw({ type: "stamp", ...result });
	if (stopped)
		draw({ type: "notice", text: "IT paused Repeat for a special file." });
	save();
}
function change(action: () => boolean, event: Feedback, backup = false): void {
	if (!active) return;
	settle(state, Date.now(), false);
	if (!action()) return;
	if (state.sound) play("buy");
	draw(event);
	save();
	cloud?.sync(backup);
}
function floorAction(apply: () => void): void {
	if (!active) return;
	settle(state, Date.now(), false);
	apply();
	draw();
	save();
}
let currentRoom = "";
function syncRoomTone(): void {
	setRoomTone(active && state.sound && state.music ? currentRoom : "");
}
const cloud = setupCloud(
	saveSlot,
	() => active && writable,
	() => state,
	(restored) => {
		settle(restored, Date.now(), true);
		localStorage.setItem(saveSlot, JSON.stringify(restored));
		state = restored;
		held = repeat = false;
		stampRate.clear();
		lastSave = state.time;
		music.setEnabled(state.music && state.sound);
		music.setCue("desk");
		draw({ type: "new-game" });
	},
);
const render = mount({
	cloud,
	decorate(action) {
		floorAction(() => furnish(state, action));
	},
	toggleHost(page) {
		floorAction(() => {
			state.hiddenHosts = state.hiddenHosts.includes(page)
				? state.hiddenHosts.filter((p) => p !== page)
				: [...state.hiddenHosts, page];
		});
	},
	toggleLift() {
		floorAction(() => {
			state.plainLift = !state.plainLift;
		});
	},
	temporal(action) {
		floorAction(() => reviewTime(state, action));
	},
	parallel(action) {
		floorAction(() => planOffice(state, action));
	},
	entropy(action) {
		floorAction(() => recycle(state, action));
	},
	publish(action) {
		floorAction(() => issueStatement(state, action));
	},
	heaven(action) {
		floorAction(() => admit(state, action));
	},
	configure(action) {
		floorAction(() => setRule(state, action));
	},
	litigate(action) {
		floorAction(() => fileClass(state, action));
	},
	budget(action) {
		floorAction(() => fileBudget(state, action));
	},
	audit(action) {
		floorAction(() => defend(state, action));
	},
	govern(action) {
		floorAction(() => manage(state, action));
	},
	repair(action) {
		floorAction(() => service(state, action));
	},
	routeHell(action) {
		floorAction(() => processQueue(state, action));
	},
	examine(lead) {
		floorAction(() => examine(state, lead));
	},
	field(action) {
		if (!active) return;
		settle(state, Date.now(), false);
		operate(state, action);
		draw();
		save();
	},
	life(action) {
		if (!active) return;
		settle(state, Date.now(), false);
		reincarnate(state, action);
		draw();
		save();
	},
	investigate(action, index) {
		if (!active) return;
		settle(state, Date.now(), false);
		if (investigate(state, action, index)) {
			draw();
			save();
		}
	},
	mailEdit(index, tool) {
		if (!active || state.highest < 2) return;
		if (editMail(state.mail, index, tool)) {
			save();
		}
	},
	mailApply() {
		change(() => applyMail(state), {
			type: "notice",
			text: "Mail route filed.",
		});
	},
	press() {
		if (active) {
			repeat = false;
			const rate = holdRate(state);
			held = rate > 0;
			hit(true);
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
		syncRoomTone();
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
		syncRoomTone();
		music.setEnabled(state.music && state.sound);
		music.gesture();
		draw();
		save();
	},
	musicCue(cue) {
		music.setCue(cue);
	},

	uniform(value) {
		if (!active) return;
		state.uniform = { ...value };
		save();
		draw();
	},
	poster(id) {
		change(() => choosePoster(state, id), {
			type: "notice",
			text: posters[id].name,
		});
	},
	buyPath(id) {
		change(() => buyPath(state, id), { type: "buy", id });
	},
	invest(fund) {
		change(() => invest(state, fund), {
			type: "notice",
			text: "Permanent funding approved.",
		});
	},
	buy(id) {
		change(() => buy(state, id), { type: "buy", id });
	},
	newGame() {
		if (!active) return false;
		const next = fresh(Date.now());
		next.uniform = state.uniform;
		next.music = state.music;
		next.sound = state.sound;
		try {
			if (damaged) localStorage.setItem(`${saveSlot}.damaged`, damaged);
			localStorage.setItem(saveSlot, JSON.stringify(next));
		} catch {
			return false;
		}
		damaged = null;
		writable = true;
		held = repeat = false;
		lastHit = -Infinity;
		stampRate.clear();
		state = next;
		lastSave = next.time;
		music.setCue("desk");
		draw({ type: "new-game" });
		cloud?.sync(true);
		return true;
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
				text: "Position eliminated. Open Shift to spend your packages.",
			},
			true,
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
	roomTone(room) {
		currentRoom = room;
		syncRoomTone();
	},
	ui(room) {
		if (active && state.sound) playRoom(room ?? "");
	},
});
const focused = () => !document.hidden && document.hasFocus();
let pausedAnimations: Animation[] = [];
let nextGhost = 60000 + Math.random() * 90000;
let nextCameo = 12000 + Math.random() * 10000;
let lastTick = 0;
function pauseScene(): void {
	setRoomTone("");
	pauseEffects(true);
	for (const animation of document.getAnimations()) {
		if (animation.playState === "running") {
			animation.pause();
			pausedAnimations.push(animation);
		}
	}
}
function start(): void {
	if (active || pending || !focused()) return;
	pending = new AbortController();
	const signal = pending.signal;
	void navigator.locks
		.request(saveSlot, { signal }, async () => {
			if (signal.aborted) return;
			pending = undefined;
			if (!focused()) return;
			let welcome = false;
			damaged = null;
			try {
				const raw = localStorage.getItem(saveSlot);
				welcome = !raw;
				if (raw) {
					damaged = raw;
					const restored = JSON.parse(raw) as State;
					if (!Number.isFinite(restored.caseSeed))
						restored.caseSeed = state.caseSeed;
					restored.decor ??= newDecor();
					restored.hiddenHosts ??= [];
					restored.plainLift ??= false;
					restored.temporal ??= newTemporal();
					restored.parallel ??= newParallel();
					restored.entropy ??= newEntropy();
					restored.press ??= newPress();
					restored.heaven ??= newHeaven();
					restored.pressEarned ??= 0;
					restored.heavenEarned ??= 0;
					restored.it ??= newSwitchboard();
					restored.itEarned ??= 0;
					restored.legal ??= newLegal();
					restored.legalEarned ??= 0;
					restored.accounting ??= newAccounting();
					restored.accountingEarned ??= 0;
					restored.audit ??= newAudit();
					restored.executive ??= newExecutive();
					restored.maintenance ??= newMaintenance();
					restored.hell ??= newHell();
					restored.mystery ??= newMystery();
					restored.repairEarned ??= 0;
					restored.hellEarned ??= 0;
					restored.field ??= newField();
					restored.fieldEarned ??= 0;
					restored.lives ??= newLives();
					restored.returns ??= { files: [], visits: [] };
					restored.returning ??= null;
					restored.records ??= newCasebook(
						restored.departments.includes("Records"),
					);
					restored.recordsEarned ??= 0;
					restored.funding ??= { stamp: 0, auto: 0 };
					restored.uniform ??= state.uniform;
					restored.mail ??= newMailroom();
					restored.mailEarned ??= 0;
					restored.posters ??= newCollection();
					restored.staff ??= newStaff(
						restored.departments.includes("Personnel"),
					);
					restored.appeals ??= state.appeals;
					restored.appealEarned ??= 0;
					if (typeof restored.music !== "boolean") restored.music = true;
					backfill(restored, fresh(0));
					if (!validState(restored)) throw new Error("invalid save");
					state = restored;
					damaged = null;
					writable = true;
				}
			} catch {
				writable = false;
			}
			active = true;
			lastTick = performance.now();
			music.setEnabled(state.music && state.sound);
			settle(state, Date.now(), true);
			pauseEffects(false);
			syncRoomTone();
			for (const animation of pausedAnimations)
				if (animation.playState === "paused") animation.play();
			pausedAnimations = [];

			save();
			draw(
				writable
					? undefined
					: {
							type: "notice",
							text: damaged
								? "Saved game could not be read. The original is kept and nothing will sync. Start a new game to continue."
								: "Storage unavailable. Progress is temporary.",
						},
			);
			cloud?.sync();
			if (welcome) {
				const install =
					document.querySelector<HTMLDialogElement>("#install-dialog");
				const show = () => draw({ type: "welcome" });
				if (install?.open)
					install.addEventListener("close", show, { once: true });
				else show();
			}
			await new Promise<void>((resolve) => {
				releaseLock = resolve;
			});
		})
		.catch((error) => {
			if (!signal.aborted) throw error;
		});
}
function suspend(): void {
	pauseScene();
	pending?.abort();
	pending = undefined;
	if (!active) return;
	held = repeat = false;
	settle(state, Date.now(), false);
	save();
	cloud?.flush();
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
window.addEventListener("blur", suspend);
window.addEventListener("focus", start);
document.addEventListener("visibilitychange", () => {
	if (focused()) start();
	else suspend();
});
window.addEventListener("pagehide", suspend);
window.addEventListener("pageshow", start);
draw();
if (!focused()) pauseScene();
start();
setInterval(() => {
	if (!active) return;
	if (!focused()) {
		suspend();
		return;
	}
	const nowMs = performance.now();
	if (!document.querySelector("dialog[open]")) {
		nextGhost -= nowMs - lastTick;
		if (nextGhost <= 0) {
			coffeeGhost();
			nextGhost = 90000 + Math.random() * 120000;
			nextCameo = Math.max(nextCameo, 7000);
		}
	}
	nextCameo -= nowMs - lastTick;
	lastTick = nowMs;
	if (nextCameo <= 0) cameo();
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
		((state.temporal.active && !state.temporal.used) ||
			state.entropy.retired.length > 0 ||
			state.owned.includes("A1") ||
			state.accounting.filed?.auto ||
			state.staff.posts.auto ||
			state.mail.live ||
			state.it.jobs.length > 0 ||
			banking(
				state.owned,
				state.hell.groups.some((t) => t.seated),
				state.it,
			) ||
			clockRunning(state.hell) ||
			state.field.jobs.length > 0 ||
			stampRate.pending)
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
		lastGag = (lastGag + 1 + Math.floor(Math.random() * 2)) % 3;
		surprise(lastGag);
	}
	nextCameo = 25000 + Math.random() * 45000;
}

setupInstall();
startVersionCheck(() => {
	save();
	return writable;
});
