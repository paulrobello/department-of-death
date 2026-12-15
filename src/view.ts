import { training } from "./training";
import { lift } from "./cutaway";
import { hostStrip } from "./hosts";
import "./hosts.css";
import type { Link } from "./linked";
import { chartJumps, pendingWork, skillRoom } from "./wayfinding";
import "./wayfinding.css";
import { bindChart } from "./chart";
import { navigation, roomEntries } from "./navigation";
import type { Actions, Feedback, Model, Skill } from "./contract";
import { icon, portrait, surprise } from "./illustrations";
import { gallery, hangPoster } from "./poster-view";
import { posters, posterIds, type Poster } from "./posters";
import { applyUniform, uniformForm, type Uniform } from "./uniform";
import { mailView } from "./mail-view";
import { recordsPage } from "./records-view";
import { livesView } from "./lives-view";
import { entropyView } from "./entropy-view";
import { temporalView } from "./temporal-view";
import { parallelView } from "./parallel-view";
import { timeBonus } from "./temporal";
import { pressView } from "./press-view";
import { heavenView } from "./heaven-view";
import { switchboardView, holdStatus } from "./switchboard-view";
import { holdBonus } from "./switchboard";
import { legalView } from "./legal-view";
import { activeLegal } from "./legal";
import { requests } from "./accounting";
import { accountingView } from "./accounting-view";
import { auditView } from "./audit-view";
import { executiveView } from "./executive-view";
import { resolutions } from "./executive";
import { maintenanceView } from "./maintenance-view";
import { hellView } from "./hell-view";
import { accessB4 } from "./unlisted";
import { unlisted, leads } from "./unlisted-view";
import { fieldView } from "./field-view";
import { peopleView } from "./people-view";
import { candidates } from "./personnel";
import { installEntry } from "./install";
import "./desk.css";

export { surprise };

function get<T extends HTMLElement = HTMLElement>(id: string): T {
	const element = document.getElementById(id);
	if (!element) throw new Error(`Missing element ${id}`);
	return element as T;
}
const fmt = (n: number): string =>
	n.toLocaleString("en-US", { maximumFractionDigits: 4 });
const short = (n: number): string =>
	n < 1000000
		? fmt(n)
		: Intl.NumberFormat("en-US", {
				notation: "compact",
				maximumFractionDigits: 2,
			}).format(n);
const price = (n: number): string => fmt(Math.floor(n));
const escapeHtml = (s: string): string =>
	s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const text = (id: string, value: string): void => {
	const el = get(id);
	if (el.textContent !== value) el.textContent = value;
};

const relatedSkills: Record<string, string[]> = {
	Z: ["Z1", "Z2", "Z3", "G1", "G2", "V1", "M1"],
	G: ["G1", "G2", "G3", "Z1", "A1", "M1", "A2"],
	O: ["O1", "O2", "O3", "P1", "P2", "P3", "M1"],
	V: ["V1", "V2", "V3", "Y1", "I1", "M1", "A1", "B1"],
	W: ["W1", "W2", "W3", "N1", "N2", "Q1", "A1", "M1"],
	I: ["I1", "I2", "I3", "Q1", "Y1", "M1", "A1", "B1"],
	Y: ["Y1", "Y2", "Y3", "K1", "K2", "M1", "A1", "B1"],
	K: ["K1", "K2", "K3", "D1", "M1", "A1", "B1", "X1"],
	D: ["D1", "D2", "D3", "E1", "R1", "M1", "A1", "B1"],
	E: ["E1", "E2", "E3", "D1", "D2", "D3"],
	T: ["T1", "T2", "T3", "X1", "X2", "X3", "A1"],
	Q: ["Q1", "Q2", "Q3", "N1", "N2", "A1", "B1"],
	N: ["N1", "N2", "N3", "R2", "R1", "M1", "A1", "B1", "M2"],
	X: ["X1", "X2", "X3", "P1", "L1", "A1", "M1", "B1"],
};
const symbols: Record<string, string> = {
	L1: "filing",
	L2: "belt",
	L3: "ghosts",
	N1: "vortex",
	N2: "ghosts",
	N3: "copies",
	Z1: "calendar",
	Z2: "gears",
	Z3: "vortex",
	G1: "vortex",
	G2: "gears",
	G3: "stamp",
	O1: "office",
	O2: "ghosts",
	O3: "copies",
	V1: "megaphone",
	V2: "copies",
	V3: "office",
	W1: "ghosts",
	W2: "vortex",
	W3: "calendar",
	I1: "megaphone",
	I2: "gears",
	I3: "ghosts",
	Y1: "stamp",
	Y2: "megaphone",
	Y3: "filing",
	K1: "stamp",
	K2: "gears",
	K3: "filing",
	D1: "filing",
	D2: "megaphone",
	D3: "stamp",
	E1: "copies",
	E2: "filing",
	E3: "office",
	T1: "gears",
	T2: "filing",
	T3: "office",
	Q1: "ghosts",
	Q2: "copies",
	Q3: "megaphone",
	X1: "office",
	X2: "gears",
	X3: "belt",
	R1: "filing",
	R2: "copies",
	R3: "megaphone",
	P4: "vortex",
	P1: "stamp",
	P2: "ghosts",
	P3: "office",
	H1: "stamp",
	H2: "gears",
	C1: "megaphone",
	C2: "filing",
	J1: "copies",
	S: "stamp",
	M1: "stamp",
	M2: "copies",
	M3: "megaphone",
	M4: "gears",
	M5: "calendar",
	M6: "vortex",
	A1: "ghosts",
	A2: "gears",
	A3: "belt",
	A4: "calendar",
	A5: "ghosts",
	A6: "vortex",
	B1: "copies",
	B2: "megaphone",
	B3: "filing",
	B4: "calendar",
	B5: "ghosts",
	F1: "calendar",
	F2: "filing",
	F3: "ghosts",
	F4: "copies",
	F5: "office",
	F6: "vortex",
};
const lock =
	'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11V8a6 6 0 1 1 12 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="10" width="18" height="13" rx="2" fill="currentColor"/><path d="M12 15v4" stroke="#151512" stroke-width="3"/></svg>';
const tick =
	'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 6 6L21 5" fill="none" stroke="currentColor" stroke-width="4"/></svg>';
