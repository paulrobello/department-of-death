import { busy, type Field } from "./field";
import {
	bonuses,
	move,
	postIds,
	type Clerk,
	type Post,
	type Staff,
} from "./personnel";
type Roster = Staff["posts"];
export interface Parallel {
	active: boolean;
	draft: Roster | null;
	saved: Roster | null;
}
export type ParallelAction =
	| { type: "open" | "save" | "restore" | "load" }
	| { type: "assign"; clerk: Clerk; post: Post }
	| { type: "clear"; post: Post }
	| { type: "optimize"; target: Post }
	| { type: "apply"; confirmed: boolean };
export const parallelSkills: {
	id: string;
	name: string;
	effect: string;
	price: number;
	requires: string[];
}[] = [
	{
		id: "O1",
		name: "Snapshots",
		effect: "Save an extra copy of a draft and recall it later.",
		price: 500,
		requires: [],
	},
	{
		id: "O2",
		name: "Optimizer",
		effect: "Draft a roster that favors stamps, sorting or appeals.",
		price: 800,
		requires: ["O1"],
	},
	{
		id: "O3",
		name: "Forecasts",
		effect: "Compare five minutes of automatic income under each plan.",
		price: 1200,
		requires: ["O1"],
	},
];
export function newParallel(): Parallel {
	return { active: false, draft: null, saved: null };
}
export function validPosts(posts: Roster, staff: Staff, field: Field): boolean {
	const clerks = Object.values(posts);
	return (
		Object.keys(posts).every((id) => postIds.some((post) => post === id)) &&
		new Set(clerks).size === clerks.length &&
		clerks.every((id) => staff.hired.includes(id) && !busy(field, id))
	);
}
function optimize(
	target: Post,
	staff: Staff,
	field: Field,
	owned: string[],
): Roster {
	const available = staff.hired.filter((id) => !busy(field, id));
	let best: Roster = {},
		score = -1;
	function tryPost(team: Roster, index: number): void {
		if (index === postIds.length) {
			const b = bonuses(team, owned, staff.remembered);
			const total = b[target] * 1000 + b.stamp + b.auto + b.appeal;
			if (total > score) {
				score = total;
				best = team;
			}
			return;
		}
		tryPost(team, index + 1);
		for (const id of available)
			if (!Object.values(team).includes(id))
				tryPost({ ...team, [postIds[index]]: id }, index + 1);
	}
	tryPost({}, 0);
	return best;
}
export function editParallel(
	p: Parallel,
	a: ParallelAction,
	staff: Staff,
	field: Field,
	owned: string[],
): boolean {
	if (a.type === "open" && !p.draft) {
		p.active = true;
		p.draft = { ...staff.posts };
	}
	if (!p.draft) return false;
	switch (a.type) {
		case "assign":
			if (
				postIds.includes(a.post) &&
				staff.hired.includes(a.clerk) &&
				!busy(field, a.clerk)
			)
				p.draft = move({ ...staff, posts: p.draft }, a.clerk, a.post);
			break;
		case "clear":
			if (postIds.includes(a.post)) delete p.draft[a.post];
			break;
		case "save":
			if (owned.includes("O1") && validPosts(p.draft, staff, field))
				p.saved = { ...p.draft };
			break;
		case "load":
			if (owned.includes("O1") && p.saved && validPosts(p.saved, staff, field))
				p.draft = { ...p.saved };
			break;
		case "restore":
			p.draft = { ...staff.posts };
			break;
		case "optimize":
			if (owned.includes("O2") && postIds.includes(a.target))
				p.draft = optimize(a.target, staff, field, owned);
			break;
		case "apply": {
			if (
				!a.confirmed ||
				!validPosts(p.draft, staff, field) ||
				postIds.every((id) => staff.posts[id] === p.draft?.[id])
			)
				return false;
			const previous = staff.posts;
			staff.posts = p.draft;
			p.draft = previous;
			return true;
		}
	}
	return false;
}
