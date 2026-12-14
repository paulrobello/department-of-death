import { petitionAt, type Docket } from "./appeals";
import { occupations, regrets, type Life } from "./lives";
export interface Link {
	title: string;
	name: string;
	details: string[];
}
export function appealLink(d: Docket, index: number): Link {
	const file = petitionAt(index);
	const ruling = d.history.find((r) => r.index === index);
	const result = file.outcomes.find((o) => o.id === ruling?.outcome);
	const details = [file.cause, ...file.evidence];
	if (ruling) {
		details.push(
			`${result?.label ?? (ruling.outcome === "exhibit" ? "Records exhibit" : ruling.outcome)} · ${ruling.award} souls`,
		);
		if (result) details.push(result.consequence);
	}
	return { title: "Original appeal", name: file.name, details };
}
export function lifeLink(life: Life): Link {
	const role = occupations.find((o) => o.id === life.occupation);
	const regret = regrets.find((r) => r.id === life.regret);
	return {
		title: "Reincarnation file",
		name: life.name,
		details: [
			role?.name ?? life.occupation,
			regret?.name ?? life.regret,
			life.last,
			`Intake bonus · +${life.bonus} souls`,
		],
	};
}
