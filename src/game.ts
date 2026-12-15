import {
	type Docket,
	newDocket,
	petitionAt,
	followup,
	precedent,
	amendment,
} from "./appeals";
import { intakeFile } from "./cases";
import type { Department, Model, Skill, Fund } from "./contract";
import catalog from "./skills.json";

import {
	type Clerk,
	type Post,
	type Shelf,
	type Staff,
	type Trophy,
	bonuses,
	candidates,
	move,
	newStaff,
	personnelSkills,
	postIds,
	stationed,
} from "./personnel";
import {
	newCollection,
	posters,
	type Collection,
	type Poster,
} from "./posters";
import type { Uniform } from "./uniform";
import {
	dispatch,
	inspect,
	quoteParts,
	newMailroom,
	type Mailroom,
} from "./mailroom";
import {
	type Casebook,
	conclude,
	selectEvidence,
	newCasebook,
	investigations,
} from "./records";
import {
	newLives,
	lifeAction,
	repeatLife,
	lifeSkills,
	type Lives,
	type Life,
	type LifeAction,
} from "./lives";
import {
	newField,
	fieldAction,
	advanceField,
	ready,
	busy,
	fieldSkills,
	type Field,
	type FieldAction,
} from "./field";
import {
	newAccounting,
	accountingSkills,
	budgetBonus,
	allocate,
} from "./accounting";
import { newLegal, legalSkills, activeLegal, litigate } from "./legal";
import {
	newSwitchboard,
	configure,
	itSkills,
	advanceSwitchboard,
	holdBonus,
	signal,
	type Source,
} from "./switchboard";
import { newHeaven, heavenSkills, welcome } from "./heaven";
import { newPress, pressSkills, publish } from "./press";
import {
	newTemporal,
	recordTime,
	editTime,
	collectTime,
	resetTime,
	temporalSkills,
} from "./temporal";
import { newParallel, editParallel, parallelSkills } from "./parallel";
import { newEntropy, retire, salvage, entropySkills } from "./entropy";
import { newDecor, decorate } from "./decor";
import { appealLink, lifeLink } from "./linked";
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
import { auditSkills, newAudit, review } from "./audit";
import {
	newExecutive,
	govern,
	executiveSkills,
	policyEffects,
	resolutions,
} from "./executive";
import type { Maintenance, MaintenanceAction } from "./maintenance";
import type { Hell, HellAction } from "./hell";
import type { Mystery } from "./unlisted";
import { newMaintenance, maintenanceSkills, repair } from "./maintenance";
import { newHell, hellSkills, routeHell, advanceHell, resetHell } from "./hell";
import { newMystery } from "./unlisted";
import { achievements } from "./achievements";
export interface State {
	previousSkills?: string[];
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
	lives: Lives;
	returning: Life | null;
	returns: { files: Life[]; visits: [position: number, file: number][] };

	records: Casebook;
	recordsEarned: number;
	funding: Record<Fund, number>;
	mail: Mailroom;
	mailEarned: number;
	uniform: Uniform;
	posters: Collection;
	staff: Staff;
	wallet: number;
	manualEarned: number;
	autoEarned: number;
	appealEarned: number;
	appeals: Docket;
	stamps: number;
	owned: string[];
	extraLevels?: Record<string, number>;
	packages: number;
	departments: Department[];
	highest: number;
	sound: boolean;
	music: boolean;
	lastShift: Model["lastShift"];
	seen: number;
	caseSeed: number;
	time: number;
}
export function fresh(time: number): State {
	return {
		decor: newDecor(),
		hiddenHosts: [],
		plainLift: false,
		temporal: newTemporal(),
		parallel: newParallel(),
		entropy: newEntropy(),
		press: newPress(),
		heaven: newHeaven(),
		pressEarned: 0,
		heavenEarned: 0,
		it: newSwitchboard(),
		itEarned: 0,
		legal: newLegal(),
		legalEarned: 0,
		accounting: newAccounting(),
		accountingEarned: 0,
		audit: newAudit(),
		executive: newExecutive(),
		maintenance: newMaintenance(),
		hell: newHell(),
		mystery: newMystery(),
		repairEarned: 0,
		hellEarned: 0,
		field: newField(),
		fieldEarned: 0,
		lives: newLives(),
		returning: null,
		returns: { files: [], visits: [] },
		records: newCasebook(),
		recordsEarned: 0,
		funding: { stamp: 0, auto: 0 },
		mail: newMailroom(),
		mailEarned: 0,
		staff: newStaff(),
		uniform: { visor: "green", logo: "skull" },
		posters: newCollection(),
		wallet: 0,
		manualEarned: 0,
		autoEarned: 0,
		appealEarned: 0,
		appeals: newDocket(),
		stamps: 0,
		owned: [],
		packages: 0,
		departments: [],
		highest: 0,
		sound: true,
		music: true,
		lastShift: null,
		seen: 0,
		caseSeed: crypto.getRandomValues(new Uint32Array(1))[0],
		time,
	};
}
export const gross = (s: State): number =>
	s.manualEarned +
	s.autoEarned +
	s.appealEarned +
	s.recordsEarned +
	s.pressEarned +
	s.heavenEarned +
	s.itEarned +
	s.legalEarned +
	s.accountingEarned +
	s.repairEarned +
	s.hellEarned +
	s.fieldEarned;
