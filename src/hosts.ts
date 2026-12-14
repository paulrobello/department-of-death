import type { Model } from "./contract";

type Host = { name: string; role: string; line: (m: Model) => string };

const haroldRuling = (m: Model) =>
	m.appeals.history.find((ruling) => ruling.caseId === "harold-jenkins");

const esc = (value: string): string =>
	value.replace(
		/[&<>"']/g,
		(character) =>
			({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
				character
			] ?? character,
	);

const hosts: Record<string, Host> = {
	intake: {
		name: "Mabel",
		role: "relief clerk",
		line: (m) =>
			`The current file says ${m.current.name}. I say it needs a second stamp.`,
	},
	records: {
		name: "Scout",
		role: "casebook correspondent",
		line: (m) =>
			m.records.solved
				? `${m.records.solved} case${m.records.solved === 1 ? "" : "s"} solved. The filing cabinet has stopped heckling.`
				: "I pinned the evidence to the board. The truth is still loose.",
	},
	personnel: {
		name: "Brenda",
		role: "deceased accountant",
		line: (m) =>
			`${m.staff.hired.length} clerks on the roster. I have audited the lunch schedule too.`,
	},
	"private-office": {
		name: "Mabel",
		role: "office relief clerk",
		line: (m) =>
			m.staff.shelf.some(Boolean)
				? "I dust the trophies in order of seniority. The mug has lodged an objection."
				: "Your office is private. The filing cabinet has a spare key.",
	},
	appeals: {
		name: "Gary",
		role: "probationary advocate",
		line: (m) => {
			const ruling = m.appeals.history.at(-1);
			return ruling
				? ruling.index === 0
					? ruling.outcome === "deny"
						? "You chose to deny Bernard’s appeal. His widow wants your name."
						: ruling.outcome === "resurrect"
							? "Bernard is back. Hide the mints."
							: "The fortune cookie company has hired a lawyer."
					: `The last ruling is on file. I kept a copy for ${ruling.caseId.replaceAll("-", " ")}.`
				: "The docket is open. I have prepared three opinions and misplaced all of them.";
		},
	},
	"field-operations": {
		name: "Scout",
		role: "field correspondent",
		line: (m) => {
			const ruling = haroldRuling(m);
			return ruling
				? ruling.outcome === "reinstate"
					? "Harold Jenkins is back on payroll. He requested bereavement leave for his own funeral."
					: ruling.outcome === "uphold"
						? "Harold Jenkins sent a forwarding address. The cemetery wants a plot number."
						: "Harold Jenkins has a new certificate. Both copies insist they’re the original."
				: m.reports
					? `${m.reports} report${m.reports === 1 ? "" : "s"} ready. The compass still points downstairs.`
					: "Pick a team, pack the kit, and do not interview the furniture.";
		},
	},
	"executive-suite": {
		name: "Nell",
		role: "acting executive",
		line: (m) =>
			m.executive.ending
				? m.executive.ending === "reform"
					? "I remember daylight now. Thank you for the relief rota."
					: m.executive.ending === "disclose"
						? "The inquiry has requested my testimony. All four thousand years of it."
						: "Another century on the clock. I hope the soup keeps."
				: "Sign carefully. Every policy becomes somebody else's problem.",
	},
	press: {
		name: "Vera",
		role: "public relations",
		line: (m) =>
			m.press.last
				? `Reputation is ${m.press.reputation}. The callback is still technically a correction.`
				: "Choose a fact, a spin, or a saucer to blame. The paper needs a headline.",
	},
	accounting: {
		name: "Brenda",
		role: "budget controller",
		line: (m) =>
			m.accounting.completed
				? `${m.accounting.completed} request${m.accounting.completed === 1 ? "" : "s"} honored. Gary has brought a larger ruler.`
				: "Six stamps, three desks, and no money for a fourth desk.",
	},
	legal: {
		name: "Elias",
		role: "lead counsel",
		line: (m) =>
			m.legal.sealed.length
				? `${m.legal.sealed.length} class${m.legal.sealed.length === 1 ? "" : "es"} settled. The comma remains in evidence.`
				: "The docket is ready. Please keep the witnesses away from the lift.",
	},
	"divine-audit": {
		name: "June",
		role: "audit liaison",
		line: (m) =>
			m.audit.commendations
				? `${m.audit.commendations} commendation${m.audit.commendations === 1 ? "" : "s"}. The angels have initialled the blotter.`
				: "Answer the finding precisely. The auditor can smell a test impression.",
	},
	heaven: {
		name: "Mara",
		role: "cloud concierge",
		line: (m) =>
			m.heaven.paid
				? `Four residents seated. The library has waived its late fees.`
				: "Welcome desk is open. Please do not promise anyone a better afterlife.",
	},
	reincarnation: {
		name: "Priya",
		role: "returning-soul clerk",
		line: (m) =>
			m.lives.last
				? `${m.lives.last.name} has a new file. The paperwork survived.`
				: "Choose an occupation, a regret, and a form. The soul will improvise the rest.",
	},
	it: {
		name: "Kevin",
		role: "remote systems clerk",
		line: (m) => {
			const ruling = haroldRuling(m);
			return ruling
				? ruling.outcome === "reinstate"
					? "Harold Jenkins is back. I’ve disabled Reply All on his first day."
					: "Harold Jenkins is still on the mailing list. His out-of-office reply just reached its third century."
				: m.it.last || "The line is quiet. That is not the same as working.";
		},
	},
	hell: {
		name: "Otto",
		role: "complaints window",
		line: (m) =>
			m.hell.lastRoute ||
			"The queue objects to the punctuation. It has filed a group complaint.",
	},
	maintenance: {
		name: "Kevin",
		role: "maintenance poltergeist",
		line: (m) =>
			m.maintenance.elevator
				? "The lift is online. It still stops at floors that deny existing."
				: "I can repair the lift. The lift has declined to be repaired.",
	},
	unlisted: {
		name: "Gary",
		role: "night-shift witness",
		line: (m) =>
			m.executive.ending
				? "The ending is filed. The basement is still taking visitors."
				: "B4 is not a floor, officially. The buttons disagree.",
	},
	leads: {
		name: "Scout",
		role: "missing-floor investigator",
		line: (m) =>
			m.appeals.history.length
				? "The appeal trail reaches B4. I have brought a torch and a duplicate."
				: "Follow the routing stamp. It knows where the building is hiding.",
	},
	mailroom: {
		name: "Mabel",
		role: "sorting desk relief",
		line: (m) =>
			m.mail.live
				? `${m.mailRate} souls per second. The chute is technically singing.`
				: "Connect the chute. If the envelope screams, it is probably addressed correctly.",
	},
	parallel: {
		name: "Nell",
		role: "alternate-roster clerk",
		line: (m) =>
			m.parallel.saved
				? "The saved roster is still here. Nobody remembers approving it."
				: "Draft a second roster. The first one is already denying responsibility.",
	},
	temporal: {
		name: "Tobin",
		role: "time ledger clerk",
		line: (m) =>
			m.temporal.used
				? "The time bonus is collected. Yesterday has sent a receipt."
				: m.temporal.armed
					? "The next stamp is armed. Please do not let the second hand see you panic."
					: "Inspect the ledger. The quiet seconds are hiding in plain sight.",
	},
	entropy: {
		name: "Vera",
		role: "salvage foreperson",
		line: (m) =>
			m.entropy.retired.length
				? `${m.entropy.retired.length} system${m.entropy.retired.length === 1 ? "" : "s"} retired. The furnace has requested a reference.`
				: "Choose what to retire. Every machine has a witness and none are impartial.",
	},
};

export function hostStrip(page: string, model: Model): string {
	const host = hosts[page];
	if (!host) return "";
	const hidden = model.hiddenHosts.includes(page);
	if (hidden)
		return `<aside class="host-strip host-strip--hidden" data-host-room="${esc(page)}"><button type="button" data-host="show">Show staff note</button></aside>`;
	return `<aside class="host-strip" data-host-room="${esc(page)}"><p><b>${esc(host.name)}</b> <small>${esc(host.role)}</small><br><span>${esc(host.line(model))}</span></p><button type="button" data-host="hide" aria-label="Hide ${esc(host.name)}'s note">Hide</button></aside>`;
}
