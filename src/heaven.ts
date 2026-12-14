export const amenities = ["Garden", "Library", "Kitchen"];
const names = [
	"Mara",
	"Tobin",
	"Priya",
	"Gus",
	"Nell",
	"Otto",
	"June",
	"Cal",
	"Mae",
	"Vera",
	"Leo",
	"Bea",
];
export interface Heaven {
	active: boolean;
	group: number;
	seats: (number | null)[];
	paid: number;
	best: number;
}
export type HeavenAction =
	| { type: "assign"; resident: number; amenity: number }
	| { type: "welcome" | "next"; group: number }
	| { type: "clear" | "suggest" };
export const heavenSkills: {
	id: string;
	name: string;
	price: number;
	effect: string;
	requires: string[];
}[] = [
	{
		id: "W1",
		name: "Welcome desk",
		price: 500,
		requires: [],
		effect: "Add 10 souls per resident, wherever they sit.",
	},
	{
		id: "W2",
		name: "Preference forms",
		price: 900,
		requires: ["W1"],
		effect: "Draft the best seating plan. You still decide who gets in.",
	},
	{
		id: "W3",
		name: "Cloud concierge",
		price: 1500,
		requires: ["W1"],
		effect: "Each first choice earns 40 extra souls.",
	},
];
function empty(): (number | null)[] {
	return [null, null, null, null];
}
export function newHeaven(): Heaven {
	return { active: false, group: 1, seats: empty(), paid: 0, best: 0 };
}
export function residents(group: number) {
	return Array.from({ length: 4 }, (_, i) => {
		const first = (group + i * 2) % 3;
		const second = (first + 1 + ((group + i) % 2)) % 3;
		return {
			name: names[((group - 1) * 3 + i) % names.length],
			first,
			second,
			priority: 1 + ((group * 3 + i * 7) % 4),
		};
	});
}
export function capacity(group: number, id: number): number {
	return id === Math.floor((group - 1) / 2) % 3 ? 2 : 1;
}
export function values(group: number, owned: string[]): number[][] {
	return residents(group).map((r) =>
		amenities.map(
			(_, j) =>
				(owned.includes("W1") ? 35 : 25) +
				(r.first === j
					? 60 + 10 * r.priority + (owned.includes("W3") ? 40 : 0)
					: r.second === j
						? 35
						: 0),
		),
	);
}
export function score(seats: Heaven["seats"], points: number[][]): number {
	return seats.reduce<number>(
		(sum, seat, i) => sum + (seat === null ? 0 : points[i][seat]),
		0,
	);
}
export function optimum(group: number, points: number[][]): number[] {
	const plan: number[] = [];
	let best: number[] = [];
	function place(): void {
		if (plan.length === 4) {
			if (score(plan, points) > score(best, points)) best = [...plan];
			return;
		}
		for (let i = 0; i < amenities.length; i++)
			if (plan.filter((x) => x === i).length < capacity(group, i)) {
				plan.push(i);
				place();
				plan.pop();
			}
	}
	place();
	return best;
}
export function welcome(h: Heaven, a: HeavenAction, owned: string[]): number {
	if (a.type === "next") {
		if (h.paid && a.group === h.group) {
			h.group++;
			h.seats = empty();
			h.paid = 0;
		}
		return 0;
	}
	if (h.paid) return 0;
	if (a.type === "clear") h.seats = empty();
	if (a.type === "assign") {
		const { resident, amenity } = a;
		if (
			!Number.isInteger(resident) ||
			resident < 0 ||
			resident >= 4 ||
			!Number.isInteger(amenity) ||
			!amenities[amenity]
		)
			return 0;
		if (h.seats[resident] === amenity) h.seats[resident] = null;
		else if (
			h.seats.filter((v) => v === amenity).length < capacity(h.group, amenity)
		)
			h.seats[resident] = amenity;
	}
	if (a.type === "suggest" && owned.includes("W2"))
		h.seats = optimum(h.group, values(h.group, owned));
	if (a.type !== "welcome" || a.group !== h.group || h.seats.includes(null))
		return 0;
	const points = values(h.group, owned);
	h.active = true;
	h.paid = score(h.seats, points);
	h.best = score(optimum(h.group, points), points);
	return h.paid;
}