const titles = [
	"Unpaid Intern",
	"Junior Reaper",
	"Senior Reaper",
	"Acting Supervisor",
];
export const goals = [1000, 10000, 50000];
const upgrades: Record<
	string,
	[cap: number, increment: string, maximum: string]
> = {
	H2: [2, "Hold for 4 stamps/sec", "Hold for 4 stamps/sec"],
	S: [5, "+1 base per stamp", "+5 base per stamp"],
	M1: [5, "+3 base per stamp", "+15 base per stamp"],
	M2: [3, "+0.5 to the Carbon Copies multiplier", "×3 manual"],
	M3: [
		3,
		"+1 to the fifth-stamp multiplier",
		"+4 to the fifth-stamp multiplier",
	],
	M4: [3, "+0.5 to the Two-Handed multiplier", "×3 manual"],
	M5: [3, "+1 to the Final Notice multiplier", "×6 manual"],
	M6: [
		3,
		"+2 to the fifth-stamp multiplier",
		"+10 to the fifth-stamp multiplier",
	],
	A1: [5, "+1 base per second", "+5 base per second"],
	A2: [5, "+3 base per second", "+15 base per second and Repeat"],
	A3: [5, "+8 base per second", "+40 base per second"],
	A4: [3, "+0.5 to the Night Shift multiplier", "×3 automatic"],
	A5: [5, "+36 base per second", "+180 base per second"],
	A6: [3, "+1 to the Overtime multiplier", "×5 automatic"],
	B1: [
		5,
		"+2 base per stamp and per second",
		"+10 base per stamp and per second",
	],
	B2: [
		3,
		"+0.05 seconds of automatic income per stamp",
		"+0.2 seconds of automatic income per stamp",
	],
	B3: [
		3,
		"+0.125 to both Dead Letter multipliers",
		"×1.5 manual and automatic",
	],
	B4: [
		3,
		"+0.05 seconds of automatic income per stamp",
		"+0.2 seconds of automatic income per stamp",
	],
	B5: [3, "+0.125 to both Payroll multipliers", "×1.5 manual and automatic"],
};
function level(s: State, id: string): number {
	return s.owned.includes(id) ? 1 + (s.extraLevels?.[id] ?? 0) : 0;
}
export function holdRate(s: State): number {
	return s.owned.includes("H1") ? 2 + level(s, "H2") : 0;
}
export function applyMail(s: State): boolean {
	if (s.highest < 2 || !inspect(s.mail.draft, s.owned).valid) return false;
	const { cost, purchased } = quoteParts(s.mail);
	if (s.wallet < cost) return false;
	s.mail.live = structuredClone(s.mail.draft);
	s.wallet -= cost;
	s.mail.stock = purchased;
	return true;
}
function production(s: State) {
	const route =
		s.mail.live &&
		dispatch(s.mail.live, s.owned, s.staff.posts, busy(s.field, "mabel"));
	return { mailRate: route?.rate ?? 0, cover: route?.cover ?? false };
}
export function rates(s: State, mailRate = production(s).mailRate) {
	const reclaimed = salvage(s.entropy, (id) => level(s, id));
	const rank = (id: string) =>
		s.entropy.retired.some((key) => key === id) ? 0 : level(s, id);
	const bonus = (id: string, base: number, extra: number) =>
		rank(id) ? base + (rank(id) - 1) * extra : 0;
	const multiplier =
		(1 + bonus("B3", 0.25, 0.125)) *
		(1 + bonus("B5", 0.25, 0.125)) *
		2 ** s.departments.length;
	const policy = policyEffects(s.executive.signed, s.owned);
	const hung = s.posters.hung;
	const base =
		(1 + policy.manual / 100) *
		(1 + s.funding.stamp / 4) *
		(hung === "deadline" ? 1.25 : 1) *
		(1 + rank("S") + 3 * rank("M1") + 2 * rank("B1")) *
		(1 + bonus("M2", 1, 0.5)) *
		(1 + bonus("M4", 1, 0.5)) *
		(1 + bonus("M5", 3, 1)) *
		multiplier;
	const auto =
		(1 + policy.auto / 100) *
		(1 + s.funding.auto / 4) *
		(hung === "spirit" ? 1.25 : 1) *
		(rank("A1") +
			3 * rank("A2") +
			8 * rank("A3") +
			36 * rank("A5") +
			2 * rank("B1")) *
		(1 + bonus("A4", 1, 0.5)) *
		(1 + bonus("A6", 2, 1)) *
		multiplier;
	const budget = budgetBonus(s.accounting.filed, s.owned);
	const staff = bonuses(s.staff.posts, s.owned, s.staff.remembered);
	const extra =
		reclaimed.stamp +
		budget.stamp +
		staff.stamp +
		(auto * (bonus("B2", 2, 1) + bonus("B4", 2, 1))) / 20;
	return {
		manual: base + extra,
		auto:
			auto +
			mailRate +
			reclaimed.auto +
			budget.auto +
			staff.auto +
			rank("F1") +
			5 * rank("F2") +
			20 * rank("F3"),
		fifth:
			reclaimed.fifth +
			base *
				(1 +
					(hung === "break" ? 2 : 0) +
					bonus("M3", 2, 1) +
					bonus("M6", 6, 2)) +
			extra,
	};
}
function credit(
	s: State,
	amount: number,
	kind:
		| "manualEarned"
		| "autoEarned"
		| "appealEarned"
		| "recordsEarned"
		| "pressEarned"
		| "heavenEarned"
		| "itEarned"
		| "legalEarned"
		| "accountingEarned"
		| "repairEarned"
		| "hellEarned"
		| "fieldEarned",
): void {
	s[kind] += amount;
	s.wallet += amount;
	promote(s);
}
function promote(s: State): void {
	while (s.highest < goals.length && gross(s) >= goals[s.highest]) s.highest++;
}
export function settle(s: State, now: number, away: boolean): number {
	if (away) {
		s.time = now;
		promote(s);
		return 0;
	}
	if (now <= s.time) return 0;
	const paid = advanceSwitchboard(
		s.it,
		now - s.time,
		s.owned,
		s.hell.groups.some((t) => t.seated),
	);
	if (paid) credit(s, paid, "itEarned");
	if (s.hell.active) advanceHell(s.hell, now - s.time);
	advanceField(s.field, now - s.time);
	const elapsed = now - s.time;
	const seconds = elapsed / 1000;
	s.time = now;
	const { mailRate } = production(s);
	s.mailEarned += seconds * mailRate;
	const rate = rates(s, mailRate).auto;
	const amount = seconds * rate;
	if (s.highest >= 3) recordTime(s.temporal, elapsed, rate);
	credit(s, amount, "autoEarned");
	return amount;
}
function indexBonus(s: State): number {
	return s.owned.includes("R2") && (s.stamps + 1) % 10 === 0 ? 2 : 0;
}
export function furnish(s: State, action: DecorAction): void {
	if (s.highest >= 1) s.wallet -= decorate(s.decor, action, s.wallet);
}
export function reviewTime(s: State, action: TemporalAction): void {
	if (s.highest >= 3) editTime(s.temporal, action, s.owned);
}
export function recycle(s: State, action: EntropyAction): void {
	if (s.highest >= 3) retire(s.entropy, action, s.owned);
}
export function planOffice(s: State, action: ParallelAction): void {
	if (!s.departments.includes("Personnel")) return;
	const staff = s.staff;
	if (editParallel(s.parallel, action, staff, s.field, s.owned)) {
		for (const post of postIds) {
			const clerk = staff.posts[post];
			if (!clerk) continue;
			staff.active = true;
			if (candidates[clerk].goal === post && !staff.fulfilled.includes(clerk))
				staff.fulfilled.push(clerk);
		}
	}
}
export function issueStatement(s: State, action: PressAction): void {
	if (s.highest < 2) return;
	const award = publish(s.press, action, s.owned);
	if (award > 0) credit(s, award, "pressEarned");
}
export function admit(s: State, action: HeavenAction): void {
	if (!s.departments.length) return;
	const award = welcome(s.heaven, action, s.owned);
	if (award > 0) credit(s, award, "heavenEarned");
}
export function setRule(s: State, action: SwitchAction): void {
	if (s.highest >= 2)
		configure(s.it, action, s.owned, s.departments.length > 0);
}
function routeEvent(s: State, source: Source): void {
	const amount = signal(s.it, source, s.owned);
	if (amount) credit(s, amount, "itEarned");
}
export function stamp(s: State, direct = true) {
	const batch = indexBonus(s);
	const { manual, fifth } = rates(s);
	s.stamps++;
	s.seen++;
	const critical = s.stamps % 5 === 0 && fifth > manual;
	let amount = (critical ? fifth : manual) + batch * manual;
	const d = s.appeals;
	const regular = !s.returning && !d.pending?.ready;
	if (s.returning) {
		const life = s.returning;
		if (s.owned.includes("P4") && s.staff.posts.stamp)
			s.staff.trainee = s.staff.posts.stamp;
		let file = s.returns.files.findIndex(
			(entry) =>
				entry.name === life.name &&
				entry.cause === life.cause &&
				entry.last === life.last &&
				entry.form === life.form,
		);
		if (file < 0) file = s.returns.files.push(life) - 1;
		s.returns.visits.push([s.seen - 1, file]);
		amount += life.bonus;
		s.returning = null;
	} else if (d.pending?.ready) {
		amount += manual;
		d.amendments.push({ position: s.seen - 1, index: d.pending.index });
		d.pending = undefined;
	}
	if (
		regular &&
		(s.seen - d.amendments.length - s.returns.visits.length) % 10 === 0
	)
		repeatLife(s.lives, s.owned);
	if (d.pending) d.pending.ready = true;
	else if (s.lives.pending) {
		s.returning = s.lives.pending;
		s.lives.pending = null;
	}
	if (direct && s.highest >= 3) amount += collectTime(s.temporal);
	if (direct && holdBonus(s.it)) {
		amount += holdBonus(s.it);
		s.it.holdMs %= 60000;
	}
	credit(s, amount, "manualEarned");
	if (s.stamps % 5 === 0) routeEvent(s, "intake");
	return { amount, critical };
}
const appealSkills = [
	{
		id: "C1",
		name: "Right of Reply",
		requires: [],
		price: 200,
		effect: "Ask a witness one follow-up question per case.",
	},
	{
		id: "C2",
		name: "Precedent Binder",
		requires: [],
		price: 200,
		effect: "Apply the last ruling on a matching routine case.",
	},
	{
		id: "J1",
		name: "Return to Sender",
		requires: ["M2", "C1"],
		price: 500,
		effect: "Refer each closed case once for an extra ordinary stamp payout.",
	},
];
const juniorSkills = [...catalog, ...appealSkills];
const mailSkills = [
	{
		id: "L1",
		name: "Sorting Station",
		requires: [],
		price: 400,
		effect: "Station bonus rises from 5 to 10 souls/sec per served bin.",
	},
	{
		id: "L2",
		name: "Priority Mail",
		requires: [],
		price: 800,
		effect: "Double each bin’s base rate to 20 souls/sec.",
	},
	{
		id: "L3",
		name: "Union Break",
		requires: ["P2", "L1"],
		price: 1200,
		effect: "+10 souls/sec with both bins served and Mabel on call.",
	},
];
const recordSkills = [
	{
		id: "R1",
		name: "Evidence Locker",
		requires: [],
		price: 300,
		effect: "+10 souls per Appeals ruling for each solved case.",
	},
	{
		id: "R2",
		name: "Duplicate Index",
		requires: [],
		price: 600,
		effect: "Every tenth stamp adds two ordinary payouts.",
	},
	{
		id: "R3",
		name: "Chain of Custody",
		requires: ["R1", "C1"],
		price: 900,
		effect: "Cite each solved case once for a special Appeals ruling.",
	},
];
const previousTraining = {
	id: "P4",
	name: "Previously Owned Souls",
	price: 1600,
	requires: ["P1", "N1"],
	effect:
		"Stamp a returning soul with a counter clerk to carry their double stamp bonus into the next shift. Only the latest clerk qualifies.",
};
const allSkills = [
	previousTraining,
	...lifeSkills,
	...temporalSkills,
	...parallelSkills,
	...entropySkills,
	...pressSkills,
	...heavenSkills,
	...itSkills,
	...legalSkills,
	...accountingSkills,
	...auditSkills,
	...executiveSkills,
	...maintenanceSkills,
	...hellSkills,
	...fieldSkills,
	...juniorSkills,
	...personnelSkills,
	...mailSkills,
	...recordSkills,
];
const nodes = new Map(allSkills.map((n) => [n.id, n]));
export const skillIds: ReadonlySet<string> = new Set(nodes.keys());
export const levelCap = (id: string): number => upgrades[id]?.[0] ?? 1;
type RoomGate = readonly [
	group: readonly unknown[],
	open: (s: State) => boolean,
];
const hasDepartment = (s: State): boolean => s.departments.length > 0;
const hasStaffDepartment = (s: State): boolean =>
	s.departments.includes("Personnel");
