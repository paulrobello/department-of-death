export interface PressPiece {
	id: string;
	label: string;
	text: string;
	tradeoff: string;
	value: number;
}

export interface PressStory {
	id: string;
	title: string;
	brief: string;
	pieces: PressPiece[];
}

export interface Press {
	active: boolean;
	edition: number;
	selected: string[];
	reputation: number;
	last: { award: number; reaction: string } | null;
	callback: string;
}
export type PressAction =
	{ type: "piece"; id: string } | { type: "publish" | "next"; edition: number };
export const pressSkills: {
	id: string;
	name: string;
	price: number;
	requires: string[];
	effect: string;
}[] = [
	{
		id: "V1",
		name: "Rumor Desk",
		price: 300,
		requires: [],
		effect: "Earn 10 more per edition plus 5 per positive reputation point.",
	},
	{
		id: "V2",
		name: "Fact Checkers",
		price: 750,
		requires: ["V1"],
		effect: "A truthful piece adds 20 souls and steadies reputation.",
	},
	{
		id: "V3",
		name: "Spin Department",
		price: 1400,
		requires: ["V1"],
		effect: "A bold piece adds 35 souls, even when the callback gets awkward.",
	},
];

const stories: PressStory[] = [
	{
		id: "teacup",
		title: "The Teacup in Evidence",
		brief: "A ceremonial cup has gone missing from a locked cabinet.",
		pieces: [
			{
				id: "teacup-fact",
				label: "Check the inventory",
				text: "The cup was logged twice, then not at all.",
				tradeoff: "Careful, dull, defensible.",
				value: 20,
			},
			{
				id: "teacup-spin",
				label: "Call it a wellness initiative",
				text: "The missing cup is taking a restorative sabbatical.",
				tradeoff: "Funny, evasive, memorable.",
				value: 35,
			},
			{
				id: "teacup-callback",
				label: "Blame the saucer",
				text: "The saucer has declined to comment through counsel.",
				tradeoff: "A callback for the next edition.",
				value: 25,
			},
		],
	},
	{
		id: "elevator",
		title: "Elevator to Nowhere",
		brief: "The lift stopped at a floor the building does not admit exists.",
		pieces: [
			{
				id: "elevator-fact",
				label: "Print the floor plan",
				text: "The blueprint has one extra floor and three fewer explanations.",
				tradeoff: "Accurate, mildly alarming.",
				value: 20,
			},
			{
				id: "elevator-spin",
				label: "Announce a soft opening",
				text: "Public Relations is pleased to unveil a floor still under construction.",
				tradeoff: "Bold, confusing, lucrative.",
				value: 35,
			},
			{
				id: "elevator-callback",
				label: "Invite the lift to testify",
				text: "The elevator has requested a witness chair.",
				tradeoff: "A callback for the courtroom.",
				value: 25,
			},
		],
	},
	{
		id: "goose",
		title: "Goose Denies Everything",
		brief:
			"A goose has acquired a visitor badge and a suspiciously senior title.",
		pieces: [
			{
				id: "goose-fact",
				label: "Quote the badge log",
				text: "The badge was issued to G. Goose, department unspecified.",
				tradeoff: "Solid reporting, little spectacle.",
				value: 20,
			},
			{
				id: "goose-spin",
				label: "Call it leadership",
				text: "Management welcomes the goose to the executive flock.",
				tradeoff: "A promotion nobody authorized.",
				value: 35,
			},
			{
				id: "goose-callback",
				label: "Ask for a statement",
				text: "The goose hissed. Editors marked it ‘on message.’",
				tradeoff: "A callback with feathers.",
				value: 25,
			},
		],
	},
	{
		id: "memo",
		title: "Memo Escapes into the Wild",
		brief:
			"An internal memo has been seen outside its approved filing cabinet.",
		pieces: [
			{
				id: "memo-fact",
				label: "Publish the route",
				text: "The memo travelled from Desk A to Desk B without a transit permit.",
				tradeoff: "Transparent, painfully procedural.",
				value: 20,
			},
			{
				id: "memo-spin",
				label: "Call it outreach",
				text: "The memo is conducting an unauthorized listening tour.",
				tradeoff: "Cheerful, legally adjacent.",
				value: 35,
			},
			{
				id: "memo-callback",
				label: "Quote the margin",
				text: "The margin notes have retained their own representative.",
				tradeoff: "A callback with paperwork.",
				value: 25,
			},
		],
	},
	{
		id: "bell",
		title: "The Bell Rings Early",
		brief: "The shift bell rang before anyone had finished arriving.",
		pieces: [
			{
				id: "bell-fact",
				label: "Report the time",
				text: "The bell was seven minutes early and has no regrets.",
				tradeoff: "Useful, unglamorous truth.",
				value: 20,
			},
			{
				id: "bell-spin",
				label: "Declare a head start",
				text: "The department has achieved tomorrow ahead of schedule.",
				tradeoff: "Optimistic, impossible to audit.",
				value: 35,
			},
			{
				id: "bell-callback",
				label: "Ask for an encore",
				text: "The bell is considering a follow-up performance at lunch.",
				tradeoff: "A callback that may become policy.",
				value: 25,
			},
		],
	},
];

