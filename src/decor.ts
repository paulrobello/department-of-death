export interface Decor {
	furniture: string;
	lighting: string;
	window: string;
	owned: string[];
}

export type DecorAction =
	| { kind: "furniture"; id: string }
	| { kind: "lighting"; id: string }
	| { kind: "window"; id: string };

export const decorChoices = {
	furniture: [
		["filing-cabinet", "Filing cabinet", 0],
		["velvet-sofa", "Velvet sofa", 1800],
		["bone-desk", "Bone desk", 2400],
		["shrine", "Soul shrine", 3200],
	],
	lighting: [
		["fluorescent", "Fluorescent", 0],
		["halo-lamp", "Halo lamp", 1200],
		["moon-lantern", "Moon lantern", 2200],
		["red-alert", "Red alert", 3000],
	],
	window: [
		["afterlife", "Afterlife", 0],
		["storm", "Storm front", 1400],
		["city", "Soul city", 2000],
		["garden", "Memorial garden", 2600],
	],
} as const;

export function newDecor(): Decor {
	return {
		furniture: "filing-cabinet",
		lighting: "fluorescent",
		window: "afterlife",
		owned: ["filing-cabinet", "fluorescent", "afterlife"],
	};
}

function price(kind: DecorAction["kind"], id: string): number | undefined {
	return decorChoices[kind].find(([choice]) => choice === id)?.[2];
}

/** Apply an equipped decor choice and return the wallet cost. */
export function decorate(
	d: Decor,
	action: DecorAction,
	wallet: number,
): number {
	const cost = price(action.kind, action.id);
	const alreadyOwned = d.owned.includes(action.id);
	if (cost === undefined || (!alreadyOwned && wallet < cost)) return 0;
	d[action.kind] = action.id;
	if (!alreadyOwned) d.owned.push(action.id);
	return alreadyOwned ? 0 : cost;
}
