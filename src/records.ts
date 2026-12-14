export interface Exhibit {
	title: string;
	detail: string;
	tag: string;
}

export interface Investigation {
	id: string;
	title: string;
	brief: string;
	exhibits: Exhibit[];
	links: [number, number][];
	hint: string;
	options: string[];
	correct: number;
	finding: string;
	award: number;
}

export interface Casebook {
	active: boolean;
	review: boolean;
	cited: number;
	solved: number;
	linked: number[];
	selected: number | null;
	feedback: string;
	hint: boolean;
}

export const investigations: Investigation[] = [
	{
		id: "the-double-death",
		title: "The Double Death",
		brief:
			"Elias Vane has two death dates, a century apart. Which signature is impossible?",
		exhibits: [
			{
				title: "Certificate 1912",
				detail:
					"Elias Vane, deceased 14 March 1912. Certified by Dr. M. Bell in magnificent purple ink.",
				tag: "CERTIFICATE",
			},
			{
				title: "Certificate 2012",
				detail:
					"Elias Vane, deceased 14 March 2012. Certified in person by Dr. M. Bell. The signature matches the earlier form.",
				tag: "CERTIFICATE",
			},
			{
				title: "Municipal seal ledger",
				detail:
					"Seal 7 was retired in 1913 after the seal-keeper reported it had become 'too confident'.",
				tag: "LEDGER",
			},
			{
				title: "Doctor Bell's obituary",
				detail:
					"Dr. Miriam Bell died in 1914, survived by two sons and one unusually argumentative stamp.",
				tag: "OBITUARY",
			},
			{
				title: "Carbon paper note",
				detail:
					"The 2012 certificate is written on paper manufactured in 1911. It has been waiting patiently.",
				tag: "PAPER",
			},
		],
		links: [[1, 3]],
		hint: "Match the impossible signature to the record that makes it impossible.",
		options: [
			"Elias Vane was legally deceased twice.",
			"The later certificate is a century-old carbon copy filed by a very modern mistake.",
			"Dr. Bell mastered time travel and neglected to mention it.",
		],
		correct: 1,
		finding:
			"A clerk refiled the 1912 certificate with a new date. The carbon copy is initialled G. Gary has requested a lawyer.",
		award: 40,
	},
	{
		id: "garys-payroll",
		title: "Gary's 4,000-Year Payroll",
		brief:
			"The carbon copy bears Gary’s initials. His payroll goes back 4,000 years. His personnel folder is empty.",
		exhibits: [
			{
				title: "Payroll stub: Year 1",
				detail:
					"Gary — Senior Torch Bearer. Pay: 3 barley. Pension: 2 barley. Complaint: 'fire is temporary'.",
				tag: "PAYROLL",
			},
			{
				title: "Payroll stub: Year 4000",
				detail:
					"Gary — Senior Torch Bearer. Pay: 3 barley. Pension: 2 barley. Complaint: 'fire is still temporary'.",
				tag: "PAYROLL",
			},
			{
				title: "Empty archive inventory",
				detail:
					"Four thousand annual folders. Zero personnel files. One smell of damp barley.",
				tag: "ARCHIVE",
			},
			{
				title: "Pension circular",
				detail:
					"Pensions may not be claimed until the employee has stopped working, retired, or learned what a weekend is.",
				tag: "PENSION",
			},
			{
				title: "Torch-bearer rota",
				detail:
					"Gary worked every shift. His personnel folder should be in the archive with the other 3,999.",
				tag: "ROTA",
			},
			{
				title: "Supervisor's memo",
				detail:
					"Please stop asking how old Gary is. It makes the payroll system nervous.",
				tag: "MEMO",
			},
		],
		links: [
			[0, 1],
			[2, 4],
		],
		hint: "The repeated pay is one clue. The missing personnel history is another. Find both breaks in the paper trail.",
		options: [
			"Gary is an immortal employee whose pension has been deferred indefinitely.",
			"The archive is complete and Gary's wages are a historical reenactment.",
			"Payroll has been copying itself, while the missing personnel file prevents anyone from proving who Gary is.",
		],
		correct: 2,
		finding:
			"The rota has copied itself for 4,000 years. Gary’s original file is missing. A forwarding slip reads “Car 2, below B3.”",
		award: 65,
	},
	{
		id: "the-b4-stop",
		title: "The Elevator's Extra Floor",
		brief:
			"Gary’s forwarding slip leads to an elevator that reports a stop at B4. The building has only three basements, and the fourth one is being very quiet.",
		exhibits: [
			{
				title: "Lift log",
				detail:
					"02:14 — car 2 stopped at B4 for six seconds. Passenger count changed from 1 to 1. That is not comforting.",
				tag: "LIFT LOG",
			},
			{
				title: "Floor directory",
				detail:
					"Basements B1, B2, and B3. B4 is listed as 'not a floor' in the same typeface used for legal threats.",
				tag: "DIRECTORY",
			},
			{
				title: "Maintenance invoice",
				detail:
					"One replacement B4 button, billed to 'departmental morale'. Installed yesterday.",
				tag: "INVOICE",
			},
			{
				title: "Security still",
				detail:
					"02:14 · Car 2 opens on an unnumbered concrete landing. The passenger declines to appear in the photograph.",
				tag: "SECURITY",
			},
			{
				title: "Architect's note",
				detail:
					"Original plans show a sealed service level beneath B3. Note in margin: 'Do not give it a button.'",
				tag: "PLANS",
			},
		],
		links: [
			[0, 3],
			[2, 4],
		],
		hint: "The new button and the old plan explain the stop. The camera explains why nobody filed a visitor badge.",
		options: [
			"The elevator is haunted by a lift inspector.",
			"B4 is a hidden service level, reopened by a button installed without permission.",
			"There is no B4, so the elevator is merely expressing an opinion.",
		],
		correct: 1,
		finding:
			"B4 is the sealed service level. Someone installed a button, the lift obeyed, and the building is now pretending this was an architectural decision.",
		award: 90,
	},
];

