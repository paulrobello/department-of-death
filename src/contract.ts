export interface Case {
	name: string;
	cause: string;
	last: string;
}
export interface Skill {
	id: string;
	name: string;
	price: number;
	requires: string[];
	effect: string;
	owned: boolean;
	available: boolean; // prerequisites met, not owned
	affordable: boolean; // available and funded
	preview: string; // rate change
	path: string[]; // missing IDs in order including self
}
export type Department = "Records" | "Personnel";
export interface Model {
	wallet: number;
	gross: number;
	manual: number; // normal payout including override
	auto: number; // per second
	stamps: number;
	fifth: number; // fifth stamp payout
	repeat: boolean;
	sound: boolean;
	title: string;
	nextGoal: number;
	current: Case;
	archive: { length: number; at(index: number): Case };
	skills: Skill[];
	packages: number;
	payout: number; // 0 until 250k
	departments: Department[];
	manualEarned: number;
	autoEarned: number;
	lastShift: { manual: number; auto: number } | null;
	offline: number; // awarded on resume
	blocked: boolean; // another tab owns save
}
export interface Actions {
	press(): void; // immediate + hold
	release(): void;
	toggleRepeat(): void;
	toggleSound(): void;
	buy(id: string): void;
	reset(): void; // view confirms first
	unlock(department: Department): void;
	ui(): void; // UI sound
}
export type Feedback =
	| { type: "stamp"; amount: number; critical: boolean }
	| { type: "buy"; id: string }
	| { type: "notice"; text: string };
