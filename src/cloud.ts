import {
	GameSaves,
	GoogleAuth,
	ParTransport,
	type Status,
} from "@paulrobello/game-saves";
import { decorChoices } from "./decor";
import { machines } from "./entropy";
import { endingIds, policyIds } from "./executive";
import { fresh, levelCap, model, type State, skillIds } from "./game";
import { forms } from "./lives";
import { candidates, posts, trophies } from "./personnel";
import { posterIds } from "./posters";

const messages: Record<Status, string> = {
	deleteFailed:
		"Couldn’t confirm deletion. You’re still connected. Check your connection and try again.",
	guest: "Play on this device or sign in to sync. Owner preview only.",
	busy: "Checking employee records…",
	offline:
		"Couldn’t sync. Your local game is safe. Check your connection and allow sign-in popups.",
	expired: "Google session changed. Sign in again to resume syncing.",
	denied:
		"Cloud access denied. Choose the Google account approved for this preview. Your game stays on this device.",
	ready: "Linked to Google · Checks for changes every 30 seconds while playing",
	preview:
		"Review the cloud copy. Loading it replaces progress on this device.",
	changed: "Another device saved first. Load again to review the latest copy.",
	conflict: "Choose which progress to keep. This replaces the other copy.",
	invalid: "This save is incompatible or too large. Sync stopped.",
	logoutFailed:
		"Sync is off. Reconnect and retry sign out to close the server session.",
};