export function newPress(): Press {
	return {
		active: false,
		edition: 1,
		selected: [],
		reputation: 0,
		last: null,
		callback: "",
	};
}
export function currentStory(p: Press): PressStory {
	return stories[(p.edition - 1) % stories.length];
}
const replies = [
	[
		"The cabinet has been added to the chain of custody.",
		"The saucer has hired a very expensive lawyer.",
	],
	[
		"A lift inspector found a receipt for an extra button.",
		"Tourists are queueing for a floor that doesn’t exist.",
	],
	[
		"The goose has been demoted to waterfowl.",
		"The goose now has a parking space and two assistants.",
	],
	[
		"The memo was returned to its natural habitat.",
		"The memo is polling ahead of management.",
	],
	[
		"The clock has agreed to mediation.",
		"The union wants overtime for tomorrow.",
	],
];
export function forecast(p: Press, owned: string[]) {
	const pieces = currentStory(p).pieces.filter((part) =>
		p.selected.includes(part.id),
	);
	const spin = pieces.some((part) => part.id.endsWith("-spin"));
	const fact = pieces.some((part) => part.id.endsWith("-fact"));
	const checked = fact && owned.includes("V2");
	const reputation = Math.max(
		-5,
		Math.min(5, p.reputation + (spin ? (checked ? 0 : -1) : 1)),
	);
	const award =
		pieces.reduce((sum, part) => sum + part.value, 0) +
		(owned.includes("V1") ? 10 + 5 * Math.max(0, p.reputation) : 0) +
		(checked ? 20 : 0) +
		(spin && owned.includes("V3") ? 35 : 0) +
		5 * (p.reputation + 5);
	const reaction = replies[(p.edition - 1) % stories.length][spin ? 1 : 0];
	return { pieces, award, reputation, reaction };
}
export function publish(p: Press, a: PressAction, owned: string[]): number {
	if (a.type === "piece") {
		if (p.last || !currentStory(p).pieces.some((part) => part.id === a.id))
			return 0;
		if (p.selected.includes(a.id))
			p.selected = p.selected.filter((id) => id !== a.id);
		else p.selected = [...p.selected.slice(-1), a.id];
		return 0;
	}
	if (a.edition !== p.edition) return 0;
	if (a.type === "next") {
		if (p.last) {
			p.callback = p.last.reaction;
			p.last = null;
			p.selected = [];
			p.edition++;
		}
		return 0;
	}
	if (p.last) return 0;
	const result = forecast(p, owned);
	if (result.pieces.length !== 2) return 0;
	p.last = { award: result.award, reaction: result.reaction };
	p.reputation = result.reputation;
	p.active = true;
	return result.award;
}
