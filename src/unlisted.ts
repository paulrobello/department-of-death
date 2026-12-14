import type { Casebook } from "./records";
import type { Maintenance } from "./maintenance";
import type { Ruling } from "./appeals";

export type Lead = "desk" | "witness" | "directive";
export interface Mystery {
	desk: boolean;
	witness: boolean;
	directive: boolean;
	reading: Lead | null;
}
export function newMystery(): Mystery {
	return { desk: false, witness: false, directive: false, reading: null };
}
interface Evidence {
	records: Casebook;
	maintenance: Maintenance;
	appeals: { history: Ruling[] };
}
export function accessB4(s: Evidence): boolean {
	return (
		s.records.solved >= 3 ||
		(s.maintenance.elevator && s.appeals.history.length > 0)
	);
}
export function examine(s: Evidence & { mystery: Mystery }, lead: Lead): void {
	if (!accessB4(s)) return;
	const book = s.mystery;
	if (lead === "directive" && !(book.desk && book.witness)) return;
	book[lead] = true;
	book.reading = lead;
}
