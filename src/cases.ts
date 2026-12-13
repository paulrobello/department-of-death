import type { Case } from "./contract";
import { firstNames, surnames } from "./names";
import { oddities } from "./oddities";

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
const animals =
	`Squirrel|Goose|Pigeon|Ferret|Wombat|Raccoon|Llama|Goldfish|Possum|Hamster|Penguin|Moth|Marmot|Gopher|Gerbil|Eel|Duck|Poodle|Seal|Cricket|Badger|Lobster|Peacock|Rooster|Sloth|Frog|Snail|Shrimp|Crab|Turkey|Yak|Pelican|Puffin|Rat|Moose|Goat|Donkey|Octopus|Walrus|Mongoose|Wasp|Camel|Parrot|Beaver|Ostrich|Skunk|Weasel|Clam|Newt|Mule`.split(
		"|",
	);
const objects =
	`Plunger|Stapler|Toaster|Bidet|Kettle|Fax|Fondue|Tuba|Waffle|Ladder|Doormat|Coffin|Air fryer|Beanbag|Toilet|Gazebo|Bow tie|Egg timer|Pogo stick|Mop|Lawn chair|Treadmill|Fridge|Accordion|Turnstile|Monocle|Doorbell|Hat rack|Birdbath|Typewriter|Copier|Printer|Bagel|Curtain|Belt|Wind chime|Umbrella|Teapot|Iron|Sofa|Trombone|Dustpan|Wallpaper|Keychain|Wig|Zipper|Candelabra|Shoehorn|Bean dip|Baguette|Mailbox|Lampshade|Gong|Mannequin|Snow globe|Ashtray|Lunchbox|Bath mat|Footstool|Taco|Wheelie bin|Yo-yo|Hot tub|Tinsel|Hand dryer|Fondant|Bubble wrap|Hula hoop|Dog leash|Teacup`.split(
		"|",
	);
const animalIncidents: [string, string][] = [
	["ambush", "I count six. Where's the seventh?"],
	["uprising", "They've got the keys to the city."],
	["stampede", "They usually go single file."],
	["revenge", "It was ONE bad review."],
	["custody", "I thought we agreed on weekends."],
	["mutiny", "Who taught them to vote?"],
	["duel", "Best two out of three?"],
	["interview", "The résumé said domesticated."],
	["wedding", "I'm on the groom's side. I think."],
	["protest", "It says I'm the problem."],
	["summoning", "I may have got the Latin wrong."],
	["blackmail", "Those pictures were private."],
	["rodeo", "Someone hold my teeth."],
	["heist", "Forget the money. They took my heart."],
	["trial", "I'd like a jury of my own species."],
	["takeover", "They're keeping my parking spot."],
	["disguise", "Apparently it's mating season."],
	["parade", "I was told to bring up the rear."],
	["cult", "I thought I was the guest of honor."],
	["feud", "It's about the fence again."],
];
const objectIncidents: [string, string][] = [
	["mishap", "There should be a little diagram."],
	["recoil", "I didn't know it did that twice."],
	["avalanche", "The bottom one's mine."],
	["recall", "That's my serial number."],
	["implosion", "Does anyone else feel a draft?"],
	["rebellion", "I never should've given it a name."],
	["curse", "The estate sale lady did warn me."],
	["overload", "It said family size."],
	["ordeal", "Day nine. Spirits remain high."],
	["accident", "Leave that part out of the obituary."],
	["incident", "Tell the papers it was a shark."],
	["malice", "It's been waiting for us to be alone."],
	["trick", "Now for the hard part."],
	["testing", "Why are you behind glass?"],
	["sabotage", "My ex installed it."],
	["roulette", "What are the odds?"],
	["theft", "I nearly got it through customs."],
	["upgrade", "The old one never growled."],
	["allergy", "I keep forgetting that's a thing."],
	["worship", "It demands a second offering."],
];
const causes = new Map<string, string>(oddities);
for (const [, cause, last] of files.slice(1))
	if (!causes.has(cause)) causes.set(cause, last);
for (const [subjects, endings] of [
	[animals, animalIncidents],
	[objects, objectIncidents],
] as const) {
	for (const subject of subjects)
		for (const [ending, last] of endings) {
			const cause = `${subject} ${ending}`;
			if (cause.length <= 21 && !causes.has(cause)) causes.set(cause, last);
		}
}
export const nameCount = firstNames.length * surnames.length;
export const causeCount = causes.size;
function shuffle<T>(items: T[], seed: number): T[] {
	let n = seed;
	for (let i = items.length - 1; i > 0; i--) {
		n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
		const j = Math.floor((n / 4294967296) * (i + 1));
		[items[i], items[j]] = [items[j], items[i]];
	}
	return items;
}
function deck(seed: number) {
	const first = shuffle([...firstNames], seed);
	const last = shuffle([...surnames], seed ^ 0xf00d);
	const entries = shuffle([...causes], seed ^ 0xbadc0de);
	// Put a few handwritten cases near the front without duplicating their entries.
	for (const [i, [cause]] of shuffle([...oddities], seed ^ 444)
		.slice(0, 24)
		.entries()) {
		const j = entries.findIndex((row) => row[0] === cause);
		const slot = i * 3;
		[entries[j], entries[slot]] = [entries[slot], entries[j]];
	}
	return { first, last, entries, seed };
}
let currentDeck: ReturnType<typeof deck> | undefined;
export function certificate(index: number, seed: number): Case {
	if (index === 0) {
		const [name, cause, last] = files[0];
		return { name, cause, last };
	}
	const n = index - 1;
	if (currentDeck?.seed !== seed) currentDeck = deck(seed);
	const d = currentDeck;
	const a = n % d.first.length;
	const b = (a + Math.floor(n / d.first.length)) % d.last.length;
	const [cause, last] = d.entries[n % d.entries.length];
	return { name: `${d.first[a]} ${d.last[b]}`, cause, last };
}

const visitors: Case[] = [
	{
		animal: "raccoon",
		name: "Jimothy the Raccoon",
		cause: "Dumpster compaction",
		last: "Hang on. There's a perfectly good bagel in here.",
	},
	{
		animal: "goose",
		name: "Agnes the Goose",
		cause: "Picked on a jet",
		last: "I said this was MY runway.",
	},
	{
		animal: "possum",
		name: "Earl the Possum",
		cause: "Method acting",
		last: "Usually they leave before the autopsy.",
	},
	{
		animal: "frog",
		name: "Doris the Frog",
		cause: "Royal kiss",
		last: "You're supposed to turn ME into a prince.",
	},
	{
		animal: "cat",
		name: "Mavis the Cat",
		cause: "Accounting error",
		last: "That was eight. Count them again.",
	},
	{
		animal: "pigeon",
		name: "Bert the Pigeon",
		cause: "Statue fought back",
		last: "Since when does the general move?",
	},
];
const interval = 36;
// One guest per packet. Human files advance only on the other 35 stamps.
export function intakeFile(index: number, seed: number): Case {
	const packet = Math.floor(index / interval);
	const offset = index % interval;
	const roll =
		Math.imul(seed ^ Math.imul(packet, 0x9e3779b1), 0x85ebca6b) >>> 0;
	const slot = 7 + ((roll >>> 12) % 22);
	if (offset === slot) {
		const order = shuffle(
			visitors.slice(1),
			seed ^ Math.floor(packet / visitors.length),
		);
		return [visitors[0], ...order][packet % visitors.length];
	}
	return certificate(index - packet - Number(offset > slot), seed);
}