function statusText(item: Skill): string {
	if (item.level === item.maxLevel) return item.maxLevel > 1 ? "Max" : "Filed";
	if (!item.available) return "Locked";
	return item.affordable ? "Ready" : "Not enough souls";
}
function terms(item: Skill): string {
	const level =
		item.maxLevel > 1 ? `Level ${item.level}/${item.maxLevel} · ` : "";
	const cost =
		item.level < item.maxLevel
			? `${item.owned ? "Next " : ""}${fmt(item.price)} souls · `
			: "";
	return level + cost + statusText(item);
}
function tile(
	item: Skill,
	selected: string,
	path: string[],
	full: boolean,
): string {
	const complete = item.level === item.maxLevel;
	const status = complete
		? "owned"
		: item.affordable
			? "ready"
			: item.available
				? "open"
				: "locked";
	const cost = complete ? statusText(item) : fmt(item.price);
	return `<button class="node ${status} ${path.includes(item.id) ? "route" : ""}" data-skill="${item.id}" aria-label="${item.name}, ${terms(item)}" aria-describedby="${full ? "review" : "order"}" aria-current="${selected === item.id}">
    ${full ? `<strong>${item.name}</strong>` : `${icon(symbols[item.id])}<strong>${item.name}</strong>`}
    ${item.maxLevel > 1 ? `<span class="level${item.owned ? " earned" : ""}">${item.level}/${item.maxLevel}</span>` : ""}
    <span class="cost">${cost}</span>${!item.available ? `<i>${complete ? tick : lock}</i>` : ""}
  </button>`;
}
function plot(id: string): [number, number] {
	if (id === "R1") return [-1, 1];
	if (id === "R2") return [-1, 2];
	if (id === "R3") return [-1, 0];
	if (id === "P4") return [7, 0];
	if (id === "P1") return [7, 1];
	if (id === "P2") return [7, 3];
	if (id === "P3") return [7, 2];
	if (id === "H1") return [0, 3];
	if (id === "H2") return [0, 4];
	if (id === "C1") return [0, 0];
	if (id === "C2") return [0, 1];
	if (id === "J1") return [1, 0];
	if (id === "S") return [0, 2];
	const n = Number(id.slice(1));
	if (id.startsWith("F"))
		return [
			[2, 4],
			[4, 4],
			[5, 4],
			[2, 0],
			[4, 0],
			[5, 0],
		][n - 1] as [number, number];
	return [n, id.startsWith("M") ? 1 : id.startsWith("A") ? 3 : 2];
}
function tree(
	map: HTMLElement,
	skills: Skill[],
	selected: string,
	path: string[],
): string {
	const has = (id: string) => Number(skills.some((s) => s.id === id));
	const records = has("R1"),
		nursery = records + has("N1"),
		queue = nursery + has("Q1"),
		it = queue + has("I1"),
		audit = it + has("D1"),
		accounts = audit + has("K1"),
		legal = accounts + has("Y1"),
		press = legal + has("V1"),
		temporal = press + has("Z1"),
		left = temporal + has("G1");
	const mail = 7 + has("P1"),
		field = mail + has("L1");
	const workshop = field + has("X1");
	const suite = workshop + has("T1");
	const heaven = suite + has("E1");
	const parallel = heaven + has("W1");
	const columns = left + parallel + has("O1");
	map.style.setProperty("--columns", String(columns));
	function position(id: string): [number, number] {
		if (id.startsWith("N"))
			return [-nursery, id === "N1" ? 1 : id === "N3" ? 2 : 3];
		if (id.startsWith("I")) return [-it, id === "I3" ? 1 : id === "I1" ? 2 : 3];
		if (id.startsWith("D"))
			return [-audit, id === "D1" ? 2 : id === "D2" ? 1 : 3];
		if (id.startsWith("K"))
			return [-accounts, id === "K1" ? 1 : id === "K3" ? 2 : 3];
		if (id.startsWith("Y"))
			return [-legal, id === "Y3" ? 1 : id === "Y1" ? 2 : 3];
		if (id.startsWith("O"))
			return [parallel, id === "O1" ? 2 : id === "O2" ? 1 : 3];
		if (id.startsWith("Z"))
			return [-temporal, id === "Z1" ? 2 : id === "Z2" ? 1 : 3];
		if (id.startsWith("G"))
			return [-left, id === "G1" ? 2 : id === "G2" ? 1 : 3];
		if (id.startsWith("V") || id.startsWith("W"))
			return [
				id.startsWith("V") ? -press : heaven,
				id.endsWith("1") ? 2 : id.endsWith("2") ? 1 : 3,
			];
		if (id.startsWith("E")) return [suite, Number(id.slice(1))];
		if (id.startsWith("Q")) return [-queue, Number(id.slice(1))];
		if (id.startsWith("T"))
			return [workshop, id === "T3" ? 1 : id === "T1" ? 2 : 3];
		if (id.startsWith("X")) return [field, Number(id.slice(1))];
		if (id.startsWith("L"))
			return [mail, id === "L2" ? 1 : id === "L1" ? 2 : 3];
		return plot(id);
	}
	const edges = skills
		.flatMap((skill) =>
			skill.requires.map((id) => {
				const [a, b] = position(id),
					[x, y] = position(skill.id);
				const highlight = path.includes(skill.id) && path.includes(id);
				const d =
					id === "N1" && skill.id === "P4"
						? `M${a * 100 + 50} 150V96H699V50H750`
						: id === "A2" && skill.id === "P3"
							? "M250 350V302H690V250H750"
							: id === "B2" || (id === "B3" && skill.id === "F6")
								? id === "B2"
									? "M250 250v-46h200v46"
									: "M350 250h20V86h180V50"
								: `M${a * 100 + 50} ${b * 100 + 50} L${x * 100 + 50} ${y * 100 + 50}`;
				return `<path d="${d}" stroke="${highlight ? "#bd3021" : "#151512"}"/>`;
			}),
		)
		.join("");
	return `<svg viewBox="${-100 * left} 0 ${columns * 100} 500" preserveAspectRatio="none" fill="none" stroke-width="3" aria-hidden="true">${edges}</svg>${skills
		.map((s) => {
			const [x, y] = position(s.id);
			return `<div style="grid-area:${y + 1}/${x + 1 + left}">${tile(s, selected, path, true)}</div>`;
		})
		.join("")}`;
}
function bindStamp(actions: Actions): void {
	const stamp = get<HTMLButtonElement>("stamp");
	let held: string | number | null = null;
	function release(): void {
		if (held !== null) actions.release();
		held = null;
	}
	stamp.onpointerdown = (e) => {
		if (e.button !== 0 || held !== null) return;
		stamp.setPointerCapture(e.pointerId);
		held = e.pointerId;
		actions.press();
	};
	stamp.onlostpointercapture = (e) => {
		if (e.pointerId === held) release();
	};
	stamp.onpointerup = stamp.onpointercancel = stamp.onlostpointercapture;
	stamp.oncontextmenu = (e) => e.preventDefault();
	stamp.onclick = (e) => {
		if (e.detail === 0 && held === null) {
			actions.press();
			actions.release();
		}
	};
	window.addEventListener("keydown", (e) => {
		if (
			e.code !== "Space" ||
			document.querySelector("dialog[open]") ||
			e.ctrlKey ||
			e.altKey ||
			e.metaKey
		)
			return;
		if (
			e.target instanceof HTMLButtonElement &&
			e.target !== stamp &&
			e.target.matches(":focus-visible")
		)
			return;
		e.preventDefault();
		if (!e.repeat && held === null) {
			held = "Space";
			actions.press();
		}
	});
	window.addEventListener("keyup", (e) => {
		if (e.code === "Space" && held === "Space") {
			e.preventDefault();
			release();
		}
	});
	window.addEventListener("blur", release);
	document.addEventListener("visibilitychange", release);
}
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
function impact(amount: number, critical: boolean): void {
	const float = document.createElement("b");
	float.textContent = `+${fmt(amount)}`;
	float.classList.toggle("critical", critical);
	get("feedback").append(float);
	float.animate(
		reduced.matches
			? [{ opacity: 1 }, { opacity: 0 }]
			: [
					{ transform: "translateY(75%) scale(.55)", opacity: 0 },
					{
						transform: "translateY(22%) scale(1.16) rotate(-6deg)",
						opacity: 1,
						offset: 0.22,
					},
					{
						transform: "translateY(-25%) rotate(-5deg)",
						opacity: 1,
						offset: 0.67,
					},
					{ transform: "translateY(-96%) rotate(-4deg)", opacity: 0 },
				],
		{ duration: critical ? 790 : 540, easing: "ease-out" },
	).onfinish = () => float.remove();
	if (reduced.matches) return;
	document
		.querySelector(".rubber")
		?.animate(
			[
				{ transform: "translateY(-4%) scale(1.04)" },
				{ transform: "translateY(3%) scale(1.06,.78)", offset: 0.26 },
				{ transform: "translateY(-2%) scale(.98,1.04)", offset: 0.64 },
				{ transform: "none" },
			],
			{ duration: 208, easing: "ease-out" },
		);
	get("wallet").animate(
		[{ transform: "scale(1.16)" }, { transform: "scale(1)" }],
		{ duration: 155 },
	);
}
export function mount(
	actions: Actions,
): (model: Model, event?: Feedback) => void {
	const people = peopleView(actions);
	const nursery = livesView(actions);
	const annex = fieldView(actions);
	const clock = temporalView(actions),
		offices = parallelView(actions),
		furnace = entropyView(actions);
	const pressRoom = pressView(actions),
		paradise = heavenView(actions);
	const board = switchboardView(actions);
	const court = legalView(actions);
	const accounts = accountingView(actions);
	const audit = auditView(actions);
	const suite = executiveView(actions);
	const workshop = maintenanceView(actions);
	const waiting = hellView(actions);
	const mail = mailView(actions);
	let model: Model;
	let uniform: Uniform;
	let linked: Link | null = null;
	let linkOrigin = "";
	let archiveEnd = 0;
	function focusSkill(id: string): void {
		const node = get("contents").querySelector<HTMLButtonElement>(
			`.map [data-skill="${id}"]`,
		);
		if (!node) return;
		node.dataset.chartEntry = "";
		node.focus({ preventScroll: true });
		delete node.dataset.chartEntry;
	}
	function inspectSkill(id: string): void {
		if (!model.skills.some((s) => s.id === id)) return;
		tapped = "";
		preview = id;
		goalChoice = id;
		chart();
		focusSkill(id);
	}

	let manualMusicCue: "automatic" | import("./music").MusicCue = "automatic";
	let selected = "S",
		deskChoice = "",
		tapped = "",
		centered = false,
		preview = "",
		goalChoice = "",
		pinned = "",
		signature = "",
		lastCase = "";
	let noticeTimer: Animation | undefined;
	const dialog = get<HTMLDialogElement>("file");
	const nav = navigation(() => get("contents").scrollTop);
	const lessons = training(
		get("desk-lesson"),
		get("room-lesson"),
		get("tutorial"),
	);

	const skill = (id: string): Skill => {
		const s = model.skills.find((item) => item.id === id);
		if (!s) throw new Error(`Invalid filing ${id}`);
		return s;
	};
	const names = (ids: string[]): string =>
		ids.map((id) => skill(id).name).join(" + ");
	function notify(message: string): void {
		text("notice", message);
		get("notice").hidden = false;
		noticeTimer?.cancel();
		noticeTimer = get("notice").animate([], 3600);
		noticeTimer.onfinish = () => {
			get("notice").hidden = true;
		};
	}
	function order(s: Skill, full = false): string {
		const room = skillRoom(s.id);
		const rates =
			s.level < s.maxLevel && s.preview !== s.effect && (full || s.available)
				? ` · ${s.available ? "" : "With prerequisites "}${s.preview}`
				: "";
		return `<div class="request">
      <h3>${s.name}</h3>
 ${full ? `<button class="visit-room" data-visit="${room.id}" data-target="${s.id}">${room.name} ↗</button>` : ""}
      <p class="terms${s.affordable ? " ready" : ""}">${terms(s)}${tapped === s.id && s.affordable ? " · Tap again to buy" : ""}</p>
      <p>${s.effect}${rates}</p>
      <small>${s.id.startsWith("Z") && !model.temporal.active ? "Inspect the time ledger · " : ""}${s.id.startsWith("G") && !model.entropy.active ? "Inspect the machinery · " : ""}${s.id.startsWith("O") && !model.parallel.active ? "Draft an alternate roster · " : ""}${s.id.startsWith("V") && !model.press.active ? "Publish a statement · " : ""}${s.id.startsWith("W") && !model.heaven.active ? "Welcome residents · " : ""}${s.id.startsWith("I") && !model.it.active ? "Connect a rule on Floor 10 · " : ""}${s.id.startsWith("Y") && !activeLegal(model.legal) ? "Seal a class on Floor 9 · " : ""}${s.id.startsWith("K") && !model.accounting.filed ? "File a budget on Floor 8 · " : ""}${s.id.startsWith("D") && !model.audit.active ? "Answer a Divine Audit finding · " : ""}${s.id.startsWith("E") && !model.executive.active ? "Sign a policy on Floor 7 · " : ""}${s.id.startsWith("T") && !model.maintenance.active ? "Restore the B2 demonstration · " : ""}${s.id.startsWith("Q") && !model.hell.active ? "Route a group in Hell · " : ""}${s.id.startsWith("N") && !model.lives.active ? "Release a soul on Floor 5 · " : ""}${s.id.startsWith("X") && !model.field.active ? "Dispatch your first team · " : ""}${s.id.startsWith("R") && !model.records.active ? "Link two Records exhibits · " : ""}${s.id.startsWith("L") && !model.mail.live ? "File a Mailroom route · " : ""}${s.id.startsWith("P") && !model.staff.active ? "Assign Mabel in Personnel · " : ""}${/^[CJ]/.test(s.id) && !model.appeals.history.length ? "Issue a ruling in Appeals · " : ""}${s.requires.length ? `Requires ${full ? s.requires.map((id) => `<button class="prerequisite" data-inspect="${id}">${skill(id).name}</button>`).join(" + ") : names(s.requires)}` : "No prerequisites"}</small>
    </div>${full && s.level < s.maxLevel ? `<div class="buttons"><button data-pin="${s.id}" title="Press P on a focused skill to pin or unpin" aria-keyshortcuts="P">${pinned === s.id ? "Unpin" : "Pin goal"}</button></div>` : ""}`;
	}
	function renderMini(): void {
		const target = skill((!nav.page && preview) || deskChoice || selected);
		let tier = Number(selected.slice(1)) || 1;
		if (selected[0] === "F") tier = plot(selected)[0];
		tier = Math.min(tier, 5);
		const root =
			tier === 1
				? "S"
				: selected.startsWith("A")
					? `A${tier - 1}`
					: `M${tier - 1}`;
		const ids = [
			root,
			...[tier, tier + 1].flatMap((n) => [
				`M${n}`,
				n === tier && selected.startsWith("F") && selected !== "F6"
					? selected
					: n < 6
						? `B${n}`
						: "F6",
				`A${n}`,
			]),
		];
		if (selected.startsWith("H"))
			ids.splice(
				0,
				7,
				"S",
				"M1",
				selected,
				"A1",
				"M2",
				selected === "H1" ? "H2" : "H1",
				"A2",
			);
		else if (selected === "S" && !centered) {
			ids[2] = "H1";
			ids[5] = "H2";
		}
		if (/^[CJ]/.test(selected))
			ids.splice(
				0,
				7,
				"S",
				"M2",
				selected,
				"A2",
				...["C1", "C2", "J1"].filter((id) => id !== selected),
				"B1",
			);
		if (selected === "P4")
			ids.splice(0, 7, "S", "P1", "P4", "N1", "P2", "P3", "A1");
		else if (selected.startsWith("P"))
			ids.splice(
				0,
				7,
				"S",
				"A1",
				selected,
				"A2",
				...["P1", "P2", "P3"].filter((id) => id !== selected),
				"B1",
			);
		if (selected.startsWith("R")) {
			const related = ["R1", "R2", "R3", "C1", "C2", "M1", "A1", "B1"].filter(
				(id) => id !== selected && model.skills.some((s) => s.id === id),
			);
			ids.splice(0, 7, "S", related[0], selected, ...related.slice(1, 5));
		}
		if (selected.startsWith("L")) {
			const related = ["L1", "L2", "L3", "P2", "A2", "A1", "B1", "M1"].filter(
				(id) => id !== selected && model.skills.some((s) => s.id === id),
			);
			ids.splice(0, 7, "S", related[0], selected, ...related.slice(1, 5));
		}
		const neighbors = relatedSkills[selected[0]];
		if (neighbors) {
			const related = neighbors.filter(
				(id) => id !== selected && model.skills.some((s) => s.id === id),
			);
			ids.splice(0, 7, "S", related[0], selected, ...related.slice(1, 5));
		}
		if (centered) {
			// The seven-node desk grid has a single top node and two rows of three.
			const index = ids.indexOf(selected);
			[ids[2], ids[index]] = [ids[index], ids[2]];
		}
		const route = pinned ? skill(pinned).path : [];
		get("mini").innerHTML =
			`<svg class="lines" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true"><path d="M150 50H50V250M150 50H250V250M50 150H250M50 250H250" fill="none" stroke="currentColor" stroke-width="4"/></svg>${ids.map((id) => tile(skill(id), target.id, route, false)).join("")}`;
		get("order").innerHTML = order(target);
		get("chart").innerHTML = pinned
			? `Goal · ${skill(pinned).name} ↗`
			: "Full org chart ↗";
	}
	function chart(): void {
		const target = pinned ? skill(pinned) : null;
		const route = target?.path || [];
		const pane = get("contents");
		if (!pane.querySelector(".scroll"))
			nav.bindChart(() => bindChart(pane, get));
		get("chart-jumps").innerHTML =
			chartJumps(model, preview || selected) +
			(nav.chartOrigin ? '<button id="return-room">Back</button>' : "");
		get("review").innerHTML = order(skill(preview || selected), true);
		const list = get("chart-route");
		list.hidden = !target;
		const cost = route.reduce((sum, id) => sum + skill(id).price, 0);
		list.innerHTML = target
			? `To file ${target.name} · ${fmt(cost)} souls · ${route.map((id) => `<button data-skill="${id}">${skill(id).name}</button>`).join(" › ")}`
			: "";
		if (target && route.length > 1) {
			if (target.pathReady) {
				list.insertAdjacentHTML(
					"beforeend",
					` <button id="file-path" data-cost="${cost}" ${model.wallet < cost ? "disabled" : ""}>Buy path · ${fmt(cost)} souls</button>`,
				);
			} else list.append(" · Complete the required floor orientations first.");
		}
		const map = get("chart-map");
		map.innerHTML = tree(map, model.skills, preview || selected, route);
		updateShortfalls();
	}
	function updateShortfalls(): void {
		for (const node of document.querySelectorAll<HTMLButtonElement>(
			".node.open",
		)) {
			const cost = node.querySelector<HTMLElement>(".cost");
			if (!cost || !node.dataset.skill) continue;
			const deficit =
				skill(node.dataset.skill).price - Math.floor(model.wallet);
			const label = `Short ${fmt(deficit)}`;
			if (cost.textContent !== label) {
				cost.textContent = label;
				cost.style.setProperty(
					"--cost-size",
					`${Math.min(14, 166 / label.length)}cqw`,
				);
			}
		}
	}
	function departmentOptions(): string {
		const { departments, packages } = model;
		const summary =
			departments.length === 2
				? "Both departments are open. Intake has a 4× base multiplier. Unspent packages stay banked."
				: "Each department costs one package and permanently doubles manual and automatic rates. Open both for 4×.";
		const options = (["Records", "Personnel"] as const).map((name) => {
			const open = departments.includes(name);
			const help = open
				? `${name} is already open. ${departments.length === 2 ? "Both bonuses stay active at 4× manual and automatic rates. Extra packages stay banked." : "Its permanent 2× bonus to manual and automatic rates survives restructuring. No package will be spent."}`
				: !packages
					? `Earn one package by restructuring to open ${name} and permanently double manual and automatic rates.`
					: `Spend one package to open ${name} and permanently double manual and automatic rates now${departments.length ? " to 4×" : ""}. Your shift continues without a reset.`;
			return `<button data-unlock="${name}" aria-disabled="${open || !packages}" aria-describedby="help-${name}">${open ? `${name} open` : `Open ${name}`}</button>
				<p class="department-help" id="help-${name}">${help}</p>`;
		});
		return `<h3>Departments · ${fmt(packages)} package${packages === 1 ? "" : "s"}</h3>
			<div class="buttons departments">${options.join("")}<p class="department-help" id="help-departments">${summary}</p></div>
${departments.length === 2 ? `<section class="funding"><h3>Permanent funding</h3><p>Spend one package to add 25 percentage points to one Intake bonus. Repeat as often as you like. Funding cannot be moved.</p><div class="buttons">${(["stamp", "auto"] as const).map((id) => `<button data-fund="${id}" ${packages ? "" : "disabled"}>${id === "stamp" ? "Stamping" : "Automation"}<br>+${model.funding[id] * 25}% → +${(model.funding[id] + 1) * 25}%</button>`).join("")}</div></section>` : ""}`;
	}
	function shift(): string {
		if (nav.page === "achievements") {
			const rows = model.achievements();
			const groups: Record<string, typeof rows> = {};
			for (const row of rows) {
				groups[row.group] ??= [];
				groups[row.group].push(row);
			}
			return `<div class="report ledger"><div class="buttons"><button data-floor="shift">Back to Shift</button><strong>${rows.filter((row) => row.earned).length} / ${rows.length} earned</strong></div>
 ${Object.entries(groups)
		.map(
			([group, items]) =>
				`<section><h3>${group} · ${items.filter((row) => row.earned).length}/${items.length}</h3>${items.map((row) => `<article><div><strong>${escapeHtml(row.name)}</strong><p>${escapeHtml(row.goal)}</p></div><span class="${row.earned ? "earned" : "locked"}">${row.earned ? "Earned" : "Locked"}</span></article>`).join("")}</section>`,
		)
		.join("")}</div>`;
		}
		const { title, packages, payout, departments, skills, lastShift } = model;
		const permanent = skills.filter(
			(s) => s.owned && ["F4", "F5", "F6"].includes(s.id),
		);
		const inherited = permanent.length
			? ["S", "M1", "A1", "B1", "A2"].slice(0, 2 * permanent.length - 1)
			: [];
		const preserved = permanent.map((s) => s.id).concat(inherited);
		const lost = skills.filter((s) => s.owned && !preserved.includes(s.id));
		if (nav.page === "archive") {
			if (title === "Unpaid Intern" && model.gross < 1000)
				return '<div class="records">The archive opens at 1,000 gross souls.</div>';
			const casebook = model.departments.includes("Records")
				? '<button data-floor="records">Casebook</button>'
				: "";
			if (!archiveEnd)
				return `<div class="records">No forms filed yet.<div class="buttons">${casebook}</div></div>`;
			const from = Math.max(0, archiveEnd - 25);
			const entries = Array.from({ length: archiveEnd - from }, (_, offset) => {
				const file = archiveEnd - offset - 1;
				const c = model.archive.at(file);
				return `<article><div class="mugshot" aria-hidden="true">${portrait(c)}</div><div><h3>${escapeHtml(c.name)}</h3><p>${escapeHtml(c.cause)}</p><q>${escapeHtml(c.last)}</q>${model.archive.link(file) ? `<button class="previous" data-prior="${file}">Prior file ↗</button>` : ""}</div></article>`;
			});
			return `<div class="records"><div class="buttons">${casebook}<button id="newer" ${archiveEnd >= model.archive.length ? "disabled" : ""}>Newer</button><button id="older" ${from ? "" : "disabled"}>Older</button></div><p>Files ${fmt(from + 1)}–${fmt(archiveEnd)}</p>${entries.join("")}</div>`;
		}
		if (nav.page === "new-game")
			return (
				'<div class="report restart"><h3>Erase this game?</h3><p>Starting over permanently replaces this browser’s save. You lose all souls, skills, promotions, cases, packages, departments, staff, posters and office rewards.</p><p>Visor, mug and audio settings stay. ' +
				(actions.cloud?.connected()
					? "The new game will also replace your linked cloud save on sync."
					: "This cannot be undone.") +
				'</p><p id="restart-error" role="alert" hidden>Could not save a new game. Your current game is unchanged.</p><div class="buttons"><button id="cancel-new-game">Keep playing</button><button class="danger" id="confirm-new-game">Erase and start over</button></div></div>'
			);
		const offer = `<h3>Corporate restructuring</h3><p>Receive ${payout} severance package${payout === 1 ? "" : "s"}. Next threshold · ${fmt(250000 * 4 ** payout)} gross souls.</p>
      <p>Keep your archive, title, settings, packages, departments, staff, posters, casebook, Mailroom layouts, office, discoveries, expeditions, repairs, budgets, Legal dockets, press history, Heaven assignments and B4 evidence. Audit findings, endings and your first signed policy stay. Other policies expire. IT keeps its first rule and pending tickets. The second line and hold bonus clear. The time ledger clears and retired systems return to service. Alternate staffing drafts stay. Waiting tickets keep their time. Excess seats and tools are released. ${preserved.length ? `Start with ${names(preserved)} at level 1.` : ""} All extra levels are lost.</p>
      ${model.staff.trainee ? `<p>${candidates[model.staff.trainee].name} keeps double counter output next shift.</p>` : ""}<p class="wallet-loss">Wallet lost <span id="loss"></span> souls</p>
      <p class="other-losses">You also lose gross earnings, stamp count and ${lost.length ? lost.map((s) => s.name).join(", ") : "all temporary upgrades"}.</p>`;
		if (nav.page === "confirm")
			return `<div class="report">${offer}<div class="buttons"><button id="cancel">Keep playing</button><button class="danger" id="confirm">Confirm restructuring</button></div></div>`;
		const musicOptions = [
			["automatic", "Automatic"],
			["records", "04 · Records"],
			["chart", "05 · Org chart"],
			["elevator", "08 · Elevator"],
			["appeals", "09 · Appeals"],
			["personnel", "10 · Personnel"],
			["private-office", "11 · Private Office"],
			["mailroom", "12 · Mailroom"],
			["reincarnation", "13 · Reincarnation"],
			["field-operations", "14 · Field Operations"],
			["maintenance", "15 · Maintenance"],
			["hell", "16 · Hell"],
			["unlisted", "17 · Unlisted Floor"],
			["divine-audit", "18 · Divine Audit"],
			["executive-suite", "19 · Executive Suite"],
		] as const;
		return `<div class="report"><h3>${title}</h3><p id="stats"></p><p id="income"></p><div class="buttons"><button data-floor="achievements">Achievements</button></div><div id="pending-work">${pendingWork(model)}</div>${lessons.settings()}<div class="audio-settings">
    <div class="buttons"><button id="shift-sound"></button><button id="shift-music"></button></div>
    <label>Soundtrack <select id="music-room">${musicOptions.map(([value, label]) => `<option value="${value}"${manualMusicCue === value ? " selected" : ""}>${label}</option>`).join("")}</select></label><small id="audio-note">Sound is the master switch for music and effects.</small></div>
    ${actions.cloud ? `<section id="cloud" aria-label="Cloud saves">${actions.cloud.panel()}</section>` : ""}
    <div class="buttons"><button id="uniform">Visor &amp; mug</button><button id="posters">Posters · ${posters[model.posters.hung].name}</button></div>${installEntry()}
    ${lastShift ? `<p>Last shift · ${fmt(lastShift.manual)} manual and ${fmt(lastShift.auto)} automatic${lastShift.mail ? ` (including ${fmt(lastShift.mail)} Mailroom)` : ""}${lastShift.press ? ` · ${price(lastShift.press)} PR` : ""}${lastShift.heaven ? ` · ${price(lastShift.heaven)} Heaven` : ""}${lastShift.it ? ` · ${price(lastShift.it)} IT` : ""}${lastShift.legal ? ` · ${price(lastShift.legal)} Legal` : ""}${lastShift.accounting ? ` · ${price(lastShift.accounting)} Accounting` : ""}${lastShift.repairs ? ` · ${price(lastShift.repairs)} repairs` : ""}${lastShift.hell ? ` · ${price(lastShift.hell)} Hell` : ""}${lastShift.field ? ` · ${price(lastShift.field)} Field` : ""}${lastShift.records ? ` · ${price(lastShift.records)} Records` : ""}${lastShift.appeals ? ` · ${fmt(lastShift.appeals)} Appeals` : ""}</p>` : ""}
    ${
			model.gross >= 50000 || packages || departments.length
				? `${offer}${payout ? '<button id="reset">Review restructuring</button>' : ""}
    ${departmentOptions()}`
				: ""
		}
    <div class="buttons restart"><button class="danger" id="new-game">New game</button></div></div>`;
	}
	function elevatorPage(): string {
		const a = model.appeals;
		const supervisor = model.skills.some((s) => s.id === "T1");
		const result = model.executive.ending
			? resolutions[model.executive.ending]
			: null;
		const pressOpen = model.skills.some((s) => s.id === "V1");
		const itOpen = model.skills.some((s) => s.id === "I1");
		const legalOpen = model.skills.some((s) => s.id === "Y1");
		const budgeting = model.skills.some((s) => s.id === "K1");
		const management = model.skills.some((s) => s.id === "E1");
		return `<div class="directory"><h3>Department directory</h3><p>Passenger lift · Capacity 8 souls</p>
 <button data-floor="entropy" ${supervisor ? "" : "disabled"}><b>15</b><strong>Entropy</strong><small>${supervisor ? (model.entropy.retired.length ? `${model.entropy.retired.length} retired` : "Inspect machinery") : "Acting Supervisor"}</small></button>
 <button data-room="parallel" data-floor="${model.departments.includes("Personnel") ? "parallel" : "shift"}"><b>14</b><strong>Parallel Offices</strong><small>${model.departments.includes("Personnel") ? "Compare rosters" : "Open Personnel"}</small></button>
 <button data-floor="temporal" ${supervisor ? "" : "disabled"}><b>13</b><strong>Temporal Affairs</strong><small>${supervisor ? (model.temporal.used ? "Collected" : model.temporal.armed ? "Armed" : "Inspect time") : "Acting Supervisor"}</small></button>
 <button data-room="heaven" data-floor="${model.departments.length ? "heaven" : "shift"}"><b>12</b><strong>Heaven</strong><small>${model.departments.length ? (model.heaven.active ? "Review arrivals" : "Match amenities") : "Open Records or Personnel"}</small></button>
 <button data-floor="press" ${pressOpen ? "" : "disabled"}><b>11</b><strong>Public Relations</strong><small>${pressOpen ? (model.press.active ? "News desk" : "Draft a statement") : "Senior Reaper · 10,000 gross"}</small></button>
 <button data-floor="it" ${itOpen ? "" : "disabled"}><b>10</b><strong>IT</strong><small>${itOpen ? (model.it.rules.length ? `Live rules · ${model.it.rules.length}` : "Connect a rule") : "Senior Reaper · 10,000 gross"}</small></button>
 <button data-floor="legal" ${legalOpen ? "" : "disabled"}><b>9</b><strong>Legal</strong><small>${legalOpen ? (model.legal.sealed.length === 3 ? "Docket closed" : `Class actions · ${3 - model.legal.sealed.length} open`) : "Senior Reaper · 10,000 gross"}</small></button>
 <button data-floor="accounting" ${budgeting ? "" : "disabled"}><b>8</b><strong>Accounting</strong><small>${budgeting ? (model.accounting.filed ? `Requests · ${model.accounting.completed}/${requests.length}` : "File a budget") : "Senior Reaper · 10,000 gross"}</small></button>
 <button data-floor="executive-suite" ${management ? "" : "disabled"}><b>7</b><strong>Executive Suite</strong><small>${management ? (result ? result.label : model.mystery.directive ? "Final hearing ready" : "Set policies") : supervisor ? "Own Records and Personnel" : "Acting Supervisor + both departments"}</small></button>
 <button data-floor="divine-audit" ${supervisor ? "" : "disabled"}><b>6</b><strong>Divine Audit</strong><small>${supervisor ? (model.audit.active ? `Commendations · ${model.audit.commendations}` : "Review a finding") : "Acting Supervisor · 50,000 gross"}</small></button>
 <button data-room="reincarnation" data-floor="${model.departments.length ? "reincarnation" : "shift"}"><b>5</b><strong>Reincarnation</strong><small>${model.departments.length ? (model.lives.active ? `${model.lives.discoveries.length} discoveries` : "Release a soul") : "Open Records or Personnel"}</small></button>
 <button data-floor="appeals" ${a.unlocked ? "" : "disabled"}><b>4</b><strong>Appeals</strong><small>${a.unlocked ? (a.history.length ? "Hear next case" : "Issue your first ruling") : "Junior Reaper · 1,000 gross"}</small></button>
 <button data-room="personnel" data-floor="${model.departments.includes("Personnel") ? "personnel" : "shift"}"><b>3</b><strong>Personnel</strong><small>${model.departments.includes("Personnel") ? (model.staff.active ? "Manage staff" : "Assign Mabel") : "Shift · 1 Severance Package"}</small></button>
 <button data-room="records" data-floor="${model.departments.includes("Records") ? "records" : "shift"}"><b>2</b><strong>Records</strong><small>${model.departments.includes("Records") ? `Casebook · ${model.records.solved}/3` : "Shift · 1 Severance Package"}</small></button>
 <button data-floor="intake"><b>1</b><strong>Intake</strong><small>Return to desk</small></button>
 <button data-floor="mailroom" ${model.skills.some((s) => s.id === "L1") ? "" : "disabled"}><b>B1</b><strong>Mailroom</strong><small>${model.mail.live ? `+${fmt(model.mailRate)} souls/sec` : model.skills.some((s) => s.id === "L1") ? "Connect the chute" : "Senior Reaper · 10,000 gross"}</small></button>
 <button data-floor="maintenance" ${supervisor ? "" : "disabled"}><b>B2</b><strong>Maintenance</strong><small>${supervisor ? (model.maintenance.elevator ? "Lift online" : model.maintenance.active ? "Repair the lift" : "Restore machinery") : "Acting Supervisor · 50,000 gross"}</small></button>
 <button data-room="hell" data-floor="${model.departments.length ? "hell" : "shift"}"><b>B3</b><strong>Hell</strong><small>${model.departments.length ? "Route complaints" : "Open Records or Personnel"}</small></button>
 ${accessB4(model) ? `<button data-floor="unlisted"><b>B4</b><strong>${result ? result.label : "Unlisted floor"}</strong><small>${model.mystery.directive ? "Directive recovered" : "Investigate night shift"}</small></button>` : a.unlocked ? '<button data-floor="leads"><b>?</b><strong>Missing stop</strong><small>Follow the evidence</small></button>' : ""}
 <button data-floor="field-operations" ${model.skills.some((s) => s.id === "X1") ? "" : "disabled"}><b>↗</b><strong>Field Operations</strong><small>${model.reports ? `Reports ready · ${model.reports}` : model.skills.some((s) => s.id === "X1") ? "Annex · Dispatch" : "Senior Reaper · 10,000 gross"}</small></button>
 <button data-floor="private-office" ${a.unlocked ? "" : "disabled"}><b>★</b><strong>Private office</strong><small>${a.unlocked ? `${model.trophies.length} collectibles` : "Junior Reaper · 1,000 gross"}</small></button>
 <p>${result ? result.line : "Gary · “Someone has appealed your decision. Apparently we have a process for that.”"}</p></div>`;
	}
	function appealsPage(): string {
		const a = model.appeals,
			p = a.active;
		const files = a.history
			.slice()
			.reverse()
			.map(
				(
					r,
				) => `<article><div><h3>${escapeHtml(r.caseId.replaceAll("-", " "))}</h3><p>${escapeHtml(r.outcome.replaceAll("-", " "))} · +${fmt(r.award)} souls</p></div>
 ${r.returned ? "Referred" : a.returnToSender && !a.pending ? `<div class="referral"><div class="buttons"><button aria-describedby="referral-${r.index}" data-return="${escapeHtml(r.caseId)}" data-testid="return-to-sender">Return to Sender</button><button class="referral-info" aria-label="About Return to Sender" aria-describedby="referral-${r.index}">?</button></div><p role="tooltip" id="referral-${r.index}">Queues this case after the current Intake file. Stamp the amended copy for one extra normal stamp payout. Once per case.</p></div>` : ""}</article>`,
			)
			.join("");
		return `<div class="appeals" data-testid="appeals-floor">
 <div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Petition ${fmt(a.history.length + 1)}</span><button data-floor="chart">Org chart ↗</button></div>
 ${a.callback ? `<p class="callback">${escapeHtml(a.callback)}</p>` : ""}
 ${a.amended ? '<p class="callback">The amended certificate is ready at Intake.</p>' : a.pending ? '<p class="callback">Amendment pending. Stamp the current file, then the amended certificate for a bonus.</p>' : ""}
 <article class="petition" data-testid="petition">
 <div class="mugshot" aria-hidden="true">${portrait({ name: p.name, cause: p.cause, last: "" })}</div>
 <h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.cause)}</p>
 <ul>${p.evidence.map((e) => `<li>${escapeHtml(e)}</li>`).join("")}</ul>
 ${a.answer ? `<p class="callback">${escapeHtml(a.answer)}</p>` : a.rightOfReply ? '<button data-appeal-action="question" data-testid="question">Question witness ↗</button>' : ""}
 <div class="rulings">${p.outcomes.map((o) => `<button data-ruling="${o.id}" data-testid="ruling-${o.id}"><strong>${escapeHtml(o.label)}</strong><small>${escapeHtml(o.consequence)}</small><b>+${fmt(o.award)} souls</b></button>`).join("")}</div>
 <div class="buttons"><button data-appeal-action="set-aside">Set aside</button>
 ${a.precedentBinder && a.precedent ? `<button data-appeal-action="reuse" data-testid="reuse">Apply precedent · ${escapeHtml(a.precedent)}</button>` : ""}</div></article>
 ${a.history.length ? `<div class="buttons"><button data-floor="${accessB4(model) ? "unlisted" : "leads"}">Gary’s carbon copy · ${accessB4(model) ? "Visit B4" : "Trace routing stamp"}</button></div>` : ""}
 <section class="appeal-skills"><h3>Appeals requisitions · ${a.history.length ? "Shared soul balance" : "Issue a ruling to unlock"}</h3>
 ${[
		"C1",
		"C2",
		"J1",
		...(model.skills.some((s) => s.id === "R3") ? ["R3"] : []),
 ]
		.map((id) => {
			const s = skill(id);
			return `<article><strong>${s.name}</strong><p>${s.effect}</p>${s.requires.length ? `<small>Requires ${names(s.requires)}</small>` : ""}<div class="buttons"><button data-appeal-buy="${id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : s.affordable ? `Buy · ${fmt(s.price)}` : `${fmt(s.price)} souls`}</button></div></article>`;
		})
		.join("")}
 </section>${files ? `<section class="records"><h3>Case history</h3>${files}</section>` : ""}</div>`;
	}
	function refresh(): void {
		if (!nav.page) return;
		if (nav.page === "prior" && linked) {
			get("contents").innerHTML =
				`<section class="report previous-file"><h3>${escapeHtml(linked.name)}</h3><ul>${linked.details.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul><div class="buttons"><button data-floor="${linkOrigin}">${linkOrigin === "archive" ? "Back to archive" : "Return to Intake"}</button></div></section>`;
		} else if (nav.page === "entropy")
			get("contents").innerHTML = furnace.render(model);
		else if (nav.page === "temporal")
			get("contents").innerHTML = clock.render(model);
		else if (nav.page === "parallel")
			get("contents").innerHTML = offices.render(model);
		else if (nav.page === "press")
			get("contents").innerHTML = pressRoom.render(model);
		else if (nav.page === "heaven")
			get("contents").innerHTML = paradise.render(model);
		else if (nav.page === "it") get("contents").innerHTML = board.render(model);
		else if (nav.page === "legal")
			get("contents").innerHTML = court.render(model);
		else if (nav.page === "accounting")
			get("contents").innerHTML = accounts.render(model);
		else if (nav.page === "divine-audit")
			get("contents").innerHTML = audit.render(model);
		else if (nav.page === "executive-suite")
			get("contents").innerHTML = suite.render(model);
		else if (nav.page === "maintenance")
			get("contents").innerHTML = workshop.render(model);
		else if (nav.page === "hell") {
			get("contents").innerHTML = waiting.render(model);
			waiting.tick(model);
		} else if (nav.page === "leads") get("contents").innerHTML = leads(model);
		else if (nav.page === "unlisted")
			get("contents").innerHTML = unlisted(model);
		else if (nav.page === "reincarnation")
			get("contents").innerHTML = nursery.render(model);
		else if (nav.page === "field-operations")
			get("contents").innerHTML = annex.render(model);
		else if (nav.page === "records")
			get("contents").innerHTML = recordsPage(model);
		else if (nav.page === "mailroom")
			get("contents").innerHTML = mail.render(model);
		else if (nav.page === "uniform")
			get("contents").innerHTML = uniformForm(uniform);
		else if (nav.page === "posters") get("contents").innerHTML = gallery(model);
		else if (nav.page === "elevator")
			get("contents").innerHTML = lift(elevatorPage(), model);
		else if (nav.page === "personnel")
			get("contents").innerHTML = people.roster(model);
		else if (nav.page === "private-office")
			get("contents").innerHTML = people.office(model);
		else if (nav.page === "chart") chart();
		else if (nav.page === "appeals") get("contents").innerHTML = appealsPage();
		else {
			const department =
				document.activeElement instanceof HTMLElement
					? document.activeElement.dataset.unlock
					: undefined;
			get("contents").innerHTML = shift();
			if (department)
				get("contents")
					.querySelector<HTMLButtonElement>(`[data-unlock="${department}"]`)
					?.focus({ preventScroll: true });
		}
		const strip = hostStrip(nav.page, model);
		if (strip) {
			const pane = get("contents");
			const banner = pane.querySelector(".floor-banner");
			const needsChart = !pane.querySelector('[data-floor="chart"]');
			const needsLift = !pane.querySelector('[data-floor="elevator"]');
			const shortcuts = `<div class="room-links"><span id="room-production"></span>${needsLift ? '<button data-floor="elevator">Elevator</button>' : ""}${needsChart ? '<button data-floor="chart">Org chart</button>' : ""}</div>`;
			if (banner) banner.insertAdjacentHTML("afterend", strip + shortcuts);
			else pane.insertAdjacentHTML("afterbegin", strip + shortcuts);
		}
		updateNumbers();
	}
	function open(name: string): void {
		const { entry, returning } = nav.arrive(name, pinned || selected);
		if (!returning && name === "parallel") offices.begin();
		if (!returning && name === "executive-suite") suite.begin();
		tapped = "";
		preview = entry;
		goalChoice = "";
		actions.release();
		actions.roomTone(name);
		if (!returning && nav.page === "mailroom") mail.begin();
		if (nav.page === "uniform") uniform = { ...model.uniform };
		if (
			!returning &&
			(nav.page === "private-office" || nav.page === "personnel")
		)
			people.begin(model);
		if (manualMusicCue === "automatic")
			actions.musicCue(
				name === "divine-audit" ||
					name === "executive-suite" ||
					name === "maintenance" ||
					name === "hell" ||
					name === "unlisted" ||
					name === "reincarnation" ||
					name === "field-operations" ||
					name === "records" ||
					name === "mailroom" ||
					name === "personnel" ||
					name === "private-office" ||
					name === "appeals" ||
					name === "elevator"
					? name
					: name === "temporal"
						? "unlisted"
						: name === "entropy"
							? "maintenance"
							: name === "parallel" || name === "press"
								? "personnel"
								: name === "heaven"
									? "reincarnation"
									: name === "it"
										? "hell"
										: name === "legal"
											? "appeals"
											: name === "prior" ||
													name === "accounting" ||
													name === "archive"
												? "records"
												: name === "chart"
													? "chart"
													: "desk",
			);
		dialog.className = name === "records" ? "investigation-room" : name;
		const titles: Record<string, string> = {
			prior: linked?.title ?? "Prior file",
			entropy: "Entropy · 15",
			temporal: "Temporal · 13",
			parallel: "Parallel · 14",
			press: "Public Relations · 11",
			heaven: "Heaven · 12",
			it: "IT · Floor 10",
			legal: "Legal · 9",
			accounting: "Accounting · 8",
			"divine-audit": "Divine Audit · 6",
			"executive-suite": "Executive · 7",
			maintenance: "Maintenance · B2",
			hell: "Hell · B3",
			leads: "Casebook",
			unlisted: "Unlisted · B4",
			reincarnation: "Reincarnation · Floor 5",
			"field-operations": "Field Operations",
			records: "Records · Floor 2",
			mailroom: "Mailroom · B1",
			uniform: "Visor & mug",
			posters: "Motivational posters",
			"new-game": "New game",
			personnel: "Personnel · Floor 3",
			"private-office": "Private office",
			chart: model.appeals.unlocked
				? "Department · Org chart"
				: "Intake · Org chart",
			archive: "Case archive",
			achievements: "Achievements",
			appeals: "Appeals · Floor 4",
			elevator: "Elevator",
		};
		text("heading", titles[name] ?? "Shift report");
		lessons.visit(name, roomEntries[name], model);
		refresh();
		if (!dialog.open) dialog.showModal();
		if (entry) focusSkill(entry);
		else if (returning)
			get("contents")
				.querySelector<HTMLButtonElement>('[data-floor="chart"]')
				?.focus({ preventScroll: true });
		get("contents").scrollTop = nav.scrollFor(name);
	}
	function audioButtons(prefix: string): void {
		text(`${prefix}sound`, model.sound ? "Sound on" : "Sound off");
		text(`${prefix}music`, model.music ? "Music on" : "Music off");
		get(`${prefix}sound`).setAttribute("aria-pressed", String(model.sound));
		get(`${prefix}music`).setAttribute("aria-pressed", String(model.music));
	}
	function updateNumbers(): void {
		if (nav.page === "temporal") clock.tick(model);
		if (nav.page === "it") board.tick(model);
		if (
			(nav.page === "it" || nav.page === "hell") &&
			document.getElementById("hold-status")
		)
			text("hold-status", holdStatus(model));
		if (nav.page === "hell") waiting.tick(model);
		if (nav.page === "field-operations") annex.tick(model);
		if (document.getElementById("room-production"))
			text(
				"room-production",
				`+${short(model.manual)} / stamp · +${short(model.auto)} / sec`,
			);
		const wallet = Math.floor(model.wallet);
		const equip = document.querySelector<HTMLButtonElement>("#equip");
		if (equip) equip.disabled = wallet < Number(equip.dataset.cost);
		if (nav.page === "mailroom") {
			const apply = get<HTMLButtonElement>("apply-mail");
			const missing = Number(apply.dataset.cost) - wallet;
			apply.disabled = apply.dataset.ready !== "true" || missing > 0;
			text("mail-short", missing > 0 ? ` · Short ${fmt(missing)} souls` : "");
		}
		const batch = document.getElementById(
			"file-path",
		) as HTMLButtonElement | null;
		if (batch) batch.disabled = wallet < Number(batch.dataset.cost);
		const value = short(wallet);
		text("wallet", value);
		get("wallet").style.fontSize = `${Math.min(10.3, 46 / value.length)}cqw`;
		const total = short(model.auto + model.stampRate);
		text("rate", `+${total} / sec`);
		get("rate").title =
			`${short(model.auto)} automatic + ${short(model.stampRate)} from stamps (last 5 seconds)`;
		get("rate").style.fontSize = `${Math.min(7.5, 62 / (6 + total.length))}cqw`;
		text("balance", `${price(wallet)} souls`);
		if (get("contents").querySelector("#loss")) text("loss", price(wallet));
		if (nav.page === "shift" && document.getElementById("stats")) {
			audioButtons("shift-");
			text(
				"audio-note",
				model.sound
					? "Sound controls all audio. Music controls the soundtrack."
					: "All audio muted. Turn Sound on to hear music and effects.",
			);
			text(
				"stats",
				`${price(model.gross)} gross souls · ${fmt(model.stamps)} stamps · Next goal ${fmt(model.nextGoal)}`,
			);
			text(
				"income",
				`This shift · ${price(model.manualEarned)} manual and ${price(model.autoEarned)} automatic${model.mailEarned ? ` (including ${price(model.mailEarned)} Mailroom)` : ""}${model.pressEarned ? ` · ${price(model.pressEarned)} PR` : ""}${model.heavenEarned ? ` · ${price(model.heavenEarned)} Heaven` : ""}${model.itEarned ? ` · ${price(model.itEarned)} IT` : ""}${model.legalEarned ? ` · ${price(model.legalEarned)} Legal` : ""}${model.accountingEarned ? ` · ${price(model.accountingEarned)} Accounting` : ""}${model.repairEarned ? ` · ${price(model.repairEarned)} repairs` : ""}${model.hellEarned ? ` · ${price(model.hellEarned)} Hell` : ""}${model.fieldEarned ? ` · ${price(model.fieldEarned)} Field` : ""}${model.recordsEarned ? ` · ${price(model.recordsEarned)} Records` : ""}${model.appealEarned ? ` · ${price(model.appealEarned)} Appeals` : ""}`,
			);
		}
	}
	function render(modelNow: Model, event?: Feedback): void {
		if (
			model &&
			((modelNow.title === "Unpaid Intern" && model.title !== modelNow.title) ||
				event?.type === "new-game")
		) {
			nav.reset();
			dialog.close();
			get("contents").replaceChildren();
			selected = "S";
			deskChoice = "";
			centered = false;
			preview = goalChoice = pinned = signature = lastCase = "";
			manualMusicCue = "automatic";
			archiveEnd = 0;
			noticeTimer?.cancel();
			get("notice").hidden = true;
			get("feedback").replaceChildren();
		}
		const previousTitle = model?.title;
		const previousWallet = Math.floor(model?.wallet);
		const acquiredDesk = model?.blocked && !modelNow.blocked;
		if (acquiredDesk) signature = "";
		model = modelNow;
		lessons.update(model, event);
		applyUniform(model.uniform);
		hangPoster(get("wall-poster"), model.posters.hung);
		if (event?.type === "welcome") open("uniform");
		if (
			event?.type !== "new-game" &&
			!acquiredDesk &&
			previousTitle &&
			previousTitle !== model.title
		) {
			actions.musicCue("promotion");
			notify(`Promotion granted · ${model.title}`);
		}
		get("blocked").hidden = !model.blocked;
		if (model.blocked)
			text(
				"blocked",
				document.hidden || !document.hasFocus()
					? "Shift paused · Return to this window to resume."
					: "This desk is open in another tab. Close that tab to resume here.",
			);
		updateNumbers();
		get("elevator").classList.toggle(
			"invited",
			model.reports > 0 ||
				(model.appeals.unlocked && !model.appeals.history.length),
		);
		text("elevator", model.reports ? `Reports · ${model.reports}` : "Elevator");
		get("linked-case").hidden = !model.returning && !model.appeals.amended;
		if (event?.type === "stamp" && model.appeals.amended) {
			noticeTimer?.cancel();
			get("notice").hidden = true;
		}
		const current = model.current;
		if (current.name + current.cause !== lastCase) {
			lastCase = current.name + current.cause;
			get("portrait").innerHTML = portrait(current);
			text(
				"name",
				current.animal || current.form
					? current.name.replace(" the ", "\nthe ")
					: current.name,
			);
			const max = Math.max(
				...current.name.split(" ").map((word) => word.length),
			);
			get("name").style.fontSize =
				`calc(${current.animal || current.form ? 38 : Math.min(52, 430 / max)} * var(--u))`;
			const cause = `${current.form ? "RETURNED" : "CAUSE"}: ${current.cause}`;
			text("cause", cause);
			get("cause").style.fontSize =
				`calc(${Math.min(53, 1010 / cause.length)} * var(--u))`;
		}
		const amount =
			(model.stamps % 5 === 4 ? model.fifth : model.manual) +
			(model.appeals.amended ? model.manual : 0) +
			model.batchBonus * model.manual +
			(model.returning?.bonus ?? 0) +
			holdBonus(model.it) +
			(model.temporal.armed ? Math.floor(timeBonus(model.temporal)) : 0);
		const label = `+${fmt(amount)} soul${amount === 1 ? "" : "s"}`;
		text("earn", label);
		get("earn").style.fontSize =
			`calc(${Math.min(47, 459 / label.length)} * var(--u))`;
		get("dots").hidden = model.fifth === model.manual;
		text(
			"dots",
			`${"●".repeat(model.stamps % 5) + "○".repeat(4 - (model.stamps % 5))}  5th bonus`,
		);
		get("intern").hidden = model.auto === 0;
		text(
			"shift",
			model.packages
				? `Shift · ${fmt(model.packages)} package${model.packages === 1 ? "" : "s"}`
				: model.payout
					? `Restructure · ${model.payout}`
					: `${model.title} · Shift`,
		);
		text(
			"stamp-hint",
			holdBonus(model.it)
				? `Direct stamp · +${holdBonus(model.it)} on hold`
				: model.holdRate
					? `Hold stamp or Space · ${model.holdRate} stamps/sec`
					: "Unlock holding with Steady Hand",
		);
		audioButtons("");
		get("stop-repeat").hidden = !model.repeat;
		const repeat = get("repeat");
		const repeatOpen = skill("A2").owned;
		text(
			"repeat",
			repeatOpen
				? model.repeat
					? "Repeat on"
					: "Repeat off"
				: "Repeat locked",
		);
		repeat.setAttribute("aria-disabled", String(!repeatOpen));
		if (repeatOpen) repeat.removeAttribute("aria-description");
		else repeat.setAttribute("aria-description", "Unlock with Auto-Stamp");

		get("repeat").setAttribute("aria-pressed", String(model.repeat));
		if (event?.type === "stamp") impact(event.amount, event.critical);
		if (event?.type === "notice") notify(event.text);
		if (event?.type === "buy" && event.id === pinned) pinned = "";
		if (event?.type === "buy") {
			preview = goalChoice = "";
		}
		const key = [
			centered,
			selected,
			pinned,
			model.title,
			model.packages,
			model.payout,
			model.departments.join(),
			[...model.field.jobs].map((j) => j.stage).join(),
			model.reports,
			model.hiddenHosts.join(),
			model.plainLift,
			model.decor.furniture,
			model.decor.lighting,
			model.decor.window,
			model.temporal.active,
			model.temporal.used,
			model.temporal.armed,
			model.entropy.active,
			model.entropy.retired.join(),
			model.parallel.active,
			model.press.active,
			model.heaven.active,
			model.it.active,
			model.it.rules.length,
			model.legal.number,
			model.legal.sealed.length,
			model.accounting.completed,
			!!model.accounting.filed,
			model.audit.active,
			model.audit.commendations,
			model.executive.active,
			model.executive.signed.join(),
			model.executive.ending,
			model.maintenance.active,
			model.maintenance.elevator,
			model.hell.active,
			nav.page === "shift" && model.hell.windows.includes(0),
			model.mystery.reading,
			model.field.active,
			model.lives.active,
			model.lives.discoveries.length,
			model.lives.pending?.name,
			model.returning?.name,
			model.records.solved,
			model.records.review,
			model.records.linked.join(),
			model.records.selected,
			model.records.feedback,
			model.records.hint,
			model.records.cited,
			model.mailRate,
			model.cover,
			model.posters.hung,
			nav.page === "posters"
				? posterIds
						.map((id) => Number(model.wallet >= posters[id].price))
						.join("")
				: "",
			model.staff.remembered,
			model.staff.trainee,
			model.staff.active,
			model.staff.hired.join(),
			Object.entries(model.staff.posts).join(),
			model.staff.shelf.join(),
			model.trophies.join(),
			nav.page === "personnel"
				? Object.values(candidates)
						.map((person) => Number(model.wallet >= person.price))
						.join("")
				: "",
			model.appeals.unlocked,
			model.appeals.active.id,
			model.appeals.answer,
			model.appeals.pending,
			model.appeals.amended,
			model.appeals.callback,
			model.appeals.precedent,
			model.appeals.history.length,
			model.appeals.rightOfReply,
			model.appeals.precedentBinder,
			model.appeals.returnToSender,
			model.gross >= 50000,
			model.skills
				.map((s) => `${s.level}${s.affordable ? "a" : s.available ? "o" : "l"}`)
				.join(""),
		].join("/");
		if (key !== signature) {
			signature = key;
			const controlId =
				dialog.open && dialog.contains(document.activeElement)
					? document.activeElement?.id
					: undefined;
			const focus =
				document.activeElement instanceof HTMLElement
					? document.activeElement.dataset.skill
					: undefined;
			renderMini();
			refresh();
			if (nav.page !== "chart") updateShortfalls();
			if (controlId)
				document.getElementById(controlId)?.focus({ preventScroll: true });
			else if (focus)
				(dialog.open ? dialog : get("mini"))
					.querySelector<HTMLButtonElement>(`.node[data-skill="${focus}"]`)
					?.focus({ preventScroll: true });
		} else if (previousWallet !== Math.floor(model.wallet)) updateShortfalls();
	}
	bindStamp(actions);
	dialog.onclose = () => {
		tapped = "";
		if (!dialog.open) {
			actions.roomTone("");
			actions.musicCue(
				manualMusicCue === "automatic" ? "desk" : manualMusicCue,
			);
			const wasChart = dialog.classList.contains("chart");
			nav.leave(wasChart);
			if (wasChart) get("contents").replaceChildren();
			preview = "";
		}
	};
	function showPreview(node: HTMLButtonElement): void {
		const id = node.dataset.skill;
		if (!id || model.blocked || id === preview) return;
		preview = id;
		const full = dialog.open;
		const container = full ? dialog : get("mini");
		container
			.querySelector('.node[aria-current="true"]')
			?.setAttribute("aria-current", "false");
		node.setAttribute("aria-current", "true");
		get(full ? "review" : "order").innerHTML = order(skill(id), full);
	}
	function inspect(event: Event): void {
		if (!(event.target instanceof Element)) return;
		const node = event.target.closest<HTMLButtonElement>(".node");
		if (node) showPreview(node);
	}
	const app = get("app");
	let touching = false;
	app.addEventListener("pointerdown", (event) => {
		touching = event.pointerType === "touch";
		if (!touching) tapped = "";
	});
	app.addEventListener("keydown", (event) => {
		if (
			nav.page === "chart" &&
			!event.repeat &&
			!event.altKey &&
			!event.ctrlKey &&
			!event.metaKey &&
			event.key.toLowerCase() === "p" &&
			event.target instanceof HTMLButtonElement &&
			event.target.matches(".map .node")
		) {
			const id = event.target.dataset.skill;
			if (id) {
				const control = get("review").querySelector<HTMLButtonElement>(
					`[data-pin="${id}"]`,
				);
				if (control) {
					event.preventDefault();
					control.click();
					focusSkill(id);
				}
			}
		}
		touching = false;
		tapped = "";
	});
	window.addEventListener("blur", () => {
		tapped = "";
	});
	app.addEventListener("contextmenu", (event) => {
		if (event.target instanceof Element && event.target.closest(".node"))
			event.preventDefault();
	});
	app.addEventListener("pointermove", (event) => {
		if (event.pointerType !== "touch" && !event.buttons) inspect(event);
	});
	get("app").addEventListener("focusin", inspect);
	get("contents").addEventListener("pointerout", (event) => {
		if (!goalChoice || !(event.target instanceof Element)) return;
		const map = event.target.closest(".map");
		if (
			!map ||
			(event.relatedTarget instanceof Node && map.contains(event.relatedTarget))
		)
			return;
		const choice = map.querySelector<HTMLButtonElement>(
			`.node[data-skill="${goalChoice}"]`,
		);
		if (choice) showPreview(choice);
		goalChoice = "";
	});
	get("app").addEventListener("click", (event) => {
		const button =
			event.target instanceof Element ? event.target.closest("button") : null;
		if (
			!button ||
			button.id === "stamp" ||
			button.ariaDisabled === "true" ||
			model.blocked
		)
			return;
		if (button.dataset.lesson) {
			if (button.dataset.lesson === "restart") dialog.close();
			lessons.click(button);
			return;
		}
		if (button.dataset.cloud) {
			actions.cloud?.act(button.dataset.cloud);
			return;
		}
		if (button.id === "linked-case" || button.dataset.prior !== undefined) {
			linked = model.archive.link(
				button.dataset.prior === undefined
					? model.archive.length
					: Number(button.dataset.prior),
			);
			if (linked) {
				linkOrigin = nav.page === "archive" ? "archive" : "intake";
				if (model.repeat) actions.toggleRepeat();
				open("prior");
			}
			return;
		}
		if (button.dataset.host) {
			actions.toggleHost(nav.page);
			get("contents")
				.querySelector<HTMLButtonElement>("[data-host]")
				?.focus({ preventScroll: true });
			return;
		}
		if (button.id === "lift-mode") {
			actions.toggleLift();
			get("lift-mode").focus({ preventScroll: true });
			return;
		}
		if (
			(nav.page === "temporal" && clock.click(button)) ||
			(nav.page === "parallel" && offices.click(button)) ||
			(nav.page === "entropy" && furnace.click(button)) ||
			(nav.page === "press" && pressRoom.click(button)) ||
			(nav.page === "heaven" && paradise.click(button)) ||
			(nav.page === "it" && board.click(button)) ||
			(nav.page === "legal" && court.click(button)) ||
			(nav.page === "accounting" && accounts.click(button)) ||
			(nav.page === "divine-audit" && audit.click(button)) ||
			(nav.page === "executive-suite" && suite.click(button, model)) ||
			(nav.page === "maintenance" && workshop.click(button)) ||
			(nav.page === "hell" && waiting.click(button)) ||
			(nav.page === "field-operations" && annex.click(button)) ||
			(nav.page === "reincarnation" && nursery.click(button, model)) ||
			(nav.page === "mailroom" && mail.click(button)) ||
			((nav.page === "personnel" || nav.page === "private-office") &&
				people.click(button, model))
		) {
			actions.ui(nav.page);
			refresh();
			const focus = Array.from(get("contents").querySelectorAll("button")).find(
				(b) =>
					button.id
						? b.id === button.id
						: JSON.stringify(b.dataset) === JSON.stringify(button.dataset),
			);
			focus?.focus({ preventScroll: true });
			if (button.dataset.decorId || button.dataset.decorTab)
				get("contents")
					.querySelector(".office-scene")
					?.scrollIntoView({ block: "start" });
			if (button.dataset.it === "test" || button.dataset.it === "apply")
				get("contents")
					.querySelector("[role=status]")
					?.scrollIntoView({ block: "nearest" });
			if (button.matches("[data-field-play],[data-field-dispatch]")) {
				const jobs = get("contents").querySelectorAll(".assignment");
				jobs[jobs.length - 1]?.scrollIntoView({ block: "nearest" });
			}
			if (
				button.dataset.publish ||
				button.dataset.nextEdition ||
				button.dataset.heavenNext ||
				button.dataset.session ||
				button.dataset.ratify ||
				button.dataset.recall !== undefined
			)
				get("contents").scrollTop = 0;
			if (
				button.dataset.class !== undefined ||
				button.dataset.seal !== undefined
			)
				get("contents")
					.querySelector(".judgment")
					?.scrollIntoView({ block: "nearest" });
			if (button.dataset.nextDocket !== undefined)
				get("contents").scrollTop = 0;
			if (button.dataset.ending)
				get("contents")
					.querySelector(".resolution")
					?.scrollIntoView({ block: "nearest" });
			return;
		}
		const lead = button.dataset.lead;
		if (
			nav.page === "unlisted" &&
			(lead === "desk" || lead === "witness" || lead === "directive")
		) {
			actions.examine(lead);
			get("contents")
				.querySelector<HTMLButtonElement>(`[data-lead=${lead}]`)
				?.focus({ preventScroll: true });
			get("contents")
				.querySelector("article")
				?.scrollIntoView({ block: "nearest" });
			return;
		}
		if (button.dataset.visor || button.dataset.logo) {
			if (button.dataset.visor) uniform.visor = button.dataset.visor;
			if (button.dataset.logo) uniform.logo = button.dataset.logo;
			refresh();
			get("contents")
				.querySelector<HTMLButtonElement>(
					button.dataset.visor
						? "[data-visor][aria-pressed=true]"
						: "[data-logo][aria-pressed=true]",
				)
				?.focus({ preventScroll: true });
			return;
		}
		if (button.dataset.inspect) {
			inspectSkill(button.dataset.inspect);
			return;
		}
		if (button.dataset.visit) {
			nav.returnChartTo(pinned || button.dataset.target || selected);
			if (button.dataset.visit === "intake") dialog.close();
			else open(button.dataset.visit);
			return;
		}
		if (button.id === "return-room" && nav.chartOrigin) {
			open(nav.chartOrigin);
			return;
		}
		if (button.id === "file-path" && pinned) {
			actions.buyPath(pinned);
			return;
		}
		if (button.dataset.fund === "stamp" || button.dataset.fund === "auto") {
			actions.invest(button.dataset.fund);
			return;
		}
		if (button.dataset.poster) {
			actions.poster(button.dataset.poster as Poster);
			return;
		}
		const { skill: id, pin, unlock } = button.dataset;
		const node = id && button.classList.contains("node");
		const firstTap = node && touching && tapped !== id;
		if (!node) tapped = "";
		if (id && button.closest("#mini")) deskChoice = id;
		if (id && button.closest(".map")) {
			deskChoice = "";
			centered = true;
			selected = id;
			if (firstTap || !skill(id).affordable) {
				renderMini();
				updateShortfalls();
			}
		}
		if (id && firstTap) {
			tapped = id;
			preview = "";
			goalChoice = "";
			showPreview(button);
			get(dialog.open ? "review" : "order").scrollIntoView({
				block: "nearest",
			});
			actions.ui();
			return;
		}
		if (id && node && skill(id).affordable) {
			actions.buy(id);
			return;
		}
		actions.ui(button.dataset.floor ?? nav.page);
		if (id) {
			if (button.classList.contains("node")) {
				showPreview(button);
				if (dialog.open)
					goalChoice = skill(id).level === skill(id).maxLevel ? "" : id;
				return;
			}
			preview = deskChoice = "";
			selected = id;
			centered = true;
			renderMini();
			inspectSkill(id);
			return;
		}
		if (pin) {
			preview = "";
			goalChoice = "";
			pinned = pinned === pin ? "" : pin;
			if (pinned) {
				centered = true;
				deskChoice = "";
				selected = pin;
			}
			render(model);
			return;
		}
		if (unlock === "Records" || unlock === "Personnel") {
			actions.unlock(unlock);
			return;
		}
		switch (button.id) {
			case "newer":
			case "older":
				archiveEnd =
					button.id === "older"
						? archiveEnd - 25
						: Math.min(model.archive.length, archiveEnd + 25);
				open("archive");
				break;
			case "archive-from-records":
			case "archive":
				archiveEnd = model.archive.length;
				open("archive");
				break;
			case "uniform":
				open("uniform");
				break;
			case "save-uniform":
				actions.uniform(uniform);
				dialog.close();
				break;
			case "phone-poster":
			case "wall-poster":
			case "posters":
				open("posters");
				break;
			case "elevator":
				open("elevator");
				break;
			case "chart":
			case "shift":
				open(button.id);
				break;
			case "cancel":
				open("shift");
				break;
			case "close":
				nav.dismiss();
				dialog.close();
				break;
			case "shift-sound":
			case "sound":
				actions.toggleSound();
				break;
			case "shift-music":
			case "music":
				actions.toggleMusic();
				break;
			case "stop-repeat":
				if (model.repeat) actions.toggleRepeat();
				break;
			case "repeat":
				actions.toggleRepeat();
				break;
			case "new-game":
				open("new-game");
				get("cancel-new-game").focus();
				break;
			case "cancel-new-game":
				open("shift");
				break;
			case "confirm-new-game":
				if (!actions.newGame()) get("restart-error").hidden = false;
				break;
			case "reset":
				open("confirm");
				break;
			case "confirm":
				nav.dismiss();
				dialog.close();
				selected = "S";
				deskChoice = "";
				centered = false;
				pinned = "";
				signature = "";

				actions.reset();
				break;
		}
		if (button.classList.contains("referral-info")) button.focus();
		if (button.dataset.exhibit !== undefined) {
			actions.investigate("link", Number(button.dataset.exhibit));
			const pane = get("contents");
			const next =
				pane.querySelector<HTMLElement>(".verdict") ??
				pane.querySelector<HTMLElement>(".evidence-status");
			next?.scrollIntoView({ block: "nearest" });
			pane
				.querySelector<HTMLButtonElement>(
					`[data-exhibit="${button.dataset.exhibit}"]:enabled`,
				)
				?.focus({ preventScroll: true });
		}
		if (button.dataset.conclusion !== undefined) {
			actions.investigate("conclude", Number(button.dataset.conclusion));
			get("contents").scrollTop = 0;
		}
		if (button.id === "case-hint") {
			actions.investigate("hint", 0);
			get("case-hint").focus({ preventScroll: true });
		}
		if (button.id === "next-file") {
			actions.investigate("next", 0);
			get("contents").scrollTop = 0;
		}
		if (button.dataset.recordBuy) actions.buy(button.dataset.recordBuy);
		const floor = button.dataset.floor;
		if (floor === "intake") dialog.close();
		else if (floor) open(floor);
		if (button.dataset.return) actions.returnAppeal(button.dataset.return);
		const ruling = button.dataset.ruling;
		if (ruling) actions.issueRuling(ruling);
		const appealAction = button.dataset.appealAction;
		if (appealAction === "set-aside") actions.setAsideAppeal();

		if (appealAction === "question") actions.questionAppeal();
		if (appealAction === "reuse") actions.reuseRuling();
		const appealBuy = button.dataset.appealBuy;
		if (appealBuy) actions.buy(appealBuy);
	});
	get("app").addEventListener("change", (event) => {
		if (
			event.target instanceof HTMLSelectElement &&
			event.target.id === "jump-skill"
		) {
			inspectSkill(event.target.value);
			return;
		}
		if (
			!(event.target instanceof HTMLSelectElement) ||
			event.target.id !== "music-room"
		)
			return;
		manualMusicCue = event.target.value as typeof manualMusicCue;
		actions.musicCue(manualMusicCue === "automatic" ? "desk" : manualMusicCue);
	});
	return render;
}