// I3 is the one Switchboard skill that also needs the Hell floor and a department.
const switchboardCrossFloorOpen = (s: State): boolean =>
	s.hell.active && hasDepartment(s);
const switchboardOpen = (s: State, id: string): boolean =>
	s.highest >= 2 &&
	s.it.active &&
	(id !== "I3" || switchboardCrossFloorOpen(s));
// Previously Owned Souls needs both Personnel floors in addition to its group's gate.
const previousTrainingOpen = (s: State): boolean =>
	hasStaffDepartment(s) && s.staff.active && s.lives.active;
// Each rule lists the skills a floor owns and the state that opens the floor.
// A skill must pass every rule whose group contains it.
const roomGates: readonly RoomGate[] = [
	[lifeSkills, (s) => hasDepartment(s) && s.lives.active],
	[temporalSkills, (s) => s.highest >= 3 && s.temporal.active],
	[entropySkills, (s) => s.highest >= 3 && s.entropy.active],
	[parallelSkills, (s) => hasStaffDepartment(s) && s.parallel.active],
	[pressSkills, (s) => s.highest >= 2 && s.press.active],
	[heavenSkills, (s) => hasDepartment(s) && s.heaven.active],
	[legalSkills, (s) => s.highest >= 2 && activeLegal(s.legal)],
	[accountingSkills, (s) => s.highest >= 2 && !!s.accounting.filed],
	[auditSkills, (s) => s.highest >= 3 && s.audit.active],
	[executiveSkills, (s) => suiteOpen(s) && s.executive.active],
	[maintenanceSkills, (s) => s.highest >= 3 && s.maintenance.active],
	[hellSkills, (s) => hasDepartment(s) && s.hell.active],
	[fieldSkills, (s) => s.highest >= 2 && s.field.active],
	[recordSkills, (s) => s.departments.includes("Records") && s.records.active],
	[mailSkills, (s) => s.highest >= 2 && !!s.mail.live],
	[personnelSkills, (s) => hasStaffDepartment(s) && s.staff.active],
	[appealSkills, (s) => s.highest >= 1 && s.appeals.history.length > 0],
];
function roomOpen(s: State, node: (typeof catalog)[number]): boolean {
	if (itSkills.includes(node) && !switchboardOpen(s, node.id)) return false;
	if (node === previousTraining && !previousTrainingOpen(s)) return false;
	return roomGates.every(([group, open]) => !group.includes(node) || open(s));
}
function offer(s: State, node: (typeof catalog)[number]) {
	const owned = level(s, node.id);
	const maxLevel = upgrades[node.id]?.[0] ?? 1;
	const rank = Math.min(owned, maxLevel - 1);
	const price = rank === 0 ? node.price : node.price * 5 * 10 ** (rank - 1);
	const available =
		roomOpen(s, node) &&
		owned < maxLevel &&
		node.requires.every((req) => s.owned.includes(req));
	return {
		level: owned,
		maxLevel,
		price,
		owned: owned > 0,
		available,
		affordable: available && s.wallet >= price,
	};
}
function advance(s: State, id: string): void {
	const rank = level(s, id);
	if (!rank) s.owned.push(id);
	else {
		s.extraLevels ??= {};
		s.extraLevels[id] = rank;
	}
}
export function buy(s: State, id: string): boolean {
	const node = nodes.get(id);
	if (!node) return false;
	const next = offer(s, node);
	if (!next.affordable) return false;
	s.wallet -= next.price;
	advance(s, id);
	return true;
}
function path(s: State, id: string, result: string[] = []): string[] {
	if (s.owned.includes(id) || result.includes(id)) return result;
	for (const req of nodes.get(id)?.requires ?? []) path(s, req, result);
	result.push(id);
	return result;
}
export function skills(s: State): Skill[] {
	const before = rates(s);
	const visible = [...(s.highest >= 1 ? juniorSkills : catalog)];
	const hasStaff = s.departments.includes("Personnel");
	if (hasStaff)
		visible.push(...personnelSkills, previousTraining, ...parallelSkills);
	if (s.departments.includes("Records"))
		visible.push(...(s.highest ? recordSkills : recordSkills.slice(0, 2)));
	if (s.highest >= 2)
		visible.push(...(hasStaff ? mailSkills : mailSkills.slice(0, 2)));
	if (s.departments.length)
		visible.push(
			...lifeSkills.filter(
				(n) => n.id !== "N3" || s.departments.includes("Records"),
			),
		);
	if (s.highest >= 2)
		visible.push(
			...pressSkills,
			...itSkills.filter(
				(skill) => skill.id !== "I3" || s.departments.length > 0,
			),
			...legalSkills,
			...fieldSkills,
			...accountingSkills.filter(
				(skill) => skill.id !== "K3" || s.highest >= 3,
			),
		);
	if (s.highest >= 3)
		visible.push(
			...maintenanceSkills,
			...auditSkills,
			...temporalSkills,
			...entropySkills,
		);
	if (suiteOpen(s)) visible.push(...executiveSkills);
	if (s.departments.length) visible.push(...hellSkills, ...heavenSkills);
	return visible.map((node) => {
		const next = offer(s, node);
		const missing = next.available ? [node.id] : path(s, node.id);
		const future = {
			...s,
			owned: [...s.owned],
			extraLevels: { ...s.extraLevels },
		};
		let pathReady = true;
		for (const id of missing) {
			const step = nodes.get(id);
			if (!step || !offer(future, step).available) pathReady = false;
			advance(future, id);
		}
		const after = rates(future);
		const effect = s.entropy.retired.some((id) => id === node.id)
			? "Retired on Floor 15. Upgrades improve reclaimed output until restored."
			: next.owned && next.maxLevel > 1
				? upgrades[node.id][next.available ? 1 : 2]
				: node.effect;
		const diff = [
			["manual", "stamp"],
			["auto", "sec"],
			["fifth", "5th"],
		] as const;
		const preview = diff
			.filter(
				([key]) =>
					after[key] > before[key] &&
					(key !== "fifth" || after.fifth !== after.manual),
			)
			.map(
				([key, label]) =>
					`+${Number((after[key] - before[key]).toFixed(3))} / ${label}`,
			)
			.join(" · ");
		return {
			...node,
			...next,
			effect,
			pathReady,
			path: missing,
			preview: preview || effect,
		};
	});
}
export function buyPath(s: State, id: string): boolean {
	const route = path(s, id);
	if (route.length < 2) return false;
	const next = { ...s, owned: [...s.owned], extraLevels: { ...s.extraLevels } };
	if (!route.every((step) => buy(next, step))) return false;
	s.wallet = next.wallet;
	s.owned = next.owned;
	return true;
}
export function invest(s: State, fund: Fund): boolean {
	if (
		s.departments.length !== 2 ||
		s.packages < 1 ||
		!(fund === "stamp" || fund === "auto")
	)
		return false;
	s.packages--;
	s.funding[fund]++;
	return true;
}
export function choosePoster(s: State, id: Poster): boolean {
	if (!Object.hasOwn(posters, id) || s.posters.hung === id) return false;
	if (!s.posters.owned.includes(id)) {
		const price = posters[id].price;
		if (s.wallet < price) return false;
		s.wallet -= price;
		s.posters.owned.push(id);
	}
	s.posters.hung = id;
	return true;
}
export function investigate(
	s: State,
	action: "link" | "hint" | "conclude" | "next",
	index: number,
): boolean {
	if (!s.departments.includes("Records") || !investigations[s.records.solved])
		return false;
	const book = s.records;
	if (action === "next") {
		if (!book.review) return false;
		book.review = false;
		book.feedback = "Select two exhibits that belong together.";
		return true;
	}
	if (book.review) return false;
	if (action === "hint") book.hint = !book.hint;
	else if (action === "link") selectEvidence(book, index);
	else {
		const amount = conclude(book, index);
		if (amount) {
			book.review = true;
			credit(s, amount, "recordsEarned");
		}
	}
	return true;
}
function hearing(s: State) {
	const original = petitionAt(s.appeals.next);
	const proof = investigations[s.records.cited];
	const petition =
		s.owned.includes("R3") && s.records.cited < s.records.solved && proof
			? {
					...original,
					evidence: [...original.evidence, `Records exhibit · ${proof.title}`],
					outcomes: [
						...original.outcomes,
						{
							id: "exhibit",
							label: `Cite ${proof.title}`,
							consequence:
								"Reopen this file for clerical error. Uses this exhibit once.",
							award: 250,
						},
					],
				}
			: original;
	const extra =
		bonuses(s.staff.posts, s.owned).appeal +
		(s.owned.includes("R1") ? 10 * s.records.solved : 0) +
		(s.posters.hung === "appeal" ? 25 : 0);
	const appeal = policyEffects(s.executive.signed, s.owned).appeal;
	const budget = budgetBonus(s.accounting.filed, s.owned).appeal;
	if (!extra && !appeal && !budget) return petition;
	return {
		...petition,
		outcomes: petition.outcomes.map((o) => ({
			...o,
			award: Math.floor(((o.award + extra) * (100 + appeal)) / 100) + budget,
		})),
	};
}
export function fileClass(s: State, action: LegalAction): void {
	if (s.highest < 2) return;
	const award = litigate(
		s.legal,
		action,
		s.owned,
		s.accounting.filed?.stamp ?? 0,
	);
	if (award) {
		credit(s, award, "legalEarned");
		routeEvent(s, "legal");
	}
}
export function fileBudget(s: State, action: BudgetAction): void {
	if (s.highest < 2) return;
	const award = allocate(s.accounting, action);
	if (award) credit(s, award, "accountingEarned");
}
export function suiteOpen(s: State): boolean {
	return (
		s.highest >= 3 &&
		s.departments.includes("Records") &&
		s.departments.includes("Personnel")
	);
}
export function manage(s: State, action: ExecutiveAction): void {
	if (suiteOpen(s))
		govern(
			s.executive,
			action,
			s.owned,
			s.audit.commendations,
			s.mystery.directive,
		);
}
export function defend(s: State, action: AuditAction): void {
	if (s.highest < 3) return;
	const last = s.appeals.history.at(-1);
	review(
		s.audit,
		action,
		{
			stamps: s.stamps,
			appeals: s.appeals.history.length,
			lastRuling: last
				? `${petitionAt(last.index).name} · ${last.outcome}`
				: "",
			solved: s.records.solved,
			trips: s.field.serial,
			hires: s.staff.hired.length,
			releases: s.lives.discoveries.length,
		},
		s.owned,
	);
}
export function service(s: State, action: MaintenanceAction): void {
	if (s.highest < 3) return;
	const amount = repair(s.maintenance, action, s.owned);
	if (amount > 0) credit(s, amount, "repairEarned");
}
export function processQueue(s: State, action: HellAction): void {
	if (!s.departments.length) return;
	const amount = routeHell(s.hell, action, s.owned);
	if (amount > 0) {
		credit(s, amount, "hellEarned");
		routeEvent(s, "hell");
	}
}
export function operate(s: State, action: FieldAction): void {
	if (s.highest < 2) return;
	const available = s.staff.hired.filter(
		(id) =>
			(id === "scout" || s.departments.includes("Personnel")) &&
			!stationed(s.staff, id),
	);
	const amount = fieldAction(s.field, action, s.owned, available);
	if (amount > 0) {
		credit(s, amount, "fieldEarned");
		routeEvent(s, "field");
	}
	if (s.field.recruit && !s.staff.hired.includes("scout"))
		s.staff.hired.push("scout");
}
export function reincarnate(s: State, action: LifeAction): void {
	if (s.departments.length) lifeAction(s.lives, action, s.owned);
}
export function hire(s: State, clerk: Clerk): boolean {
	const staff = s.staff;
	if (
		!s.departments.includes("Personnel") ||
		!staff.active ||
		clerk === "scout" ||
		!Object.hasOwn(candidates, clerk) ||
		staff.hired.includes(clerk) ||
		s.wallet < candidates[clerk].price
	)
		return false;
	s.wallet -= candidates[clerk].price;
	staff.hired.push(clerk);
	return true;
}
export function assign(s: State, clerk: Clerk, post: Post | null): boolean {
	const staff = s.staff;
	if (
		!s.departments.includes("Personnel") ||
		!staff.hired.includes(clerk) ||
		busy(s.field, clerk) ||
		(post !== null && !postIds.includes(post)) ||
		(stationed(staff, clerk) ?? null) === post
	)
		return false;
	staff.posts = move(staff, clerk, post);
	staff.active = true;
	if (post === candidates[clerk].goal && !staff.fulfilled.includes(clerk))
		staff.fulfilled.push(clerk);
	return true;
}
function earned(s: State): Trophy[] {
	const items: Trophy[] = [];
	if (s.lives.discoveries.length >= 3) items.push("pet");
	if (s.temporal.ever || s.temporal.used) items.push("relic");
	if (s.press.edition > 3 || (s.press.edition === 3 && s.press.last))
		items.push("painting");
	if (s.audit.commendations > 0) items.push("commendation");
	for (const ending of s.executive.souvenirs)
		items.push(resolutions[ending].souvenir);
	if (s.highest >= 1) items.push("stamp");
	if (s.records.solved) items.push("ledger");
	if (s.field.compass) items.push("compass");
	if (s.highest >= 2) items.push("clock");
	if (s.appeals.history.some((r) => r.index === 0)) items.push("cookie");
	if (s.staff.fulfilled.length) items.push("cup");
	if (s.staff.hired.includes("kevin")) items.push("ghost");
	return items;
}
export function display(s: State, shelf: Shelf): boolean {
	const items = earned(s);
	const placed = shelf.filter((t) => t !== null);
	if (
		!s.highest ||
		shelf.length !== 3 ||
		new Set(placed).size !== placed.length ||
		placed.some((t) => !items.includes(t))
	)
		return false;
	s.staff.shelf = [...shelf];
	return true;
}
export function issueRuling(s: State, outcome: string): boolean {
	const d = s.appeals;
	if (!d || !s.highest) return false;
	const p = hearing(s);
	const o = p.outcomes.find((item) => item.id === outcome);
	if (!o) return false;
	if (outcome === "exhibit") s.records.cited++;
	d.history.push({ caseId: p.id, index: d.next, outcome, award: o.award });
	credit(s, o.award, "appealEarned");
	routeEvent(s, "appeals");
	d.next = d.held ?? d.history.length;
	d.held = undefined;
	return true;
}
export function questionAppeal(s: State): boolean {
	const d = s.appeals;
	if (!d || !s.owned.includes("C1") || d.questions.includes(d.next))
		return false;
	d.questions.push(d.next);
	return true;
}
export function reuseRuling(s: State): boolean {
	const o = s.appeals && precedent(s.appeals);
	return !!o && s.owned.includes("C2") && issueRuling(s, o.id);
}
export function setAsideAppeal(s: State): boolean {
	const d = s.appeals;
	if (!s.highest || !d) return false;
	const previous = d.next;
	d.next = d.held ?? d.history.length + 1;
	d.held = previous;
	return true;
}
export function returnAppeal(s: State, caseId?: string): boolean {
	const d = s.appeals;
	if (!d || !s.owned.includes("J1") || d.pending) return false;
	const r = d.history.find(
		(r) => !r.returned && (!caseId || caseId === r.caseId),
	);
	if (!r) return false;
	r.returned = true;
	d.pending = { index: r.index, ready: false };
	return true;
}
function payout(s: State): number {
	let count = 0;
	for (let goal = 250000; gross(s) >= goal; goal *= 4) count++;
	return count;
}
export function reset(s: State): boolean {
	const reward = payout(s);
	if (!reward) return false;
	s.packages += reward;
	s.lastShift = {
		manual: s.manualEarned,
		auto: s.autoEarned,
		...(s.pressEarned ? { press: s.pressEarned } : {}),
		...(s.heavenEarned ? { heaven: s.heavenEarned } : {}),
		...(s.itEarned ? { it: s.itEarned } : {}),
		...(s.legalEarned ? { legal: s.legalEarned } : {}),
		...(s.accountingEarned ? { accounting: s.accountingEarned } : {}),
		...(s.repairEarned ? { repairs: s.repairEarned } : {}),
		...(s.hellEarned ? { hell: s.hellEarned } : {}),
		...(s.fieldEarned ? { field: s.fieldEarned } : {}),
		...(s.recordsEarned ? { records: s.recordsEarned } : {}),
		...(s.mailEarned ? { mail: s.mailEarned } : {}),
		...(s.appealEarned ? { appeals: s.appealEarned } : {}),
	};
	s.executive.signed = s.executive.signed.slice(0, 1);
	s.staff.remembered = s.staff.trainee;
	delete s.staff.trainee;
	resetTime(s.temporal);
	s.entropy.draft = [];
	s.entropy.retired = [];
	resetHell(s.hell);
	if (!s.maintenance.elevator && s.maintenance.bypass !== null) {
		s.maintenance.bypass = null;
		s.maintenance.feedback =
			"Tool Cart returned. Rotate the gears or buy the cart again.";
	}
	s.it.rules = s.it.rules.slice(0, 1);
	s.it.holdMs = 0;
	s.it.last = "";
	s.it.message = "";
	s.pressEarned =
		s.heavenEarned =
		s.itEarned =
		s.legalEarned =
		s.accountingEarned =
		s.repairEarned =
		s.hellEarned =
			0;
	s.lives.auto = false;
	s.lives.inherit = false;
	s.fieldEarned =
		s.recordsEarned =
		s.mailEarned =
		s.stamps =
		s.wallet =
		s.manualEarned =
		s.autoEarned =
		s.appealEarned =
			0;
	s.extraLevels = {};
	s.previousSkills = [...new Set([...(s.previousSkills ?? []), ...s.owned])];
	s.owned = s.owned.filter((id) => ["F4", "F5", "F6"].includes(id));
	if (s.owned.includes("F4")) s.owned.push("S");
	if (s.owned.includes("F5")) s.owned.push("M1", "A1");
	if (s.owned.includes("F6")) s.owned.push("B1", "A2");
	return true;
}
export function unlock(s: State, d: Department): boolean {
	if (s.packages < 1 || s.departments.includes(d)) return false;
	s.packages--;
	s.departments.push(d);
	return true;
}
function alternateOffice(s: State) {
	const future = s.parallel.draft
		? { ...s, staff: { ...s.staff, posts: s.parallel.draft } }
		: s;
	const { mailRate } = production(future);
	const { manual, auto } = rates(future, mailRate);
	return { manual, auto, mailRate, appeal: hearing(future).outcomes[0].award };
}
export function model(s: State): Model {
	const reward = payout(s);
	const d = s.appeals;
	const p = hearing(s);
	const prior = s.owned.includes("C2") ? precedent(d) : undefined;
	const archive = {
		length: s.seen,
		link: (index: number): Link | null => {
			if (index === s.seen) {
				if (s.returning) return lifeLink(s.returning);
				return d.pending?.ready ? appealLink(d, d.pending.index) : null;
			}
			const amended = d.amendments.find((entry) => entry.position === index);
			if (amended) return appealLink(d, amended.index);
			const visit = s.returns.visits.find(([pos]) => pos === index);
			return visit ? lifeLink(s.returns.files[visit[1]]) : null;
		},
		at: (index: number) => {
			let original = index;
			for (const entry of d.amendments) {
				if (entry.position > index) break;
				if (entry.position === index) return amendment(entry.index);
				original--;
			}
			for (const [position, file] of s.returns.visits) {
				if (position > index) break;
				if (position === index) return s.returns.files[file];
				original--;
			}
			return intakeFile(original, s.caseSeed);
		},
	};
	return {
		...rates(s),
		alternate: alternateOffice(s),
		decor: s.decor,
		hiddenHosts: s.hiddenHosts,
		plainLift: s.plainLift,
		temporal: s.temporal,
		parallel: s.parallel,
		entropy: s.entropy,
		reclaimed: rates({
			...s,
			entropy: { ...s.entropy, retired: s.entropy.draft },
		}),
		press: s.press,
		heaven: s.heaven,
		pressEarned: s.pressEarned,
		heavenEarned: s.heavenEarned,
		it: s.it,
		itEarned: s.itEarned,
		legal: s.legal,
		legalEarned: s.legalEarned,
		accounting: s.accounting,
		accountingEarned: s.accountingEarned,
		audit: s.audit,
		executive: s.executive,
		maintenance: s.maintenance,
		hell: s.hell,
		mystery: s.mystery,
		repairEarned: s.repairEarned,
		hellEarned: s.hellEarned,
		field: s.field,
		fieldEarned: s.fieldEarned,
		reports: ready(s.field),
		lives: s.lives,
		returning: s.returning,
		records: s.records,
		recordsEarned: s.recordsEarned,
		batchBonus: indexBonus(s),
		...production(s),
		mail: s.mail,
		mailEarned: s.mailEarned,
		funding: s.funding,
		staff: s.staff,
		uniform: s.uniform,
		posters: s.posters,
		trophies: earned(s),
		stampRate: 0,
		holdRate: holdRate(s),
		wallet: s.wallet,
		gross: gross(s),
		stamps: s.stamps,
		repeat: false,
		sound: s.sound,
		music: s.music,
		title: titles[s.highest],
		nextGoal: goals.find((goal) => goal > gross(s)) ?? 250000 * 4 ** reward,
		current:
			s.returning ??
			(d.pending?.ready
				? amendment(d.pending.index)
				: intakeFile(
						s.seen - d.amendments.length - s.returns.visits.length,
						s.caseSeed,
					)),
		appealEarned: s.appealEarned,
		appeals: {
			unlocked: s.highest >= 1,
			active: p,
			history: d.history,
			rightOfReply: s.owned.includes("C1"),
			precedentBinder: s.owned.includes("C2"),
			returnToSender: s.owned.includes("J1"),
			pending: !!d.pending,
			amended: !!d.pending?.ready,
			answer: d.questions.includes(d.next) ? p.reply : undefined,
			precedent: prior ? `${prior.label} · ${prior.consequence}` : undefined,
			callback: followup(d),
		},
		achievements: () => achievements(s, allSkills),
		archive,
		skills: skills(s),
		packages: s.packages,
		payout: reward,
		departments: [...s.departments],
		manualEarned: s.manualEarned,
		autoEarned: s.autoEarned,
		lastShift: s.lastShift,
		blocked: false,
	};
}
