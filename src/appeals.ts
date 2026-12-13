import type { Case } from "./contract";

export interface Petition {
	id: string;
	name: string;
	cause: string;
	evidence: string[];
	reply: string;
	outcomes: { id: string; label: string; consequence: string; award: number }[];
}
export interface Ruling {
	caseId: string;
	outcome: string;
	award: number;
	index: number;
	returned?: boolean;
}

export const petitions: Petition[] = [
	{
		id: "bernard-whitmore",
		name: "Bernard Whitmore",
		cause: "Choked on a fortune cookie",
		reply: "The waiter confirms the guarantee expired when the cookie broke.",
		evidence: [
			"A fortune promising a long life",
			"Receipt for one suspicious cookie",
			"Waiter's statement: he read it aloud",
		],
		outcomes: [
			{
				id: "resurrect",
				label: "Approve resurrection",
				consequence: "Bernard returns with a different cause of death.",
				award: 50,
			},
			{
				id: "deny",
				label: "Deny the appeal",
				consequence: "His widow sends a pointed letter.",
				award: 75,
			},
			{
				id: "manufacturer",
				label: "Refer the manufacturer",
				consequence: "The receipt remains in evidence for a later hearing.",
				award: 100,
			},
		],
	},
	{
		id: "harold-jenkins",
		name: "Harold Jenkins",
		cause: "Replied all",
		reply: "IT recovered the attachment. It was a meeting about fewer emails.",
		evidence: [
			"A 47-person email thread",
			"A resignation sent to the wrong Harold",
			"His last word: remove me from this thread",
		],
		outcomes: [
			{
				id: "reinstate",
				label: "Reinstate his employment",
				consequence: "Harold immediately asks for a bereavement day.",
				award: 60,
			},
			{
				id: "uphold",
				label: "Uphold the certificate",
				consequence: "Human Resources files a complaint about the comma.",
				award: 80,
			},
		],
	},
	{
		id: "edna-pritchard",
		name: "Edna Pritchard",
		cause: "Outlived warranty",
		reply: "Her serial number matches a two-slice model discontinued in 1958.",
		evidence: [
			"A warranty ending yesterday",
			"The original receipt",
			"A manufacturer insisting she was a toaster",
		],
		outcomes: [
			{
				id: "honor",
				label: "Honor the warranty",
				consequence: "Edna receives a replacement soul, refurbished.",
				award: 70,
			},
			{
				id: "deny-warranty",
				label: "Deny the warranty",
				consequence: "The manufacturer sends a coupon for 10% off eternity.",
				award: 90,
			},
		],
	},
];
export interface Docket {
	history: Ruling[];
	next: number;
	held?: number;
	questions: number[];
	pending?: { index: number; ready: boolean };
	amendments: { position: number; index: number }[];
}
export function newDocket(): Docket {
	return { history: [], next: 0, questions: [], amendments: [] };
}
export function petitionAt(index: number): Petition {
	if (index < petitions.length) return petitions[index];
	const n = index - petitions.length;
	const [cause, exhibit, reply] = [
		[
			"Filed as deceased twice",
			"Two receipts bearing the same minute",
			"Only one of me attended the funeral.",
		],
		[
			"Incorrect species",
			"An application signed with a paw print",
			"The dog signs all my forms.",
		],
		[
			"Premature obituary",
			"A newspaper dated next Thursday",
			"I have a dentist appointment on Wednesday.",
		],
		[
			"Improper haunting permit",
			"A floor plan with no attic",
			"I haunt the storage cupboard on a technicality.",
		],
	][n % 4];
	return {
		id: `docket-${n}`,
		name: ["Ada Finch", "Oscar Moss", "Ruth Bell", "Clyde Fry", "Viola Small"][
			n % 5
		],
		cause,
		evidence: [exhibit, `File ${n + 1} · countersigned by Gary`],
		reply,
		outcomes: [
			{
				id: "approve",
				label: "Approve the petition",
				consequence: "Gary corrects the original and misfiles the copy.",
				award: 25,
			},
			{
				id: "deny",
				label: "Deny the petition",
				consequence: "The clerk starts a new form to appeal this one.",
				award: 35,
			},
		],
	};
}
export function amendment(index: number): Case {
	const p = petitionAt(index);
	return {
		name: p.name,
		cause: `AMENDED · ${p.cause}`,
		last: `Returned by Appeals · ${p.id}`,
	};
}
export function followup(d: Docket): string | undefined {
	const i = d.history.findIndex((r) => r.index === 0);
	if (i < 0 || d.history.length !== i + 2) return;
	return d.history[i].outcome === "resurrect"
		? "Bernard is back. He choked on the complimentary mint."
		: d.history[i].outcome === "manufacturer"
			? "Three more fortunes arrived. All four customers were promised a long life."
			: "A letter from Mrs. Whitmore: “Please advise how long your lifetime guarantee lasts.”";
}
export function precedent(d: Docket): Petition["outcomes"][number] | undefined {
	const p = petitionAt(d.next);
	for (let i = d.history.length - 1; i >= 0; i--) {
		const prior = d.history[i];
		if (prior.index >= 3 && prior.index % 4 === d.next % 4 && d.next >= 3)
			return p.outcomes.find((o) => o.id === prior.outcome);
	}
}