function summary(s: State): string {
	return `${model(s).title} · ${Math.floor(s.wallet).toLocaleString()} souls · ${s.stamps.toLocaleString()} stamps`;
}
function safe(value: unknown, depth = 0): boolean {
	if (depth > 24) return false;
	if (typeof value === "number") return Number.isFinite(value);
	if (typeof value === "string") return !/[<>"`]/.test(value);
	if (!value || typeof value !== "object") return true;
	return Object.entries(value).every(
		([k, v]) =>
			/^[\w.-]+$/.test(k) &&
			!["__proto__", "prototype", "constructor"].includes(k) &&
			safe(v, depth + 1),
	);
}
function matches(example: unknown, input: unknown): boolean {
	if (example === null) return true;
	if (typeof example !== typeof input || input == null) return false;
	if (Array.isArray(example)) return Array.isArray(input);
	if (typeof example !== "object") return true;
	return (
		!Array.isArray(input) &&
		Object.entries(example).every(([key, v]) =>
			matches(v, (input as Record<string, unknown>)[key]),
		)
	);
}
const initial = fresh(0);
const isRecord = (v: unknown): v is Record<string, unknown> =>
	!!v && typeof v === "object" && !Array.isArray(v);
const count = (v: unknown, max = Number.MAX_SAFE_INTEGER): boolean =>
	typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max;
function unique(list: unknown[], allowed?: readonly unknown[]): boolean {
	return (
		new Set(list).size === list.length &&
		(!allowed || list.every((item) => allowed.includes(item)))
	);
}
function objects(list: unknown[]): boolean {
	return list.every(isRecord);
}
function nullable(value: unknown, test: (v: unknown) => boolean): boolean {
	return value === null || test(value);
}
const departments = ["Records", "Personnel"];
const clerks = Object.keys(candidates);
const postIds = Object.keys(posts);
const trophyIds = Object.keys(trophies);
const formIds = forms.map((f) => f.id);
const decorIds = (kind: keyof typeof decorChoices): string[] =>
	decorChoices[kind].map(([id]) => id);
const earned = [
	"manualEarned",
	"autoEarned",
	"appealEarned",
	"recordsEarned",
	"pressEarned",
	"heavenEarned",
	"itEarned",
	"legalEarned",
	"accountingEarned",
	"repairEarned",
	"hellEarned",
	"fieldEarned",
	"packages",
] as const;
function consistent(state: State): boolean {
	const { owned, extraLevels, departments: depts } = state;
	if (
		state.previousSkills !== undefined &&
		(!Array.isArray(state.previousSkills) ||
			!unique(state.previousSkills, [...skillIds]))
	)
		return false;
	if (!unique(owned, [...skillIds]) || !unique(depts, departments))
		return false;
	if (extraLevels !== undefined) {
		if (!isRecord(extraLevels)) return false;
		for (const [id, extra] of Object.entries(extraLevels))
			if (
				!owned.includes(id) ||
				!Number.isInteger(extra) ||
				(extra as number) < 0 ||
				(extra as number) > levelCap(id) - 1
			)
				return false;
	}
	const { posters, decor, staff, executive, entropy } = state;
	const { hired, posts: assigned, fulfilled, shelf } = staff;
	const placed = Object.entries(assigned);
	return (
		unique(posters.owned, posterIds) &&
		decorIds("furniture").includes(decor.furniture) &&
		decorIds("lighting").includes(decor.lighting) &&
		decorIds("window").includes(decor.window) &&
		unique(decor.owned, [
			...decorIds("furniture"),
			...decorIds("lighting"),
			...decorIds("window"),
		]) &&
		[decor.furniture, decor.lighting, decor.window].every((id) =>
			decor.owned.includes(id),
		) &&
		unique(hired, clerks) &&
		unique(fulfilled, clerks) &&
		placed.every(
			([post, clerk]) =>
				postIds.includes(post) && hired.includes(clerk as never),
		) &&
		unique(placed.map(([, clerk]) => clerk)) &&
		[staff.remembered, staff.trainee].every(
			(c) => c === undefined || clerks.includes(c),
		) &&
		shelf.every((t) => t === null || trophyIds.includes(t)) &&
		unique(shelf.filter((t) => t !== null)) &&
		unique(executive.signed, policyIds) &&
		unique(executive.souvenirs, endingIds) &&
		(executive.ending === null || endingIds.includes(executive.ending)) &&
		unique(entropy.draft, machines) &&
		unique(entropy.retired, machines) &&
		formIds.includes(state.lives.form) &&
		state.hiddenHosts.every((id) => typeof id === "string") &&
		unique(state.hiddenHosts) &&
		earned.every((key) => count(state[key])) &&
		count(state.funding.stamp) &&
		count(state.funding.auto) &&
		count(state.caseSeed, 0xffffffff) &&
		objects(state.appeals.history) &&
		objects(state.lives.discoveries) &&
		objects(state.returns.files) &&
		state.returns.visits.every(
			(v) => Array.isArray(v) && v.length === 2 && v.every(Number.isInteger),
		) &&
		nullable(state.lives.pending, isRecord) &&
		nullable(state.lives.last, isRecord) &&
		nullable(state.returning, isRecord) &&
		nullable(state.press.last, isRecord) &&
		nullable(state.legal.selected, isRecord) &&
		nullable(state.accounting.filed, isRecord) &&
		nullable(state.audit.frozen, isRecord) &&
		nullable(state.mystery.reading, (v) =>
			["desk", "witness", "directive"].includes(v as string),
		) &&
		nullable(state.mail.live, Array.isArray) &&
		nullable(state.lastShift, isRecord) &&
		nullable(state.parallel.draft, isRecord) &&
		nullable(state.parallel.saved, isRecord) &&
		nullable(state.temporal.locked, Number.isFinite) &&
		nullable(state.maintenance.bypass, Number.isFinite) &&
		nullable(state.records.selected, Number.isInteger)
	);
}
export function validState(value: unknown): value is State {
	if (!safe(value) || !matches(initial, value)) return false;
	const state = value as State;
	if (
		!posterIds.includes(state.posters.hung) ||
		!state.posters.owned.includes(state.posters.hung) ||
		!consistent(state)
	)
		return false;
	if (
		!Number.isSafeInteger(state.stamps) ||
		state.stamps < 0 ||
		!Number.isSafeInteger(state.seen) ||
		state.seen < 0 ||
		state.wallet < 0 ||
		!Number.isInteger(state.highest) ||
		state.highest < 0 ||
		state.highest > 3
	)
		return false;
	try {
		return Boolean(model(state).title);
	} catch {
		return false;
	}
}

export function setupCloud(
	slot: string,
	active: () => boolean,
	local: () => State,
	apply: (s: State) => void,
) {
	const origin = import.meta.env.VITE_GAME_SAVES_ORIGIN;
	const database = import.meta.env.VITE_GAME_SAVES_DB;
	if (!origin || !database) return;
	let storage: Storage;
	try {
		storage = window.localStorage;
	} catch {
		return;
	}
	const auth = new GoogleAuth(origin, { selectAccount: true });
	const saves = new GameSaves<State>({
		auth,
		transport: new ParTransport(origin, database, "department-of-death"),
		storage,
		key: `${slot}.link`,
		version: 1,
		active,
		local: () => ({ ...local(), time: 0 }),
		validate: validState,
		apply(value) {
			storage.setItem(`${slot}.recovery`, JSON.stringify(local()));
			apply(value);
		},
		changed() {
			const section = document.getElementById("cloud");
			if (section) section.innerHTML = panel();
			const shift = document.getElementById("shift");
			if (shift)
				shift.classList.toggle(
					"review-cloud",
					saves.status === "conflict" || saves.status === "changed",
				);
		},
	});
	function panel() {
		const status = saves.status;
		const choice = status === "conflict";
		const preview = status === "preview";
		const button = (command: string, label: string) =>
			`<button data-cloud="${command}">${label}</button>`;
		const controls: string[] = [];
		if (status !== "busy") {
			if (!saves.connected || status === "expired")
				controls.push(button("signin", "Sign in with Google"));
			if (status === "denied") {
				controls.push(
					button("signin", "Switch Google account"),
					button("preview", "Retry access"),
				);
			} else if (preview) {
				controls.push(
					button("cancel-load", "Cancel"),
					button("cloud", "Load on this device"),
				);
			} else if (choice) {
				controls.push(
					button("local", saves.other ? "Keep this device" : "Save to cloud"),
				);
				if (saves.other) controls.unshift(button("cloud", "Load cloud save"));
				else controls.push(button("preview", "Check again"));
			} else if (saves.connected && status !== "expired")
				controls.push(
					button("preview", "Load cloud save"),
					button("sync", "Sync now"),
				);
			if (status === "logoutFailed")
				controls.push(button("retry", "Retry sign out"));
			else if (saves.connected && !preview)
				controls.push(button("logout", "Sign out"));
		}
		const date = (time: number) => new Date(time).toLocaleString();
		const history =
			status === "ready" && saves.history.length
				? `<details><summary>Save history</summary>${saves.history.map((copy, i) => `<div class="buttons">${button(String(i), `Restore · ${date(copy.time)} · ${summary(copy.value)}`)}</div>`).join("")}</details>`
				: "";
		const compare =
			choice || preview
				? `<p>This device · ${summary(local())}</p>${saves.other ? `<p>Cloud · ${summary(saves.other)}<br>Saved ${date(saves.cloudUpdatedAt ?? 0)}</p>` : ""}`
				: "";
		const message =
			choice && !saves.other
				? "No cloud save yet. Upload this game to start syncing."
				: messages[status];
		const account = document.createElement("bdi");
		account.textContent = auth.accountEmail;
		return `<h3>Cloud saves</h3>${saves.connected && auth.accountEmail ? account.outerHTML : ""}<p role="status">${message}${status === "ready" && saves.updatedAt ? ` · Last saved ${date(saves.updatedAt)}` : ""}</p>${compare}<div class="buttons">${controls.join("")}</div>${history}`;
	}
	function act(command: string) {
		if (!active()) return;
		if (command === "signin") void saves.signIn();
		else if (
			command === "logout" ||
			command === "delete" ||
			command === "cancel"
		) {
			const section = document.getElementById("cloud");
			if (!section) return;
			if (command === "cancel") section.innerHTML = panel();
			else if (command === "logout")
				section.innerHTML = `<h3>Sign out of cloud saves?</h3>
 <p>Your game stays on this device. Other apps using this session may also sign out.</p>
 <div class="buttons"><button data-cloud="cancel">Cancel</button><button data-cloud="keep">Keep cloud save &amp; sign out</button><button class="danger" data-cloud="delete">Delete cloud save…</button></div>`;
			else
				section.innerHTML = `<h3>Delete cloud save?</h3>
 <p>This permanently deletes your Department of Death cloud save and all its recovery copies. Local games and your Google account stay intact.</p>
 <div class="buttons"><button data-cloud="cancel">Cancel</button><button class="danger" data-cloud="confirm-delete">Delete &amp; sign out</button></div>`;
			section
				.querySelector<HTMLButtonElement>(
					command === "cancel" ? "[data-cloud=logout]" : "[data-cloud=cancel]",
				)
				?.focus();
		} else if (command === "keep" || command === "retry") void saves.signOut();
		else if (command === "confirm-delete")
			void saves.signOut({ deleteCloud: true });
		else if (command === "preview") void saves.preview();
		else if (command === "cancel-load") saves.cancelPreview();
		else if (command === "sync") void saves.sync();
		else if (command === "cloud" || command === "local")
			void saves.resolve(command);
		else if (
			/^[012]$/.test(command) &&
			confirm("Restore this copy on this device and in the cloud?")
		)
			void saves.resolve(Number(command));
	}
	const sync = (backup = false) => {
		if (
			saves.status === "preview" &&
			document.querySelector("dialog[open] #cloud")
		)
			return;
		void saves.sync(backup);
	};
	setInterval(() => {
		if (
			active() &&
			!document.querySelector("dialog[open] #cloud [data-cloud=cancel]") &&
			saves.connected &&
			["ready", "offline", "preview"].includes(saves.status)
		)
			sync();
	}, 30000);
	window.addEventListener("online", () => sync());
	return {
		panel,
		act,
		sync,
		flush: () => {
			void saves.flush();
		},
		connected: () => Boolean(saves.updatedAt),
	};
}
