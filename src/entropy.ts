export const machines = ["S", "M1", "A1", "A2"] as const;
export type Machine = (typeof machines)[number];
export interface Entropy {
	active: boolean;
	draft: Machine[];
	retired: Machine[];
}
export type EntropyAction =
	| { type: "toggle"; id: Machine }
	| { type: "inspect" | "apply" | "undo" | "restore" };
export const entropySkills: {
	id: string;
	name: string;
	price: number;
	requires: string[];
	effect: string;
}[] = [
	{
		id: "G1",
		name: "Salvage crew",
		price: 750,
		requires: [],
		effect: "Increase reclaimed production by 50%.",
	},
	{
		id: "G2",
		name: "Second furnace",
		price: 1250,
		requires: ["G1"],
		effect: "Retire two systems at once.",
	},
	{
		id: "G3",
		name: "Heat recovery",
		price: 2200,
		requires: ["G1"],
		effect: "Each retired system adds 10 souls to fifth stamps.",
	},
];
export function newEntropy(): Entropy {
	return { active: false, draft: [], retired: [] };
}
export const limit = (owned: string[]) => (owned.includes("G2") ? 2 : 1);
export function retire(e: Entropy, a: EntropyAction, owned: string[]): void {
	if (a.type === "inspect") {
		e.active = true;
		return;
	}
	if (!e.active) return;
	if (a.type === "toggle") {
		if (!machines.includes(a.id) || !owned.includes(a.id)) return;
		if (e.draft.includes(a.id)) e.draft = e.draft.filter((id) => id !== a.id);
		else if (e.draft.length < limit(owned)) e.draft.push(a.id);
	} else if (a.type === "undo") e.draft = [...e.retired];
	else if (a.type === "restore") e.draft = [];
	else if (
		a.type === "apply" &&
		e.draft.length <= limit(owned) &&
		e.draft.every((id) => owned.includes(id))
	)
		e.retired = [...e.draft];
}
export function salvage(e: Entropy, level: (id: string) => number) {
	let stamp = 0,
		auto = 0;
	for (const id of e.retired) {
		const n = level(id);
		if (id === "S") auto += 2 * n;
		if (id === "M1") auto += 5 * n;
		if (id === "A1") stamp += 3 * n;
		if (id === "A2") stamp += 8 * n;
	}
	const factor = level("G1") ? 1.5 : 1;
	return {
		stamp: stamp * factor,
		auto: auto * factor,
		fifth: level("G3") ? 10 * e.retired.length : 0,
	};
}
