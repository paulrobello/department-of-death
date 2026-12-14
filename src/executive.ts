export const policies = {
	press: { name: "Stamp first", manual: 25, auto: -20, appeal: 0 },
	docket: { name: "Streamlined docket", manual: -15, auto: 35, appeal: 0 },
	open: { name: "Open door", manual: 0, auto: -15, appeal: 50 },
	amnesty: { name: "Clerical immunity", manual: 15, auto: 15, appeal: -25 },
};
export type Policy = keyof typeof policies;
export const policyIds = Object.keys(policies) as Policy[];
export const resolutions = {
	preserve: {
		name: "Preserve the department",
		label: "Sealed service level",
		souvenir: "seal",
		gift: "Wax seal",
		story:
			"You stamp the renewal. The lift button slides behind the brass plate. Upstairs, management celebrates another century without a resignation.",
		line: "“Good news,” says Gary. “My probation is down to ninety-nine years.”",
	},
	reform: {
		name: "Reform the system",
		label: "Relief station",
		souvenir: "bell",
		gift: "Relief bell",
		story:
			"You retire Directive 04 and post a relief rota. At noon the bell rings. Nell clocks out, Gary clocks in, and for the first time the two timecards show different names.",
		line: "“Is this lunch?” asks Nell. “I’d forgotten it came with daylight.”",
	},
	disclose: {
		name: "Disclose the missing floor",
		label: "Public inquiry",
		souvenir: "lantern",
		gift: "Public lantern",
		story:
			"You send the directive to every person on the register. The fourth basement lights up. Elias Vane takes the first ticket at the inquiry, then returns the duplicate.",
		line: "“I hit Reply All,” says Gary. “This time I meant to.”",
	},
} as const;
export type Ending = keyof typeof resolutions;
export const endingIds = Object.keys(resolutions) as Ending[];
export interface Executive {
	active: boolean;
	signed: Policy[];
	ending: Ending | null;
	souvenirs: Ending[];
}
export type ExecutiveAction =
	| { type: "sign" | "revoke"; policy: Policy }
	| { type: "resolve"; ending: Ending };
export const executiveSkills: {
	id: string;
	name: string;
	price: number;
	requires: string[];
	effect: string;
}[] = [
	{
		id: "E1",
		name: "Countersignature",
		price: 1000,
		requires: [],
		effect: "Keep two policies in force together.",
	},
	{
		id: "E2",
		name: "Fine Print",
		price: 1800,
		requires: ["E1"],
		effect: "Halve every policy penalty.",
	},
	{
		id: "E3",
		name: "Coalition Cabinet",
		price: 3200,
		requires: ["E2"],
		effect:
			"Open a third slot and let Open Door coexist with Streamlined Docket.",
	},
];
export function newExecutive(): Executive {
	return { active: false, signed: [], ending: null, souvenirs: [] };
}
export function slots(owned: string[]): number {
	return owned.includes("E3") ? 3 : owned.includes("E1") ? 2 : 1;
}
export function policyBlock(
	signed: Policy[],
	id: Policy,
	owned: string[],
	medals: number,
): string {
	if (id === "amnesty" && !medals) return "Earn a Divine Audit commendation.";
	if (signed.length >= slots(owned)) return "Revoke a policy to free a slot.";
	if (
		!owned.includes("E3") &&
		((id === "docket" && signed.includes("open")) ||
			(id === "open" && signed.includes("docket")))
	)
		return "Open Door and Streamlined Docket need Coalition Cabinet to coexist.";
	return "";
}
export function policyEffects(signed: Policy[], owned: string[]) {
	const penalty = owned.includes("E2") ? 0.5 : 1;
	const total = (key: "manual" | "auto" | "appeal") =>
		signed.reduce((sum, id) => {
			const n = policies[id][key];
			return sum + (n < 0 ? n * penalty : n);
		}, 0);
	return {
		manual: total("manual"),
		auto: total("auto"),
		appeal: total("appeal"),
	};
}
export function govern(
	e: Executive,
	a: ExecutiveAction,
	owned: string[],
	medals: number,
	directive: boolean,
): void {
	if (a.type === "resolve") {
		if (!directive || !endingIds.includes(a.ending)) return;
		e.ending = a.ending;
		if (!e.souvenirs.includes(a.ending)) e.souvenirs.push(a.ending);
		return;
	}
	if (!policyIds.includes(a.policy)) return;
	if (a.type === "revoke") {
		e.signed = e.signed.filter((id) => id !== a.policy);
		return;
	}
	if (
		e.signed.includes(a.policy) ||
		policyBlock(e.signed, a.policy, owned, medals)
	)
		return;
	e.signed.push(a.policy);
	e.active = true;
}
