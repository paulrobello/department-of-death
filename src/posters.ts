export const posters = {
	team: {
		name: "Death Is a Team Effort",
		price: 0,
		effect: "Original issue. No bonus.",
	},
	deadline: {
		name: "Beat the Deadline",
		price: 2500,
		effect: "+25% to Intake stamp earnings before staff and overrides.",
	},
	spirit: {
		name: "That’s the Spirit",
		price: 5000,
		effect: "+25% to Intake automation before staff and flat bonuses.",
	},
	break: {
		name: "Rest in Pieces",
		price: 7500,
		effect: "Every fifth stamp earns two extra base payouts.",
	},
	appeal: {
		name: "Give Death a Second Chance",
		price: 10000,
		effect: "+25 souls for each Appeals ruling.",
	},
} as const;
export type Poster = keyof typeof posters;
export interface Collection {
	hung: Poster;
	owned: Poster[];
}
export const posterIds = Object.keys(posters) as Poster[];
export function newCollection(): Collection {
	return { hung: "team", owned: ["team"] };
}
