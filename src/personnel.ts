export const posts = {
	stamp: "Stamp counter",
	auto: "Sorting desk",
	appeal: "Appeals bench",
};
export type Post = keyof typeof posts;
export const candidates = {
	scout: {
		name: "Scout",
		title: "Field correspondent",
		price: 0,
		stamp: 7,
		auto: 7,
		appeal: 22,
		bio: "Finds missing persons. Often one of them.",
		goal: "appeal",
		wish: "Let me interview a witness who stayed put.",
		story: "Scout interviewed a filing cabinet. It gave a full statement.",
	},
	mabel: {
		name: "Mabel",
		title: "Relief clerk",
		price: 0,
		stamp: 3,
		auto: 2,
		appeal: 8,
		bio: "Can cover any desk. Refuses to cover two.",
		goal: "stamp",
		wish: "I’d like my own stamp.",
		story: "Mabel embossed her name on the handle. It says MABEL, ACTING.",
	},
	brenda: {
		name: "Brenda",
		title: "Deceased accountant",
		price: 450,
		stamp: 2,
		auto: 4,
		appeal: 30,
		bio: "Finds missing souls in appeals. Takes lunch in three time zones.",
		goal: "appeal",
		wish: "I want to audit my own funeral.",
		story: "Brenda found her funeral receipt. She deducted the flowers.",
	},
	kevin: {
		name: "Kevin",
		title: "Poltergeist",
		price: 650,
		stamp: 1,
		auto: 12,
		appeal: 5,
		bio: "Runs the sorter remotely. Paperwork tends to levitate.",
		goal: "auto",
		wish: "A desk where I can work through walls.",
		story:
			"Kevin moved the sorter through a wall. Throughput is up. The wall is gone.",
	},
	dave: {
		name: "Dave",
		title: "Still alive",
		price: 900,
		stamp: 15,
		auto: 3,
		appeal: 4,
		bio: "Exceptional pulse. Uncomfortable discussing how people died.",
		goal: "stamp",
		wish: "Please list me as a temporary employee.",
		story: "Dave’s contract now ends at death. He read the fine print twice.",
	},
} as const;
export type Clerk = keyof typeof candidates;
export const trophies = {
	compass: ["Lost compass", "Recover it on a field assignment"],
	ledger: ["Vane ledger", "Solve The Double Death"],
	stamp: ["Golden stamp", "Reach Junior Reaper"],
	cookie: ["Fortune cookie", "Rule on Bernard’s appeal"],
	clock: ["Overtime clock", "Reach Senior Reaper"],
	cup: ["Staff mug", "Fulfil a clerk’s ambition"],
	ghost: ["Office ghost", "Hire Kevin"],
	commendation: ["Divine Audit medallion", "Earn the auditor's commendation"],
	seal: ["Status quo wax seal", "Preserve the department"],
	bell: ["Relief bell", "Reform the department"],
	lantern: ["Public lantern", "Disclose the department"],
	pet: ["Halo cat", "Discover three Reincarnation outcomes"],
	relic: ["Cursed hourglass", "Collect a Temporal Affairs bonus"],
	painting: ["Executive goose portrait", "Publish three editions"],
} as const;
export type Trophy = keyof typeof trophies;
export type Shelf = (Trophy | null)[];
export interface Staff {
	active: boolean;
	remembered?: Clerk;
	trainee?: Clerk;
	hired: Clerk[];
	posts: Partial<Record<Post, Clerk>>;
	fulfilled: Clerk[];
	shelf: Shelf;
}
export function newStaff(active = false): Staff {
	return {
		active,
		hired: ["mabel"],
		posts: {},
		fulfilled: [],
		shelf: [null, null, null],
	};
}
export const personnelSkills = [
	{
		id: "P1",
		name: "On the Job",
		requires: [],
		price: 300,
		effect: "Double the clerk bonus at the stamp counter.",
	},
	{
		id: "P2",
		name: "Relief Pool",
		requires: [],
		price: 400,
		effect: "Double the clerk bonus at the sorting desk.",
	},
	{
		id: "P3",
		name: "Union Contract",
		requires: ["P1", "P2", "A2"],
		price: 1000,
		effect: "Staff all three posts for +10 souls/sec and +20 per ruling.",
	},
];
export const postIds = Object.keys(posts) as Post[];
export function stationed(staff: Staff, clerk: Clerk): Post | undefined {
	return postIds.find((post) => staff.posts[post] === clerk);
}
export function move(
	staff: Staff,
	clerk: Clerk,
	post: Post | null,
): Staff["posts"] {
	const next = { ...staff.posts };
	const previous = stationed(staff, clerk);
	if (previous) delete next[previous];
	if (post) next[post] = clerk;
	return next;
}
export function bonuses(
	team: Staff["posts"],
	owned: string[],
	remembered?: Clerk,
) {
	const full = owned.includes("P3") && team.stamp && team.auto && team.appeal;
	return {
		stamp: team.stamp
			? candidates[team.stamp].stamp *
				(owned.includes("P1") || remembered === team.stamp ? 2 : 1)
			: 0,
		auto:
			(team.auto
				? candidates[team.auto].auto * (owned.includes("P2") ? 2 : 1)
				: 0) + (full ? 10 : 0),
		appeal:
			(team.appeal ? candidates[team.appeal].appeal : 0) + (full ? 20 : 0),
	};
}