export function newCasebook(active = false): Casebook {
	return {
		active,
		review: false,
		cited: 0,
		solved: 0,
		linked: [],
		selected: null,
		feedback: "Select two exhibits that belong together.",
		hint: false,
	};
}

function current(book: Casebook): Investigation | undefined {
	return investigations[book.solved];
}

export function selectEvidence(book: Casebook, index: number): boolean {
	const investigation = current(book);
	if (
		!investigation ||
		!Number.isInteger(index) ||
		index < 0 ||
		index >= investigation.exhibits.length
	) {
		book.feedback = "That evidence is not in this file.";
		return false;
	}
	if (book.linked.includes(index)) {
		book.feedback =
			"Those exhibits are already linked. The archive has enough copies of that mistake.";
		return false;
	}
	if (book.selected === index) {
		book.selected = null;
		book.feedback =
			"Selection cleared. Even evidence is allowed to change its mind.";
		return false;
	}
	if (book.selected === null) {
		book.selected = index;
		book.feedback = `Selected ${investigation.exhibits[index].title}. Select its matching exhibit.`;
		return false;
	}
	const pair: [number, number] | undefined = investigation.links.find(
		([a, b]) =>
			(a === book.selected && b === index) ||
			(a === index && b === book.selected),
	);
	if (!pair) {
		book.feedback = `${investigation.exhibits[book.selected].title} and ${investigation.exhibits[index].title} don’t establish ${["who could have signed the later form", "a repeated entry or a missing file", "a stop or an unauthorized repair"][book.solved]}. Pick another match.`;
		return false;
	}
	book.active = true;
	book.linked.push(...pair.filter((value) => !book.linked.includes(value)));
	book.linked.sort((a, b) => a - b);
	book.selected = null;
	book.feedback = "Link accepted. The paperwork is briefly making sense.";
	return true;
}

export function conclude(book: Casebook, choice: number): number {
	const investigation = current(book);
	if (!investigation) {
		book.feedback =
			"Every investigation is solved. The archive has run out of people to inconvenience.";
		return 0;
	}
	if (
		investigation.links.some(
			([a, b]) => !book.linked.includes(a) || !book.linked.includes(b),
		)
	) {
		book.feedback =
			"You have not linked every required exhibit. The conclusion needs the whole paper trail.";
		return 0;
	}
	if (choice < 0 || choice >= investigation.options.length) {
		book.feedback = "That conclusion is not on the form.";
		return 0;
	}
	if (choice !== investigation.correct) {
		book.feedback = `That conclusion leaves a loose end. ${investigation.hint}`;
		return 0;
	}
	const award = investigation.award;
	book.solved += 1;
	book.linked = [];
	book.selected = null;
	book.hint = false;
	book.feedback = investigation.finding;
	return award;
}
