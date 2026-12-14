export interface Maintenance {
	active: boolean;
	elevator: boolean;
	turns: number[];
	valve: boolean;
	bypass: number | null;
	feedback: string;
}
export type MaintenanceAction =
	| { type: "rotate" | "bridge"; index: number }
	| { type: "valve" | "test" | "reset" };
export const maintenanceSkills: {
	id: string;
	name: string;
	price: number;
	effect: string;
	requires: string[];
}[] = [
	{
		id: "T1",
		name: "Inspection Kit",
		price: 300,
		effect: "Reveal diagnostic clues in the service corridors.",
		requires: [],
	},
	{
		id: "T2",
		name: "Tool Cart",
		price: 650,
		effect: "Fit a movable four-way coupling in place of one lift gear.",
		requires: ["T1"],
	},
	{
		id: "T3",
		name: "Hazard Pay",
		price: 1200,
		effect: "Unlock a safer route that cuts travel time by 10 seconds.",
		requires: ["T1", "X1"],
	},
];

export function newMaintenance(): Maintenance {
	return {
		active: false,
		elevator: false,
		turns: [0, 1, 0, 0, 3, 0],
		valve: false,
		bypass: null,
		feedback: "",
	};
}
// Clockwise from north. The demonstration uses two straight shafts.
export function ports(m: Maintenance, i: number): number[] {
	if (i === m.bypass) return [0, 1, 2, 3];
	if (!m.active && (i === 2 || i === 3)) return [];
	const n = m.turns[i];
	return [n, (n + (!m.active && (i === 0 || i === 5) ? 2 : 1)) % 4];
}
export function circuit(m: Maintenance) {
	const live = new Set<number>();
	const feed = (i: number, entry: number): void => {
		if (live.has(i) || !ports(m, i).includes(entry)) return;
		live.add(i);
		if (i === 1 && !m.valve) return;
		for (const dir of ports(m, i)) {
			if (dir === 0 && i >= 3) feed(i - 3, 2);
			if (dir === 1 && i % 3 !== 2) feed(i + 1, 3);
			if (dir === 2 && i < 3) feed(i + 3, 0);
			if (dir === 3 && i % 3 !== 0) feed(i - 1, 1);
		}
	};
	feed(0, 3);
	const complete = live.has(5) && ports(m, 5).includes(1);
	const path = m.active ? [0, 3, 4, 1, 2, 5] : [0, 1, 4, 5];
	const fault = path.find(
		(i) =>
			!live.has(i) ||
			(i === 1 && !m.valve) ||
			!ports(m, i).includes(
				(m.active ? [2, 1, 2, 1, 0, 1] : [1, 2, 0, 0, 1, 1])[i],
			),
	);
	return { live, complete, fault };
}
export function repair(
	m: Maintenance,
	a: MaintenanceAction,
	owned: string[],
): number {
	if (m.elevator) return 0;
	m.feedback = "";
	if (a.type === "reset") {
		m.turns = m.active ? [1, 0, 1, 3, 2, 3] : newMaintenance().turns;
		m.bypass = null;
		m.valve = false;
	} else if (a.type === "valve") m.valve = !m.valve;
	else if (a.type === "rotate" || a.type === "bridge") {
		if (!Number.isInteger(a.index) || a.index < 0 || a.index > 5) return 0;
		if (a.type === "bridge") {
			if (m.active && owned.includes("T2") && a.index !== 1)
				m.bypass = m.bypass === a.index ? null : a.index;
		} else if (m.bypass !== a.index && ports(m, a.index).length)
			m.turns[a.index] = (m.turns[a.index] + 1) % 4;
	} else if (a.type === "test") {
		if (!circuit(m).complete) {
			m.feedback = "No current at OUT. Follow the yellow line to the break.";
		} else if (!m.active) {
			m.active = true;
			repair(m, { type: "reset" }, owned);
			m.feedback = "Demonstrator running · +75 souls. The lift is next.";
			return 75;
		} else {
			m.elevator = true;
			m.feedback =
				"Lift restored · +150 souls. The inspection sheet lists a stop below B3.";
			return 150;
		}
	}
	return 0;
}
