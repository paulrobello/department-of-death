import type { Clerk } from "./personnel";

export const equipment = {
	lantern: "Lantern",
	compass: "Compass",
	kit: "Evidence kit",
};
export const places = {
	cemetery: {
		name: "Mournington Cemetery",
		duration: 30,
		reward: 120,
		tool: "compass",
		description:
			"Six plots moved overnight. The caretaker blames continental drift.",
		witness:
			"“They all moved north,” says the caretaker. “I charge extra for north.”",
		routes: ["Follow the fresh soil", "Audit the plot numbers"],
		clues: [
			"Six sets of footprints end at a brass compass.",
			"Plots 4 to 9 all have the same forwarding address.",
		],
		report: "The compass points to the basement even when held upside down.",
		prize: "Lost compass for your office",
	},
	hotel: {
		name: "The Last Resort",
		duration: 45,
		reward: 180,
		tool: "lantern",
		description: "Room 13 checked out. Its occupant insists he stayed put.",
		witness:
			"“The guest went to sleep on the third floor,” the concierge whispers. “The room took the lift.”",
		routes: ["Inspect the lift shaft", "Examine the room key"],
		clues: [
			"Fresh luggage marks continue below B3.",
			"The key is stamped B4 under a layer of gold paint.",
		],
		report:
			"A hotel invoice lists 4,000 years of room service for an intern named Gary.",
		prize: "A lead on Gary’s missing file",
	},
	station: {
		name: "Terminus Station",
		duration: 60,
		reward: 240,
		tool: "kit",
		description:
			"The midnight train arrived yesterday. One passenger remembers tomorrow.",
		witness:
			"“I’ve punched this ticket every night since I retired,” says Scout. “I’d love a change of scenery.”",
		routes: ["Check the ticket punch", "Trace the missing platform"],
		clues: [
			"The punch leaves the outline of a fourth basement button.",
			"A porter hands you a map with a stop beneath the department.",
		],
		report: "Scout recognizes the stop and volunteers to join your staff.",
		prize: "Recruit Scout for the field and Personnel",
	},
} as const;
type Place = keyof typeof places;
type Gear = keyof typeof equipment;
type Team = Clerk | "training";
export interface FieldJob {
	id: string;
	location: Place;
	team: Team;
	equipment: Gear;
	remaining: number;
	reward: number;
	stage: "travel" | "interview" | "evidence" | "ready";
	route?: 0 | 1;
}
export interface Field {
	active: boolean;
	compass: boolean;
	recruit: boolean;
	leads: Place[];
	routes: Partial<Record<Place, 0 | 1>>;
	jobs: FieldJob[];
	location: Place;
	team: Team;
	equipment: Gear;
	serial: number;
	lastClaim: string;
}
export type FieldAction =
	| { type: "location"; id: Place }
	| { type: "team"; id: Team }
	| { type: "equipment"; id: Gear }
	| { type: "dispatch"; interactive?: boolean }
	| { type: "choice"; id: string; route: 0 | 1 }
	| { type: "report" | "claim"; id: string };
export const fieldSkills = [
	{
		id: "X1",
		name: "Survey Team",
		price: 500,
		effect:
			"Reveal preferred equipment and increase base pay by 25% on new trips.",
		requires: [],
	},
	{
		id: "X2",
		name: "Field Kit",
		price: 800,
		effect: "Cut new assignment times by 25% and add 25 souls per trip.",
		requires: ["X1"],
	},
	{
		id: "X3",
		name: "Parallel Assignments",
		price: 1200,
		effect: "Run two assignments at once with separate teams.",
		requires: ["X2"],
	},
];
export function newField(): Field {
	return {
		active: false,
		compass: false,
		recruit: false,
		leads: [],
		routes: {},
		jobs: [],
		location: "cemetery",
		team: "training",
		equipment: "lantern",
		serial: 0,
		lastClaim: "",
	};
}
export function busy(f: Field, id: Team): boolean {
	return f.jobs.some((job) => job.team === id);
}
export function ready(f: Field): number {
	return f.jobs.filter((job) => job.stage === "ready").length;
}
export function itinerary(f: Field, owned: string[]) {
	const site = places[f.location];
	const match = f.equipment === site.tool;
	const duration =
		Math.ceil(site.duration * (owned.includes("X2") ? 0.75 : 1)) -
		(owned.includes("T3") ? 10 : 0);
	const reward =
		Math.round(site.reward * (owned.includes("X1") ? 1.25 : 1)) +
		(owned.includes("X2") ? 25 : 0) +
		(f.team === "training" ? 0 : 15) +
		(match ? 30 : 0);
	return { duration, reward, match, capacity: owned.includes("X3") ? 2 : 1 };
}
export function fieldAction(
	f: Field,
	action: FieldAction,
	owned: string[],
	available: Clerk[],
): number {
	const eligible = (team: Team) =>
		!busy(f, team) && (team === "training" || available.includes(team));
	if (action.type === "location") {
		if (Object.hasOwn(places, action.id)) f.location = action.id;
	} else if (action.type === "team") {
		if (eligible(action.id)) f.team = action.id;
	} else if (action.type === "equipment") {
		if (Object.hasOwn(equipment, action.id)) f.equipment = action.id;
	} else if (action.type === "dispatch") {
		const trip = itinerary(f, owned);
		if (f.jobs.length >= trip.capacity || !eligible(f.team)) return 0;
		if (
			action.interactive &&
			(f.routes[f.location] !== undefined ||
				f.jobs.some((job) => job.location === f.location))
		)
			return 0;
		f.active = true;
		f.lastClaim = "";
		f.jobs.push({
			id: String(++f.serial),
			location: f.location,
			team: f.team,
			equipment: f.equipment,
			stage: action.interactive ? "interview" : "travel",
			remaining: action.interactive ? 0 : trip.duration * 1000,
			reward: trip.reward,
		});
		f.team = "training";
	} else {
		const job = f.jobs.find((item) => item.id === action.id);
		if (!job) return 0;
		if (action.type === "choice" && job.stage === "interview") {
			job.route = action.route;
			job.stage = "evidence";
		} else if (action.type === "report" && job.stage === "evidence")
			job.stage = "ready";
		else if (action.type === "claim" && job.stage === "ready") {
			f.jobs.splice(f.jobs.indexOf(job), 1);
			const first = !f.leads.includes(job.location);
			if (first) f.leads.push(job.location);
			if (job.route !== undefined) f.routes[job.location] = job.route;
			if (job.location === "cemetery") f.compass = true;
			if (job.location === "station") f.recruit = true;
			f.lastClaim = `Filed · +${job.reward} souls. ${first ? `${places[job.location].prize}.` : "Team back on call."}`;
			return job.reward;
		}
	}
	return 0;
}
export function advanceField(f: Field, ms: number): void {
	if (ms <= 0) return;
	for (const job of f.jobs)
		if (job.stage === "travel") {
			job.remaining = Math.max(0, job.remaining - ms);
			if (!job.remaining) job.stage = "ready";
		}
}
