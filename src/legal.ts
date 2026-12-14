import { firstNames, surnames } from "./names";
const incidents = [
	["Replied All", "The unsubscribe link opened another meeting."],
	["Trust exercise", "Management caught the falling productivity figures."],
	["Fine print", "The lifetime guarantee expired right on schedule."],
	["Goose uprising", "The park denies employing the geese."],
	[
		"Clerical error",
		"Someone ticked the box marked ‘deceased’ in permanent ink.",
	],
	["Mandatory fun", "Attendance at the funeral was also mandatory."],
	["Copier avalanche", "The safety manual was at the bottom of the pile."],
	["Exit interview", "The exit was painted on a wall."],
	["Held too long", "The witnesses are still listening to hold music."],
	["Budget cuts", "The safety net was reduced to a dotted line."],
	["Free sample", "The label said to try it once."],
	["Time theft", "The office clock has retained counsel."],
] as const;
export const briefs = ["Flat fee", "Per head", "Witnesses"] as const;
export const perfectAward = 150;
export const legalSkills: {
	id: string;
	name: string;
	price: number;
	requires: string[];
	effect: string;
}[] = [
	{
		id: "Y1",
		name: "Lead counsel",
		price: 500,
		requires: [],
		effect: "Add 10 souls per claimant to every settlement.",
	},
	{
		id: "Y2",
		name: "Second chair",
		price: 750,
		requires: [],
		effect: "Mark the arguments that give the best remaining docket total.",
	},
	{
		id: "Y3",
		name: "Court costs",
		price: 1200,
		requires: ["Y1", "K1"],
		effect:
			"Each budget stamp filed under Intake adds 10 souls per sealed class.",
	},
];
interface ClaimClass {
	cause: string;
	note: string;
	people: string[];
	witnesses: number;
}
interface Pair {
	row: number;
	brief: number;
}
interface Judgment extends Pair {
	paid: number;
	bonus: number;
}
export interface Legal {
	number: number;
	classes: ClaimClass[];
	selected: Pair | null;
	sealed: Judgment[];
	perfect: number;
	lastTotal: number;
}
export type LegalAction =
	| ({ type: "select" } & Pair)
	| ({ type: "seal"; docket: number } & Pair)
	| { type: "next" };
function docket(number: number): ClaimClass[] {
	const seed = number - 1;
	const counts = number % 4 === 0 ? [5, 2, 2] : [4, 2, 3];
	return counts.map((_, i) => {
		const count = counts[(i + seed) % 3];
		const [cause, note] = incidents[(seed * 3 + i) % incidents.length];
		const people = Array.from({ length: count }, (_, j) => {
			const id = seed * 15 + i * 5 + j;
			return `${firstNames[(id * 197 + 7) % firstNames.length]} ${surnames[(id * 157 + 3) % surnames.length]}`;
		});
		const witnesses =
			number === 1
				? [1, 2, 1][i]
				: 1 + ((Math.imul(seed * 3 + i + 1, 0x9e3779b1) >>> 16) % count);
		return { cause, note, people, witnesses };
	});
}
export function newLegal(): Legal {
	return {
		number: 1,
		classes: docket(1),
		selected: null,
		sealed: [],
		perfect: 0,
		lastTotal: 0,
	};
}
export function activeLegal(l: Legal): boolean {
	return l.number > 1 || l.sealed.length > 0;
}
export function available(l: Legal, p: Pair): boolean {
	return (
		Number.isInteger(p.row) &&
		Number.isInteger(p.brief) &&
		!!l.classes[p.row] &&
		!!briefs[p.brief] &&
		!l.sealed.some((j) => j.row === p.row || j.brief === p.brief)
	);
}
function fee(c: ClaimClass, brief: number): number {
	return [95, 35 * c.people.length, 55 * c.witnesses][brief];
}
// Each permutation assigns one different argument to each class.
const plans = [
	[0, 1, 2],
	[0, 2, 1],
	[1, 0, 2],
	[1, 2, 0],
	[2, 0, 1],
	[2, 1, 0],
];
export function best(l: Legal, fixed: Pair[]): number {
	return Math.max(
		...plans
			.filter((plan) => fixed.every((p) => plan[p.row] === p.brief))
			.map((plan) =>
				plan.reduce(
					(total, brief, row) => total + fee(l.classes[row], brief),
					0,
				),
			),
	);
}
export function quote(
	l: Legal,
	p: Pair,
	owned: string[],
	ink: number,
): Judgment {
	const c = l.classes[p.row];
	const bonus =
		l.sealed.length === 2 && best(l, [...l.sealed, p]) === best(l, [])
			? perfectAward
			: 0;
	const paid =
		c.people.length * (owned.includes("Y1") ? 30 : 20) +
		fee(c, p.brief) +
		(owned.includes("Y3") ? 10 * ink : 0) +
		bonus;
	return { row: p.row, brief: p.brief, paid, bonus };
}
export function litigate(
	l: Legal,
	a: LegalAction,
	owned: string[],
	ink: number,
): number {
	if (a.type === "next") {
		if (l.sealed.length !== l.classes.length) return 0;
		l.lastTotal = l.sealed.reduce((sum, j) => sum + j.paid, 0);
		l.classes = docket(++l.number);
		l.sealed = [];
		l.selected = null;
		return 0;
	}
	if (!available(l, a)) return 0;
	if (a.type === "select") {
		l.selected = { row: a.row, brief: a.brief };
		return 0;
	}
	if (
		a.docket !== l.number ||
		l.selected?.row !== a.row ||
		l.selected.brief !== a.brief
	)
		return 0;
	const result = quote(l, a, owned, ink);
	l.sealed.push(result);
	l.selected = null;
	if (result.bonus) l.perfect++;
	return result.paid;
}
