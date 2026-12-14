export interface AuditSample {
	stamps: number;
	appeals: number;
	lastRuling: string;
	solved: number;
	trips: number;
	hires: number;
	releases: number;
}
export interface Audit {
	active: boolean;
	commendations: number;
	frozen: AuditSample | null;
	index: number;
	status: "open" | "retry" | "cleared";
	feedback: string;
}
export type AuditAction =
	| { type: "start" | "retry" | "next" | "exempt" }
	| { type: "answer"; choice: number };

export const auditSkills: {
	id: string;
	name: string;
	requires: string[];
	price: number;
	effect: string;
}[] = [
	{
		id: "D1",
		name: "Preparation Ledger",
		requires: [],
		price: 500,
		effect: "Underline the part of the regulation that matters.",
	},
	{
		id: "D2",
		name: "Exemption Desk",
		requires: ["D1"],
		price: 900,
		effect: "Use the missing signature exemption to clear a disputed finding.",
	},
	{
		id: "D3",
		name: "Expedited Review",
		requires: ["D1"],
		price: 1400,
		effect: "Open the next finding immediately after a successful defense.",
	},
];
export function newAudit(): Audit {
	return {
		active: false,
		commendations: 0,
		frozen: null,
		index: 0,
		status: "open",
		feedback: "",
	};
}
export function findings(s: AuditSample) {
	return [
		{
			title: "The phantom stamp",
			rule: "Rule 12 · Each stamped certificate requires one blotter. A blotter may never be filed as a certificate.",
			record: `Intake · ${s.stamps} stamps this shift. Supplies · ${s.stamps + 1} blotters used. The auditor counted the test impression on the cover sheet.`,
			options: [
				"Contest the cover sheet",
				"Count the test as a death",
				"Charge Gary for the extra blotter",
			],
			correct: 0,
			hint: "A cover sheet is not a certificate.",
			reason:
				"The test print used ink, but nobody died on the cover sheet. The auditor strikes one blotter.",
		},
		{
			title: "Permission to disagree",
			rule: "Rule 8 · Every ruling needs a second opinion. The latest signed ruling doubles as that opinion. Empty dockets are exempt.",
			record: s.appeals
				? `Appeals · ${s.appeals} decisions. Last signed ruling · ${s.lastRuling}. No second clerk is listed.`
				: "Appeals · No decisions on file. No second clerk is listed.",
			options: [
				"Invoke the empty docket exemption",
				"Summon a second clerk",
				"Submit the last signed ruling",
			],
			correct: s.appeals ? 2 : 0,
			hint: s.appeals
				? "The last signature may count twice."
				: "Check the empty docket clause.",
			reason: s.appeals
				? "Your last ruling counts as its own second opinion. The auditor reluctantly agrees with herself."
				: "A blank docket needs no witness. The auditor apologizes to the empty chair.",
		},
		{
			title: "The travelling clerk",
			rule: "Rule 404 · One travel voucher per expedition. Staff hires, discoveries and solved cases never count as travel.",
			record: `Personnel · ${s.hires} staff. Field Operations · ${s.trips} dispatches. Records · ${s.solved} solved. Reincarnation · ${s.releases} discoveries.`,
			options: [
				"Submit one voucher per employee",
				`Submit ${s.trips} for the dispatch log`,
				"Bundle discoveries and solved cases",
			],
			correct: 1,
			hint: "Only the dispatch log records departures.",
			reason:
				"The training team travels too. Nobody needs a ticket for a trip through the filing cabinet.",
		},
	];
}
export function review(
	a: Audit,
	action: AuditAction,
	sample: AuditSample,
	owned: string[],
): void {
	if (action.type === "start") {
		if (a.frozen) return;
		a.frozen = { ...sample };
		return;
	}
	if (!a.frozen) return;
	const files = findings(a.frozen);
	const finding = files[a.index];
	if (!finding) return;
	if (action.type === "next") {
		if (a.status === "cleared" && a.index + 1 < files.length) {
			a.index++;
			a.status = "open";
			a.feedback = "";
		}
		return;
	}
	if (action.type === "retry") {
		if (a.status === "retry") {
			a.status = "open";
			a.feedback = "";
		}
		return;
	}
	const exempt = action.type === "exempt";
	if (exempt) {
		if (!owned.includes("D2") || a.status !== "retry") return;
	} else {
		if (
			action.type !== "answer" ||
			a.status !== "open" ||
			!Number.isInteger(action.choice) ||
			!finding.options[action.choice]
		)
			return;
		a.active = true;
		if (action.choice !== finding.correct) {
			a.status = "retry";
			a.feedback = `Objection sustained. ${finding.hint} Retry for free.`;
			return;
		}
	}
	a.status = "cleared";
	a.commendations++;
	a.feedback = exempt
		? "The auditor forgot to sign the objection. Finding dismissed under the missing signature exemption."
		: finding.reason;
	if (owned.includes("D3") && a.index + 1 < files.length) {
		a.index++;
		a.status = "open";
		a.feedback = `Previous finding cleared. ${a.feedback}`;
	}
}
