export const sources = {
	intake: { label: "Every fifth stamp", pay: 10 },
	appeals: { label: "Appeal ruled", pay: 20 },
	field: { label: "Field report claimed", pay: 35 },
	legal: { label: "Class settled", pay: 30 },
	hell: { label: "Hell hearing closed", pay: 15 },
};
export type Source = keyof typeof sources;
export const sourceIds = Object.keys(sources) as Source[];
export type Route = "express" | "delay";
interface Rule {
	source: Source;
	route: Route;
}
interface Job {
	source: Source;
	remaining: number;
	pay: number;
}
export interface Switchboard {
	active: boolean;
	draft: Rule;
	rules: Rule[];
	jobs: Job[];
	guard: boolean;
	holdMs: number;
	message: "" | "test" | "connected";
	last: string;
}
export type SwitchAction =
	| { type: "source"; source: Source }
	| { type: "route"; route: Route }
	| { type: "disconnect"; source: Source }
	| { type: "test" | "apply" | "guard" };
export const itSkills: {
	id: string;
	name: string;
	price: number;
	requires: string[];
	effect: string;
}[] = [
	{
		id: "I1",
		name: "Hold Music",
		price: 500,
		requires: [],
		effect: "New delayed tickets pay triple the express fee instead of double.",
	},
	{
		id: "I2",
		name: "Second line",
		price: 850,
		requires: [],
		effect: "Connect two different events at once.",
	},
	{
		id: "I3",
		name: "Your Call Is Important to Us",
		price: 1500,
		requires: ["I1", "Q1"],
		effect:
			"While Hell has a seated ticket, bank 50 souls per focused minute for your next direct stamp. Maximum 150.",
	},
];
export function newSwitchboard(): Switchboard {
	return {
		active: false,
		draft: { source: "intake", route: "express" },
		rules: [],
		jobs: [],
		guard: false,
		holdMs: 0,
		message: "",
		last: "",
	};
}
export const delayMs = 15000;
export const maxHold = 180000;
export const capacity = (owned: string[]) => (owned.includes("I2") ? 2 : 1);
export function price(rule: Rule, owned: string[]): number {
	return (
		sources[rule.source].pay *
		(rule.route === "express" ? 1 : owned.includes("I1") ? 3 : 2)
	);
}
export function checkRule(board: Switchboard, owned: string[]): string {
	const prior = board.rules.find((r) => r.source === board.draft.source);
	if (prior?.route === board.draft.route) return "Already connected";
	if (!prior && board.rules.length >= capacity(owned))
		return "Disconnect a line first";
	return "";
}
export function configure(
	board: Switchboard,
	a: SwitchAction,
	owned: string[],
	hellOpen: boolean,
): void {
	const draft = board.draft;
	board.message = "";
	if (a.type === "source") {
		if (sourceIds.includes(a.source) && (a.source !== "hell" || hellOpen))
			draft.source = a.source;
	} else if (a.type === "route") {
		if (a.route === "express" || a.route === "delay") draft.route = a.route;
	} else if (a.type === "test") {
		board.message = "test";
	} else if (a.type === "disconnect") {
		board.rules = board.rules.filter((r) => r.source !== a.source);
	} else if (a.type === "guard") {
		if (board.active) board.guard = !board.guard;
	} else if (a.type === "apply" && !checkRule(board, owned)) {
		const index = board.rules.findIndex((r) => r.source === draft.source);
		board.rules[index < 0 ? board.rules.length : index] = { ...draft };
		board.active = true;
		board.message = "connected";
	}
}
export function signal(
	b: Switchboard,
	source: Source,
	owned: string[],
): number {
	const rule = b.rules.find((r) => r.source === source);
	if (!rule) return 0;
	const pay = price(rule, owned);
	const label = sources[source].label;
	if (rule.route === "express") {
		b.last = `${label} · +${pay} souls`;
		return pay;
	}
	if (b.jobs.some((job) => job.source === source)) {
		b.last = `${label} · Line busy. Extra ticket skipped.`;
		return 0;
	}
	b.jobs.push({ source, remaining: delayMs, pay });
	b.last = `${label} · ${pay} souls queued`;
	return 0;
}
export function simulate(
	rule: Rule,
	owned: string[],
	intervalSeconds: number,
): number {
	const b = newSwitchboard();
	b.rules = [rule];
	let sum = 0;
	for (let i = 0; i < 3; i++) {
		sum += signal(b, rule.source, owned);
		sum += advanceSwitchboard(b, intervalSeconds * 1000, owned, false);
	}
	return sum + advanceSwitchboard(b, delayMs, owned, false);
}
export function banking(
	owned: string[],
	seated: boolean,
	b: Switchboard,
): boolean {
	return owned.includes("I3") && seated && b.holdMs < maxHold;
}
export function holdBonus(b: Switchboard): number {
	return Math.floor(b.holdMs / 60000) * 50;
}
export function advanceSwitchboard(
	b: Switchboard,
	ms: number,
	owned: string[],
	seated: boolean,
): number {
	if (ms <= 0) return 0;
	if (banking(owned, seated, b)) b.holdMs = Math.min(maxHold, b.holdMs + ms);
	if (!b.jobs.length) return 0;
	let amount = 0;
	b.jobs = b.jobs.filter((job) => {
		job.remaining -= ms;
		if (job.remaining > 0) return true;
		amount += job.pay;
		return false;
	});
	if (amount) b.last = `Delayed processing · +${amount} souls`;
	return amount;
}
