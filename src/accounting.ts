export const desks = ["stamp", "auto", "appeal"] as const;
export type Desk = (typeof desks)[number];
export type Allocation = Record<Desk, number>;
export const allowance = 6;
export interface Accounting {
	draft: Allocation;
	filed: Allocation | null;
	completed: number;
	receipt: string;
}
export type BudgetAction =
	| { type: "move"; desk: Desk; delta: 1 | -1 }
	| { type: "clear" | "restore" | "file" };
export const requests: {
	name: string;
	brief: string;
	award: number;
	matches: (b: Allocation) => boolean;
}[] = [
	{
		name: "Equal opportunities",
		brief: "Give all three desks the same share. Gary has brought a ruler.",
		award: 150,
		matches: (b) => b.stamp === b.auto && b.auto === b.appeal,
	},
	{
		name: "Ink shortage",
		brief:
			"Give Intake half the budget. Appeals needs twice as much as Automation.",
		award: 225,
		matches: (b) => b.stamp === 3 && b.appeal === 2 * b.auto,
	},
	{
		name: "No hands on deck",
		brief: "Leave Intake empty. Automation needs double the Appeals budget.",
		award: 300,
		matches: (b) => b.stamp === 0 && b.auto === 2 * b.appeal,
	},
	{
		name: "Objection season",
		brief: "Appeals wants four stamps. Split the remainder evenly.",
		award: 375,
		matches: (b) => b.appeal === 4 && b.stamp === b.auto,
	},
	{
		name: "Court recess",
		brief:
			"The judge is on holiday. Split everything equally between Intake and Automation.",
		award: 450,
		matches: (b) => b.appeal === 0 && b.stamp === b.auto,
	},
	{
		name: "The corporate ladder",
		brief:
			"Each desk gets one more stamp than the desk above it. No skipping rungs.",
		award: 600,
		matches: (b) => b.auto === b.stamp + 1 && b.appeal === b.auto + 1,
	},
];
export const accountingSkills: {
	id: string;
	name: string;
	price: number;
	effect: string;
	requires: string[];
}[] = [
	{
		id: "K1",
		name: "Ink allowance",
		price: 350,
		effect: "Each Intake allocation adds 4 souls per stamp instead of 2.",
		requires: [],
	},
	{
		id: "K2",
		name: "Night accounts",
		price: 500,
		effect: "Each Automation allocation earns 3 souls/sec instead of 1.",
		requires: [],
	},
	{
		id: "K3",
		name: "Clean books",
		price: 1200,
		effect:
			"Double the Appeals allocation to 20 souls per unit. An even split adds 6 souls/sec.",
		requires: ["K1", "K2", "D1"],
	},
];
function empty(): Allocation {
	return { stamp: 0, auto: 0, appeal: 0 };
}
export function newAccounting(): Accounting {
	return { draft: empty(), filed: null, completed: 0, receipt: "" };
}
export function remaining(b: Allocation): number {
	return allowance - b.stamp - b.auto - b.appeal;
}
export function changed(a: Accounting): boolean {
	return desks.some((id) => a.draft[id] !== a.filed?.[id]);
}
export function budgetBonus(b: Allocation | null, owned: string[]): Allocation {
	if (!b) return empty();
	const clean = owned.includes("K3");
	return {
		stamp: b.stamp * (owned.includes("K1") ? 4 : 2),
		auto:
			b.auto * (owned.includes("K2") ? 3 : 1) +
			(clean && b.stamp === 2 && b.auto === 2 && b.appeal === 2 ? 6 : 0),
		appeal: b.appeal * (clean ? 20 : 10),
	};
}
export function allocate(a: Accounting, action: BudgetAction): number {
	const b = a.draft;
	if (action.type === "move") {
		const { desk, delta } = action;
		if (
			!desks.includes(desk) ||
			!(delta === 1 || delta === -1) ||
			b[desk] + delta < 0 ||
			delta > remaining(b)
		)
			return 0;
		b[desk] += delta;
	} else if (action.type === "clear") a.draft = empty();
	else if (action.type === "restore")
		a.draft = a.filed ? { ...a.filed } : empty();
	else if (action.type === "file") {
		if (
			remaining(b) !== 0 ||
			!changed(a) ||
			!desks.every((id) => Number.isInteger(b[id]) && b[id] >= 0)
		)
			return 0;
		a.filed = { ...b };
		const memo = requests[a.completed];
		if (memo?.matches(b)) {
			a.completed++;
			a.receipt = `${memo.name} approved · +${memo.award} souls`;
			return memo.award;
		}
		a.receipt = "Budget filed. The new rates are in effect.";
		return 0;
	}
	a.receipt = "";
	return 0;
}
