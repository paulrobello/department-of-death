import { certificate } from "./cases";
import type { Department, Model, Skill } from "./contract";
import catalog from "./skills.json";

export interface State {
	wallet: number;
	manualEarned: number;
	autoEarned: number;
	stamps: number;
	owned: string[];
	packages: number;
	departments: Department[];
	highest: number;
	sound: boolean;
	lastShift: Model["lastShift"];
	seen: number;
	caseSeed?: number;
	time: number;
}
export function fresh(time: number): State {
	return {
		wallet: 0,
		manualEarned: 0,
		autoEarned: 0,
		stamps: 0,
		owned: [],
		packages: 0,
		departments: [],
		highest: 0,
		sound: true,
		lastShift: null,
		seen: 0,
		caseSeed: crypto.getRandomValues(new Uint32Array(1))[0],
		time,
	};
}
export const gross = (s: State): number => s.manualEarned + s.autoEarned;
const titles = [
	"Unpaid Intern",
	"Junior Reaper",
	"Senior Reaper",
	"Acting Supervisor",
];
export const goals = [1000, 10000, 50000];
export function rates(s: State) {
	const has = (id: string) => Number(s.owned.includes(id));
	const multiplier =
		(1 + 0.25 * has("B3")) * (1 + 0.25 * has("B5")) * 2 ** s.departments.length;
	const base =
		(1 + has("S") + 3 * has("M1") + 2 * has("B1")) *
		(1 + has("M2")) *
		(1 + has("M4")) *
		(1 + 3 * has("M5")) *
		multiplier;
	const auto =
		(has("A1") +
			3 * has("A2") +
			8 * has("A3") +
			36 * has("A5") +
			2 * has("B1")) *
		(1 + has("A4")) *
		(1 + 2 * has("A6")) *
		multiplier;
	const extra = (auto * (has("B2") + has("B4"))) / 10;
	return {
		manual: base + extra,
		auto,
		fifth: base * (1 + 2 * has("M3") + 6 * has("M6")) + extra,
	};
}
function credit(
	s: State,
	amount: number,
	kind: "manualEarned" | "autoEarned",
): void {
	s[kind] += amount;
	s.wallet += amount;
	while (s.highest < goals.length && gross(s) >= goals[s.highest]) s.highest++;
}
export function settle(s: State, now: number, away: boolean): number {
	if (now <= s.time) return 0;
	let seconds = (now - s.time) / 1000;
	s.time = now;
	if (away)
		seconds =
			Math.min(seconds, s.owned.includes("F2") ? 28800 : 14400) *
			(s.owned.includes("F3") ? 1 : s.owned.includes("F1") ? 0.75 : 0.5);
	const amount = seconds * rates(s).auto;
	credit(s, amount, "autoEarned");
	return amount;
}
export function stamp(s: State) {
	const { manual, fifth } = rates(s);
	s.stamps++;
	s.seen++;
	const critical = s.stamps % 5 === 0 && fifth > manual;
	const amount = critical ? fifth : manual;
	credit(s, amount, "manualEarned");
	return { amount, critical };
}
const nodes = new Map(catalog.map((n) => [n.id, n]));
export function buy(s: State, id: string): boolean {
	const node = nodes.get(id);
	if (
		!node ||
		s.owned.includes(id) ||
		s.wallet < node.price ||
		!node.requires.every((r) => s.owned.includes(r))
	)
		return false;
	s.wallet -= node.price;
	s.owned.push(id);
	return true;
}
function path(s: State, id: string, result: string[] = []): string[] {
	if (s.owned.includes(id) || result.includes(id)) return result;
	for (const req of nodes.get(id)?.requires ?? []) path(s, req, result);
	result.push(id);
	return result;
}
export function skills(s: State): Skill[] {
	const before = rates(s);
	return catalog.map((node) => {
		const missing = path(s, node.id);
		const available = missing.length === 1;
		const after = rates({ ...s, owned: [...s.owned, ...missing] });
		const diff = [
			["manual", "stamp"],
			["auto", "sec"],
			["fifth", "5th"],
		] as const;
		const preview = diff
			.filter(
				([key]) =>
					after[key] > before[key] &&
					(key !== "fifth" || after.fifth !== after.manual),
			)
			.map(
				([key, label]) =>
					`+${Number((after[key] - before[key]).toFixed(3))} / ${label}`,
			)
			.join(" · ");
		return {
			...node,
			owned: !missing.length,
			available,
			affordable: available && s.wallet >= node.price,
			path: missing,
			preview: preview || node.effect,
		};
	});
}
function payout(s: State): number {
	let count = 0;
	for (let goal = 250000; gross(s) >= goal; goal *= 4) count++;
	return count;
}
export function reset(s: State): boolean {
	const reward = payout(s);
	if (!reward) return false;
	s.packages += reward;
	s.lastShift = { manual: s.manualEarned, auto: s.autoEarned };
	s.stamps = s.wallet = s.manualEarned = s.autoEarned = 0;
	s.owned = s.owned.filter((id) => ["F4", "F5", "F6"].includes(id));
	if (s.owned.includes("F4")) s.owned.push("S");
	if (s.owned.includes("F5")) s.owned.push("M1", "A1");
	if (s.owned.includes("F6")) s.owned.push("B1", "A2");
	return true;
}
export function unlock(s: State, d: Department): boolean {
	if (s.packages < 1 || s.departments.includes(d)) return false;
	s.packages--;
	s.departments.push(d);
	return true;
}
export function model(s: State): Model {
	const reward = payout(s);
	const archive = {
		length: s.seen,
		at: (index: number) => certificate(index, s.caseSeed),
	};
	return {
		...rates(s),
		wallet: s.wallet,
		gross: gross(s),
		stamps: s.stamps,
		repeat: false,
		sound: s.sound,
		title: titles[s.highest],
		nextGoal: goals.find((goal) => goal > gross(s)) ?? 250000 * 4 ** reward,
		current: certificate(s.seen, s.caseSeed),
		archive,
		skills: skills(s),
		packages: s.packages,
		payout: reward,
		departments: [...s.departments],
		manualEarned: s.manualEarned,
		autoEarned: s.autoEarned,
		lastShift: s.lastShift,
		offline: 0,
		blocked: false,
	};
}
