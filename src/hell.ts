const complaints = [
	["Punctuation", "My last words had a comma.", 45],
	["Stairs", "The escalator went both ways.", 55],
	["Punctuation", "That was a question mark.", 45],
	["Stairs", "My landing has gone missing.", 55],
	["Weather", "It said dry heat.", 60],
	["Weather", "The forecast said partly infernal.", 60],
] as const;
interface Ticket {
	id: number;
	seated: boolean;
	waited: number;
}
export interface Hell {
	active: boolean;
	groups: Ticket[];
	serial: number;
	windows: number[];
	lastRoute: string;
}
export type HellAction =
	| { type: "route" | "seat" | "group"; id: number }
	| { type: "window"; delta: 1 | -1 };
export const hellSkills: {
	id: string;
	name: string;
	price: number;
	requires: string[];
	effect: string;
}[] = [
	{
		id: "Q1",
		name: "Queue Management",
		price: 700,
		requires: [],
		effect: "Add two seats and room for a third service window.",
	},
	{
		id: "Q2",
		name: "Class Action Intake",
		price: 1500,
		requires: ["Q1"],
		effect: "Raise the joint hearing bonus from 25% to 50%.",
	},
	{
		id: "Q3",
		name: "Complimentary Hold Music",
		price: 3000,
		requires: ["Q2"],
		effect: "Earn one extra soul per seated second, up to 30 more per ticket.",
	},
];
function ticket(id: number): Ticket {
	return { id, seated: false, waited: 0 };
}
export function newHell(): Hell {
	return {
		active: false,
		groups: [1, 2, 3, 4].map(ticket),
		serial: 4,
		windows: [0],
		lastRoute: "",
	};
}
export function resetHell(h: Hell): void {
	h.windows = h.windows.slice(0, 2);
	let seats = 4 - h.windows.length;
	for (const t of h.groups) if (t.seated && seats-- <= 0) t.seated = false;
	h.lastRoute = "";
}
export function clockRunning(h: Hell): boolean {
	return (
		h.active &&
		(h.windows.some((n) => n > 0) ||
			h.groups.some((t) => t.seated && t.waited < 30000))
	);
}
export function complaint(t: Ticket) {
	return complaints[(t.id - 1) % complaints.length];
}
const serviceTime = 10000;
export function room(h: Hell, owned: string[]) {
	const expanded = owned.includes("Q1");
	const capacity = (expanded ? 5 : 3) - (h.windows.length - 1);
	const free = capacity - h.groups.filter((g) => g.seated).length;
	const wait = Math.min(...h.windows);
	return {
		capacity,
		free,
		wait,
		canOpen: free > 0 && h.windows.length < (expanded ? 3 : 2),
		canClose: h.windows.length > 1 && h.windows.at(-1) === 0,
		throughput: (h.windows.length * 60000) / serviceTime,
	};
}
export function hearing(h: Hell, t: Ticket, owned: string[]) {
	const pair = h.groups.find(
		(other) =>
			other !== t && other.seated && complaint(t)[0] === complaint(other)[0],
	);
	const pay = (g: Ticket) =>
		complaint(g)[2] +
		Math.floor(g.waited / 1000) * (owned.includes("Q3") ? 2 : 1);
	return {
		single: pay(t),
		pair,
		joint: pair
			? Math.floor((pay(t) + pay(pair)) * (owned.includes("Q2") ? 1.5 : 1.25))
			: 0,
	};
}
export function routeHell(
	h: Hell,
	action: HellAction,
	owned: string[],
): number {
	const cfg = room(h, owned);
	if (action.type === "window") {
		if (action.delta === 1 && cfg.canOpen) h.windows.push(0);
		if (action.delta === -1 && cfg.canClose) h.windows.pop();
		return 0;
	}
	const t = h.groups.find((g) => g.id === action.id);
	if (!t) return 0;
	if (action.type === "seat") {
		if (t.seated || cfg.free > 0) t.seated = !t.seated;
		return 0;
	}
	if (cfg.wait > 0) return 0;
	const { single, pair, joint } = hearing(h, t, owned);
	const group = action.type === "group";
	if (group && (!pair || !t.seated)) return 0;
	const award = group ? joint : single;
	h.windows[h.windows.indexOf(0)] = serviceTime;
	h.groups = h.groups.filter((g) => g !== t && (!group || g !== pair));
	while (h.groups.length < 4) h.groups.push(ticket(++h.serial));
	h.active = true;
	h.lastRoute = `${group ? "Joint hearing" : "Express hearing"} · +${award} souls. ${group ? "Two tickets closed." : "One ticket closed."}`;
	return award;
}
export function advanceHell(h: Hell, ms: number): void {
	if (ms <= 0 || !h.active) return;
	h.windows = h.windows.map((n) => Math.max(0, n - ms));
	for (const t of h.groups)
		if (t.seated) t.waited = Math.min(30000, t.waited + ms);
}
