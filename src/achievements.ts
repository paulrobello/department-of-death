import { endingIds, resolutions } from "./executive";
import type { State } from "./game";

export interface Achievement {
	group: string;
	name: string;
	goal: string;
	earned: boolean;
}

export function achievements(
	s: State,
	skills: readonly { id: string; name: string }[],
): Achievement[] {
	const rows: Achievement[] = [];
	function add(
		group: string,
		name: string,
		goal: string,
		earned: boolean,
	): void {
		rows.push({ group, name, goal, earned });
	}
	for (const [count, name] of [
		[1, "First impression"],
		[10, "In triplicate, plus one"],
		[50, "Writer’s cramp"],
		[100, "Century of service"],
		[500, "Ink shortage"],
		[1000, "Four figures"],
		[5000, "Cabinet overflow"],
		[10000, "The eternal backlog"],
	] as const) {
		add(
			"Intake",
			name,
			`Stamp ${count.toLocaleString("en-US")} ${count === 1 ? "certificate" : "certificates"} across shifts.`,
			s.seen >= count,
		);
	}
	add("Career", "Off probation", "Reach Junior Reaper.", s.highest >= 1);
	add("Career", "Middle management", "Reach Senior Reaper.", s.highest >= 2);
	add(
		"Career",
		"Acting indefinitely",
		"Reach Acting Supervisor.",
		s.highest >= 3,
	);
	add("Career", "Exit interview", "Restructure the department.", !!s.lastShift);
	add(
		"Career",
		"Paper trail",
		"Open Records.",
		s.departments.includes("Records"),
	);
	add(
		"Career",
		"People person",
		"Open Personnel.",
		s.departments.includes("Personnel"),
	);
	add(
		"Career",
		"Ambidextrous",
		"Fund both stamping and automation.",
		s.funding.stamp > 0 && s.funding.auto > 0,
	);
	add(
		"Casework",
		"Objection noted",
		"Rule on an appeal.",
		s.appeals.history.length > 0,
	);
	add(
		"Casework",
		"Second draft",
		"Stamp an amended file.",
		s.appeals.amendments.length > 0,
	);
	add(
		"Casework",
		"Cold lead",
		"Solve a Records investigation.",
		s.records.solved >= 1,
	);
	add(
		"Casework",
		"Connecting the dots",
		"Solve two investigations.",
		s.records.solved >= 2,
	);
	add(
		"Casework",
		"Case closed",
		"Solve all three investigations.",
		s.records.solved >= 3,
	);
	add(
		"Casework",
		"Déjà vu",
		"Stamp a returning animal’s file.",
		s.returns.visits.length > 0,
	);
	add(
		"Office life",
		"New blood",
		"Hire another clerk after Mabel.",
		s.staff.hired.length > 1,
	);
	add(
		"Office life",
		"Employee benefits",
		"Fulfill a clerk’s request.",
		s.staff.fulfilled.length > 0,
	);
	add(
		"Office life",
		"Mandatory morale",
		"Collect a second poster.",
		s.posters.owned.length > 1,
	);
	add(
		"Office life",
		"Interior minister",
		"Buy an office furnishing.",
		s.decor.owned.length > 3,
	);
	add(
		"Office life",
		"Going down",
		"Repair the elevator.",
		s.maintenance.elevator,
	);
	add(
		"Office life",
		"Clean record",
		"Earn an audit commendation.",
		s.audit.commendations > 0,
	);
	for (const id of endingIds)
		add(
			"Final hearing",
			resolutions[id].gift,
			`Choose “${resolutions[id].name}” at the hearing.`,
			s.executive.souvenirs.includes(id),
		);
	const trained = new Set([...(s.previousSkills ?? []), ...s.owned]);
	for (const { id, name } of skills)
		add("Org chart", name, `Acquire ${id} on the org chart.`, trained.has(id));
	return rows;
}
