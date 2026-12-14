import type { Model } from "./contract";

export interface SkillRoom {
	id: string;
	name: string;
}

const rooms: Record<string, SkillRoom> = {
	S: { id: "intake", name: "Intake" },
	M: { id: "intake", name: "Intake" },
	A: { id: "intake", name: "Intake" },
	B: { id: "intake", name: "Intake" },
	H: { id: "intake", name: "Intake" },
	F: { id: "intake", name: "Intake" },
	C: { id: "appeals", name: "Appeals" },
	J: { id: "appeals", name: "Appeals" },
	R: { id: "records", name: "Records" },
	P: { id: "personnel", name: "Personnel" },
	L: { id: "mailroom", name: "Mailroom" },
	N: { id: "reincarnation", name: "Reincarnation" },
	X: { id: "field-operations", name: "Field Operations" },
	T: { id: "maintenance", name: "Maintenance" },
	Q: { id: "hell", name: "Hell" },
	I: { id: "it", name: "IT" },
	Y: { id: "legal", name: "Legal" },
	K: { id: "accounting", name: "Accounting" },
	D: { id: "divine-audit", name: "Divine Audit" },
	E: { id: "executive-suite", name: "Executive Suite" },
	V: { id: "press", name: "Public Relations" },
	W: { id: "heaven", name: "Heaven" },
	Z: { id: "temporal", name: "Temporal Affairs" },
	G: { id: "entropy", name: "Entropy" },
	O: { id: "parallel", name: "Parallel Offices" },
};

const order = [
	"intake",
	"records",
	"personnel",
	"appeals",
	"mailroom",
	"reincarnation",
	"field-operations",
	"maintenance",
	"hell",
	"it",
	"legal",
	"accounting",
	"divine-audit",
	"executive-suite",
	"press",
	"heaven",
	"temporal",
	"entropy",
	"parallel",
] as const;

export function skillRoom(id: string): SkillRoom {
	return rooms[id[0]] ?? { id: "intake", name: "Intake" };
}

export function chartJumps(model: Model, selected: string): string {
	const first = new Map<string, string>();
	for (const skill of model.skills) {
		const room = skillRoom(skill.id);
		if (!first.has(room.id)) first.set(room.id, skill.id);
	}
	const options = order
		.filter((id) => first.has(id))
		.map((id) => {
			const skill = first.get(id) as string;
			const room = skillRoom(skill);
			return `<option value="${skill}"${skillRoom(selected).id === id ? " selected" : ""}>${room.name}</option>`;
		})
		.join("");
	return `<label class="jump-skill">Jump to <select id="jump-skill">${options}</select></label>`;
}

export function pendingWork(model: Model): string {
	const links: { floor: string; label: string }[] = [];
	const add = (floor: string, label: string): void => {
		if (!links.some((link) => link.floor === floor))
			links.push({ floor, label });
	};
	if (model.returning) add("intake", "Stamp a returning soul");
	if (model.temporal.armed) add("intake", "Collect time bonus");
	if (model.appeals.amended) add("intake", "Stamp amended certificate");
	if (model.records.review && model.records.solved < 3)
		add("records", "Review Records finding");
	if (model.field.jobs.some((job) => job.stage === "ready"))
		add("field-operations", "Claim field report");
	else if (
		model.field.jobs.some(
			(job) => job.stage === "interview" || job.stage === "evidence",
		)
	)
		add("field-operations", "Continue field decision");
	if (
		model.hell.groups.some((group) => group.seated) &&
		model.hell.windows.some((remaining) => remaining === 0)
	)
		add("hell", "Route waiting hearing");
	if (!model.press.last && model.press.selected.length === 2)
		add("press", "Publish statement");
	if (!model.heaven.paid && model.heaven.seats.every((seat) => seat !== null))
		add("heaven", "Welcome residents");
	if (model.legal.selected) add("legal", "Seal selected class");
	if (model.audit.frozen && model.audit.commendations < 3)
		add("divine-audit", "Review audit finding");
	if (
		model.mystery.directive &&
		!model.executive.ending &&
		model.skills.some((s) => s.id === "E1")
	)
		add("executive-suite", "Call final hearing");
	if (!links.length) return "";
	return `<section class="pending-work"><h3>On this shift</h3><div class="buttons">${links.map((link) => `<button data-floor="${link.floor}">${link.label}</button>`).join("")}</div></section>`;
}
