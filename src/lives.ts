export type LifeForm =
	"goose" | "raccoon" | "possum" | "frog" | "cat" | "pigeon";

export interface Life {
	name: string;
	cause: string;
	last: string;
	bonus: number;
	form: LifeForm;
	occupation: string;
	regret: string;
	trait: string;
}

export interface Lives {
	active: boolean;
	pending: Life | null;
	auto: boolean;
	discoveries: Life[];
	last: Life | null;
	occupation: string;
	regret: string;
	form: LifeForm;
	inherit: boolean;
}

export type LifeAction =
	| { type: "select-occupation"; value: string }
	| { type: "select-regret"; value: string }
	| { type: "select-form"; value: LifeForm }
	| { type: "recall"; index: number }
	| { type: "release" }
	| { type: "toggle-auto" }
	| { type: "inherit"; enabled: boolean };

export const occupations = [
	{ id: "accountant", name: "Litigious accountant", trait: "ledger-brain" },
	{ id: "gardener", name: "Patient gardener", trait: "green-thumb" },
	{ id: "acrobat", name: "Retired acrobat", trait: "spring-legs" },
	{ id: "librarian", name: "Night librarian", trait: "quiet-focus" },
];
export const regrets = [
	{
		id: "pond",
		name: "Never learned to swim",
		cause: "Pond dispute",
	},
	{
		id: "letter",
		name: "Left one letter unsent",
		cause: "Returned mail",
	},
	{
		id: "recipe",
		name: "Lost the family recipe",
		cause: "Unlicensed soufflé",
	},
	{
		id: "stage",
		name: "Missed the final curtain",
		cause: "Final curtain",
	},
];
export const forms: { id: LifeForm; name: string }[] = [
	{ id: "goose", name: "Goose" },
	{ id: "raccoon", name: "Raccoon" },
	{ id: "possum", name: "Possum" },
	{ id: "frog", name: "Frog" },
	{ id: "cat", name: "Cat" },
	{ id: "pigeon", name: "Pigeon" },
];

export const lifeSkills = [
	{
		id: "N1",
		name: "Previous Life",
		price: 250,
		requires: [],
		effect: "Keep the last soul’s trait for 5 extra souls per return.",
	},
	{
		id: "N2",
		name: "Repeat Filing",
		price: 600,
		requires: [],
		effect: "Repeat a known recipe every ten ordinary Intake files.",
	},
	{
		id: "N3",
		name: "Carbon Reincarnation",
		price: 1000,
		requires: ["R2", "N1"],
		effect:
			"An inherited life becomes its own next of kin for another 10 souls.",
	},
];

export function newLives(): Lives {
	return {
		active: false,
		pending: null,
		auto: false,
		discoveries: [],
		last: null,
		occupation: "accountant",
		regret: "pond",
		form: "goose",
		inherit: false,
	};
}

const animals: Record<LifeForm, [name: string, habit: string, regret: string]> =
	{
		goose: ["Ginny", "guards the pond like a tax haven", "pond"],
		raccoon: ["Rory", "alphabetizes the bins before raiding them", "recipe"],
		possum: ["Pip", "plays dead until the audience applauds", "stage"],
		frog: ["Faye", "charges admission to the lily pads", "pond"],
		cat: ["Cleo", "expects nine separate death certificates", "stage"],
		pigeon: ["Perry", "delivers every apology to the wrong statue", "letter"],
	};
export function recipe(lives: Lives, owned: string[]): Life {
	const occupation =
		occupations.find((o) => o.id === lives.occupation) ?? occupations[0];
	const regret = regrets.find((r) => r.id === lives.regret) ?? regrets[0];
	const form = forms.find((f) => f.id === lives.form) ?? forms[0];
	const [name, habit, match] = animals[form.id];
	const previous = lives.inherit && owned.includes("N1") ? lives.last : null;
	const carbon = !!previous && owned.includes("N3");
	const trait = previous?.trait ?? occupation.trait;
	const bonus =
		5 + (regret.id === match ? 5 : 0) + (previous ? 5 : 0) + (carbon ? 10 : 0);
	return {
		name: `${name} the ${form.name}`,
		form: form.id,
		occupation: occupation.id,
		regret: regret.id,
		trait,
		bonus,
		cause: regret.cause,
		last: `Former ${occupation.name.toLowerCase()} · ${trait}. ${name} ${habit}.${carbon ? " Next of kin: self." : ""}`,
	};
}
export function known(lives: Lives): boolean {
	return lives.discoveries.some(
		(l) =>
			l.occupation === lives.occupation &&
			l.form === lives.form &&
			l.regret === lives.regret,
	);
}
export function lifeAction(
	lives: Lives,
	action: LifeAction,
	owned: string[],
): void {
	switch (action.type) {
		case "select-occupation":
			if (occupations.some((o) => o.id === action.value))
				lives.occupation = action.value;
			break;
		case "select-regret":
			if (regrets.some((r) => r.id === action.value))
				lives.regret = action.value;
			break;
		case "select-form":
			if (forms.some((f) => f.id === action.value)) lives.form = action.value;
			break;
		case "recall": {
			const entry = lives.discoveries[action.index];
			if (!entry) return;
			lives.form = entry.form;
			lives.occupation = entry.occupation;
			lives.regret = entry.regret;
			break;
		}
		case "inherit":
			if (lives.last && owned.includes("N1")) lives.inherit = action.enabled;
			return;
		case "toggle-auto":
			if (owned.includes("N2") && known(lives)) lives.auto = !lives.auto;
			return;
		case "release": {
			if (lives.pending) return;
			const life = recipe(lives, owned);
			if (!known(lives)) lives.discoveries.push(life);
			lives.active = true;
			lives.pending = life;
			lives.last = life;
			return;
		}
	}
	if (!known(lives)) lives.auto = false;
}
export function repeatLife(lives: Lives, owned: string[]): void {
	if (lives.auto && !lives.pending && owned.includes("N2") && known(lives))
		lifeAction(lives, { type: "release" }, owned);
}
