import type { Decor, DecorAction } from "./decor";
import type { Link } from "./linked";
import type { Temporal, TemporalAction } from "./temporal";
import type { Parallel, ParallelAction } from "./parallel";
import type { Entropy, EntropyAction } from "./entropy";
import type { Press, PressAction } from "./press";
import type { Heaven, HeavenAction } from "./heaven";
import type { Switchboard, SwitchAction } from "./switchboard";
import type { Legal, LegalAction } from "./legal";
import type { Accounting, BudgetAction } from "./accounting";
import type { Audit, AuditAction } from "./audit";
import type { Executive, ExecutiveAction } from "./executive";
import type { Maintenance, MaintenanceAction } from "./maintenance";
import type { Hell, HellAction } from "./hell";
import type { Mystery } from "./unlisted";
import type { Lead } from "./unlisted";
import type { Animal } from "./animals";
import type { MusicCue } from "./music";
import type { Petition, Ruling } from "./appeals";
import type { Clerk, Post, Staff, Shelf, Trophy } from "./personnel";
import type { Collection, Poster } from "./posters";
import type { Uniform } from "./uniform";
import type { Field, FieldAction } from "./field";
import type { Lives, Life, LifeAction } from "./lives";
export interface Case {
	form?: Life["form"];
	animal?: Animal;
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
	level: number;
	maxLevel: number;
	available: boolean; // prerequisites met, below cap
	affordable: boolean; // available and funded
	preview: string; // rate change
	pathReady: boolean;
	path: string[]; // missing IDs in order including self
}
export type Department = "Records" | "Personnel";
import type { Edit, Mailroom } from "./mailroom";
export type Fund = "stamp" | "auto";
import type { Casebook } from "./records";
import type { Achievement } from "./achievements";
export interface Model {
	achievements(): Achievement[];
	alternate: { manual: number; auto: number; appeal: number; mailRate: number };
	reclaimed: { manual: number; auto: number; fifth: number };
	decor: Decor;
	hiddenHosts: string[];
	plainLift: boolean;
	temporal: Temporal;
	parallel: Parallel;
	entropy: Entropy;
	press: Press;
	heaven: Heaven;
	pressEarned: number;
	heavenEarned: number;
	it: Switchboard;
	itEarned: number;
	legal: Legal;
	legalEarned: number;
	accounting: Accounting;
	accountingEarned: number;
	audit: Audit;
	executive: Executive;
	maintenance: Maintenance;
	hell: Hell;
	mystery: Mystery;
	repairEarned: number;
	hellEarned: number;
	field: Field;
	fieldEarned: number;
	reports: number;
	lives: Lives;
	returning: Life | null;
	records: Casebook;
	recordsEarned: number;
	batchBonus: number;
	funding: Record<Fund, number>;
	mail: Mailroom;
	mailRate: number;
	mailEarned: number;
	cover: boolean;
	uniform: Uniform;
	posters: Collection;
	staff: Staff;
	trophies: Trophy[];
	wallet: number;
	gross: number;
	manual: number; // normal payout including override
	auto: number; // per second
	holdRate: number;
	stampRate: number;
	stamps: number;
	fifth: number; // fifth stamp payout
	repeat: boolean;
	sound: boolean;
	music: boolean;
	title: string;
	nextGoal: number;
	current: Case;
	archive: {
		length: number;
		at(index: number): Case;
		link(index: number): Link | null;
	};
	skills: Skill[];
	packages: number;
	payout: number; // 0 until 250k
	departments: Department[];
	manualEarned: number;
	autoEarned: number;
	appealEarned: number;
	lastShift: {
		manual: number;
		auto: number;
		mail?: number;
		records?: number;
		press?: number;
		heaven?: number;
		it?: number;
		legal?: number;
		accounting?: number;
		repairs?: number;
		hell?: number;
		field?: number;
		appeals?: number;
	} | null;
	blocked: boolean; // another tab owns save
	appeals: {
		unlocked: boolean;
		active: Petition;
		history: Ruling[];
		rightOfReply: boolean;
		precedentBinder: boolean;
		returnToSender: boolean;
		amended: boolean;
		pending: boolean;
		answer?: string;
		precedent?: string;
		callback?: string;
	};
}
export interface Actions {
	decorate(action: DecorAction): void;
	toggleHost(page: string): void;
	toggleLift(): void;
	temporal(action: TemporalAction): void;
	parallel(action: ParallelAction): void;
	entropy(action: EntropyAction): void;
	publish(action: PressAction): void;
	heaven(action: HeavenAction): void;
	configure(action: SwitchAction): void;
	litigate(action: LegalAction): void;
	budget(action: BudgetAction): void;
	audit(action: AuditAction): void;
	govern(action: ExecutiveAction): void;
	repair(action: MaintenanceAction): void;
	routeHell(action: HellAction): void;
	examine(lead: Lead): void;
	field(action: FieldAction): void;
	life(action: LifeAction): void;
	investigate(
		action: "link" | "hint" | "conclude" | "next",
		index: number,
	): void;
	mailEdit(index: number, tool: Edit): void;
	mailApply(): void;
	press(): void; // immediate + hold
	release(): void;
	toggleRepeat(): void;
	toggleSound(): void;
	toggleMusic(): void;
	musicCue(cue: MusicCue): void;
	uniform(value: Uniform): void;
	poster(id: Poster): void;
	buy(id: string): void;
	buyPath(id: string): void;
	invest(fund: Fund): void;
	cloud?: { panel(): string; act(command: string): void; connected(): boolean };
	newGame(): boolean;
	reset(): void; // view confirms first
	unlock(department: Department): void;
	hire(clerk: Clerk): void;
	assign(clerk: Clerk, post: Post | null): void;
	display(shelf: Shelf): void;
	issueRuling(outcome: string): void;
	setAsideAppeal(): void;
	returnAppeal(caseId?: string): void;
	questionAppeal(): void;
	reuseRuling(): void;
	roomTone(room: string): void;
	ui(room?: string): void; // UI sound
}
export type Feedback =
	| { type: "welcome" }
	| { type: "new-game" }
	| { type: "stamp"; amount: number; critical: boolean }
	| { type: "buy"; id: string }
	| { type: "notice"; text: string };
