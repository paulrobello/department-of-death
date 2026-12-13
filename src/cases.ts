import type { Case } from "./contract";

const files: [string, string, string][] = [
	["Harold Jenkins", "Replied All", "Please remove me from this thread."],
	["Edna Pritchard", "Outlived warranty", "I kept the receipt."],
	["Milton Graves", "Buried in work", "At least it's a permanent position."],
	["Vera Bell", "Saw the light", "That's the fridge, isn't it?"],
	["Hugh Mann", "Failed CAPTCHA", "But I am. I bloody am."],
	["Nora Finch", "Ate the sample", "What do you mean, paint?"],
	["Frank Lee", "Exit interview", "I'd appreciate anonymity."],
	["Iris Vale", "Fatal curiosity", "Then why give it a zipper?"],
	["Arthur Denton", "Team building", "I thought you said catch."],
	["Bea Little", "Budget cuts", "Which half of me is redundant?"],
	["Stan Still", "Held his breath", "You said my call was important."],
	["Mae Day", "Natural causes", "According to the defendant."],
	["Pat Pending", "Patent dispute", "It's a self-folding chair."],
	["Joy Payne", "Mandatory fun", "Do we clock out for this?"],
	["Al Barlow", "Won the argument", "See? A bear CAN open a door."],
	["June Sharp", "Skipped tutorial", "I know what the red one does."],
	["Otis Reed", "Fine print", "It says lifetime supply."],
	["Rose Westley", "Second opinion", "I preferred the first obituary."],
	["Don Early", "Beat the traffic", "The train's always late."],
	["Ida Chance", "Trust exercise", "Where's the rest of HR?"],
	["Len Price", "Died of exposure", "Could you pay me in cash instead?"],
	["Ann Other", "Clerical error", "That's my twin."],
	["Anne Other", "Correction issued", "That's my sister."],
	["Gary", "Filed in advance", "Put that back. I'm on lunch."],
];
export const cases: Case[] = files.map(([name, cause, last]) => ({
	name,
	cause,
	last,
}));

// After the introductory pile, rotate through permutations without repeating a file in a pile.
export function certificate(index: number): Case {
	const pile = Math.floor(index / cases.length);
	const steps = [1, 7, 11, 13, 17, 19, 23, 5];
	return cases[(index * steps[pile % steps.length] + 5 * pile) % cases.length];
}
