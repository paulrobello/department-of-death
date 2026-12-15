import type { Feedback, Model } from "./contract";
import { floorLessons } from "./lessons";
import "./training.css";

type Lesson = readonly (readonly [string, string])[];
const assignments: Record<string, string> = {
	R1: "Connect two related exhibits",
	P1: "Assign a clerk to a post",
	C1: "Issue a ruling",
	N1: "Release a soul",
	D1: "Answer a finding",
	E1: "Sign a policy",
	K1: "File a complete budget",
	Y1: "Seal a class action",
	I1: "Connect a rule",
	V1: "Publish a statement",
	W1: "Welcome a group",
	Z1: "Start the ledger",
	O1: "Copy the live roster",
	G1: "Inspect the machinery",
	L1: "Apply a working route",
	T1: "Repair the demonstration machine",
	Q1: "Hear a complaint",
	X1: "Send a team into the field",
};
const complete = "First assignment complete · Training unlocked";
const lessons: Record<string, Lesson> = {
	...floorLessons,
	intake: [
		[
			"Stamp your first certificate",
			"Press the stamp on the certificate or hit Space. Each form earns souls. Gary will slide the next one into place.",
		],
		[
			"Save 10 souls",
			"Keep tapping until Probationary Ink lights up in Intake. Each press counts once. Steady Hand unlocks holding later.",
		],
		[
			"Buy Probationary Ink",
			"Spend 10 souls on Probationary Ink to double your starting stamp. Click or press Enter to buy. On touch, tap to inspect, then tap again to buy.",
		],
		[
			"Choose your next hire or tool",
			"Save 30 for Rubber of Authority to earn more per stamp, or 40 for an Unpaid Intern who earns while you work. Keep this tab active to earn.",
		],
		[
			"Plan your route",
			"Open Full org chart to pin a goal. Auto-Stamp unlocks Repeat for hands-free stamping. Your intern works a separate pile.",
		],
		[
			"Make Junior Reaper",
			"Reach 1,000 gross souls to open Appeals in the Elevator. Spending doesn’t slow promotion. Shift shows your total and lets you replay this tutorial.",
		],
	],
	elevator: [
		[
			"Pick an assignment",
			"Choose a lit stop to enter. Read the smaller line on a locked stop for its requirement. Compact directory swaps the pictures for a list.",
		],
		[
			"Climb the ranks",
			"Earn 1,000 gross souls for Appeals, 10,000 for the specialist desks and 50,000 for management duties. Your wallet can be empty and you’ll still get promoted.",
		],
		[
			"Open a department",
			"Some stops lead to Shift first. Spend a Severance Package there to open Records or Personnel. Back to desk always returns you to Intake.",
		],
	],
	chart: [
		[
			"Find a skill",
			"Choose a branch with Jump to. Hover, focus or tap a tile to inspect its price and effect. A click, Enter or a second tap buys an affordable level.",
		],
		[
			"Follow the prerequisites",
			"Pin a goal to trace what’s missing. If a branch asks for orientation, visit that floor and do its first assignment. Reading the tutorial alone won’t unlock it.",
		],
		[
			"Check the total",
			"Buy path spends the listed total on every missing prerequisite and your goal together. All departments draw from the same wallet.",
		],
	],
	shift: [
		[
			"Read your pay slip",
			"Gross counts everything earned this shift. Your wallet shows what’s left to spend. Check On this shift for work waiting on other floors.",
		],
		[
			"Review restructuring",
			"At 250,000 gross, review the offer for a Severance Package. Confirming resets your wallet and temporary upgrades. Read the losses first or keep playing.",
		],
		[
			"Spend a package",
			"Open Records for investigations or Personnel for staff. Each permanently doubles stamping and automatic income. Opening both takes two packages.",
		],
	],
	archive: [
		[
			"Read the files",
			"At 1,000 gross, revisit stamped certificates here. The newest is first. Use Older and Newer to move through groups of 25.",
		],
		[
			"Trace a return",
			"Look for Prior file on linked cases to see what happened before. Once Records opens, Casebook takes you to its investigations.",
		],
	],
};

export function training(
	desk: HTMLElement,
	room: HTMLElement,
	toggle: HTMLElement,
	copy: Record<string, Lesson> = lessons,
) {
	const prefix = "department-of-death.training.";
	const memory = new Map<string, number>();
	function read(key: string): number | undefined {
		if (memory.has(key)) return memory.get(key);
		try {
			const value = localStorage.getItem(prefix + key);
			if (value !== null && Number.isInteger(Number(value)))
				return Number(value);
		} catch {
			/* Storage may be unavailable in temporary play. */
		}
	}
	function save(key: string, step: number): void {
		memory.set(key, step);
		try {
			localStorage.setItem(prefix + key, String(step));
		} catch {
			/* Keep the session copy. */
		}
	}
	let current = "";
	let entry: string | undefined;
	let oriented = false;
	function ready(model: Model): boolean {
		return (
			!!entry &&
			model.skills.some((s) => s.id === entry && (s.available || s.owned))
		);
	}
	let deskStep = read("intake") ?? -1;
	let roomStep = -1;
	let muted = read("muted") === 1;
	function show(key: string, step: number, focus = false): void {
		const intake = key === "intake";
		const panel = intake ? desk : room;
		const lesson = copy[key];
		const item = lesson?.[step];
		panel.hidden = !item;
		if (intake) deskStep = step;
		else {
			roomStep = step;
			toggle.hidden = !lesson;
			toggle.setAttribute("aria-expanded", String(!!item));
		}
		if (!item) {
			panel.replaceChildren();
			if (focus)
				(intake ? document.getElementById("stamp") : toggle)?.focus({
					preventScroll: true,
				});
			return;
		}
		const [title, body] = item;
		const last = step === lesson.length - 1;
		panel.innerHTML = `<div aria-live="polite" aria-atomic="true"><h3><span></span></h3><p></p></div>
  <div class="lesson-actions"><button data-lesson="skip">Skip tutorial</button>${step ? '<button data-lesson="back">Back</button>' : ""}<button data-lesson="next">${last ? "Finish" : "Next"}</button></div>`;
		const text = panel.querySelector<HTMLElement>("[aria-live]");
		const heading = panel.querySelector<HTMLElement>("h3");
		const progress = panel.querySelector<HTMLElement>("h3 span");
		const paragraph = panel.querySelector<HTMLElement>("p");
		if (!text || !heading || !progress || !paragraph) return;
		progress.textContent = `${step + 1} / ${lesson.length}`;
		heading.append(` ${title}`);
		paragraph.textContent = body;
		if (!intake && entry) {
			const goal = document.createElement("strong");
			goal.className = "lesson-goal";
			goal.textContent = oriented
				? complete
				: `${assignments[entry]} to unlock training`;
			text.append(goal);
		}
		if (focus)
			panel
				.querySelector<HTMLButtonElement>('[data-lesson="next"]')
				?.focus({ preventScroll: true });
	}
	function move(key: string, step: number, focus = false): void {
		save(key, step);
		show(key, step, focus);
	}
	show("intake", deskStep);
	return {
		visit(key: string, firstSkill: string | undefined, model: Model): void {
			entry = firstSkill;
			oriented = ready(model);
			current = key;
			show(key, muted ? -1 : (read(key) ?? 0));
		},
		settings(): string {
			return `<div class="buttons"><button data-lesson="restart">Intake tutorial</button><button data-lesson="auto" aria-pressed="${!muted}">Auto tutorials ${muted ? "off" : "on"}</button></div>`;
		},
		click(button: HTMLButtonElement): void {
			const action = button.dataset.lesson;
			if (action === "restart") {
				move("intake", 0);
				desk.scrollIntoView({ block: "nearest" });
				return;
			}
			if (action === "auto") {
				muted = !muted;
				save("muted", Number(muted));
				button.setAttribute("aria-pressed", String(!muted));
				button.textContent = muted ? "Auto tutorials off" : "Auto tutorials on";
				if (muted) {
					show(current, -1);
					move("intake", -1);
				}
				return;
			}
			const intake = desk.contains(button);
			const key = intake ? "intake" : current;
			const step = intake ? deskStep : roomStep;
			const next =
				action === "toggle"
					? step < 0
						? 0
						: -1
					: action === "skip"
						? -1
						: step + (action === "back" ? -1 : 1);
			move(key, copy[key][next] ? next : -1, true);
		},
		update(model: Model, event?: Feedback): void {
			if (entry && !oriented && roomStep >= 0 && ready(model)) {
				oriented = true;
				const status = room.querySelector(".lesson-goal");
				if (status) status.textContent = complete;
			}
			if (!event) return;
			if (event.type === "welcome" || event.type === "new-game") {
				if (!muted) move("intake", 0);
			} else if (event.type === "stamp" && deskStep === 0) move("intake", 1);
			else if (event.type === "stamp" && deskStep === 1 && model.wallet >= 10)
				move("intake", 2);
			else if (
				event.type === "buy" &&
				deskStep >= 0 &&
				deskStep <= 2 &&
				model.skills.some((s) => s.id === "S" && s.owned)
			)
				move("intake", 3);
			else if (
				event.type === "buy" &&
				deskStep === 3 &&
				["M1", "A1"].includes(event.id)
			)
				move("intake", 4);
		},
	};
}
