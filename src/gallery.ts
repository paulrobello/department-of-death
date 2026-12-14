import "./gallery.css";

const shots = [
	[
		"intake",
		"Intake desk",
		"Harold Jenkins replied all. His death certificate is the first of many on your desk.",
	],
	[
		"elevator",
		"The elevator",
		"Take the passenger lift to a new assignment. The directory shows which departments are ready for you.",
	],
	[
		"chart",
		"Org chart",
		"Trace the prerequisites for a promotion, pin a goal and buy the missing upgrades together.",
	],
	[
		"records",
		"Records",
		"Two certificates, one signature and a century between them. Connect the exhibits to close the case.",
	],
	[
		"personnel",
		"Personnel",
		"Choose a post for Kevin the poltergeist. Check how the move affects the department before making it official.",
	],
	[
		"appeals",
		"Appeals",
		"Bernard’s fortune cookie promised him a long life. Hear the evidence and decide whether he gets a second chance.",
	],
	[
		"reincarnation",
		"Reincarnation",
		"Combine an old job, an unfinished regret and a new life. Ginny the Goose will be back at Intake soon.",
	],
	[
		"divine-audit",
		"Divine Audit",
		"Defend the department’s stamp count before Auditor Seraphina. She has questions about the blotter.",
	],
	[
		"executive-suite",
		"Executive Suite",
		"Sign a policy and see how it changes stamps, automation and Appeals. Revoke it for free.",
	],
	[
		"mailroom",
		"Mailroom",
		"Route paperwork to two bins. Test a new belt layout before you put it into service.",
	],
	[
		"maintenance",
		"Maintenance",
		"Rotate the pipes and open the valve. The yellow line shows how far the power travels.",
	],
	[
		"hell",
		"Hell",
		"Seat two souls with matching complaints and give them a joint hearing. Nobody agreed on the punctuation.",
	],
	[
		"field-operations",
		"Field Operations",
		"Choose a team and pack the right gear for a trip to Terminus Station.",
	],
	[
		"private-office",
		"Private office",
		"Display three trophies and choose the furniture, light and view you want for eternity.",
	],
	[
		"accounting",
		"Accounting",
		"Divide six budget stamps between three desks. Matching Gary’s request earns a one-time bonus.",
	],
	[
		"legal",
		"Legal",
		"Four people replied all. Settle their claims with one seal, then use the remaining arguments wisely.",
	],
	[
		"it",
		"IT switchboard",
		"Connect a line to process every fifth stamp. Choose an instant bonus or put the ticket on hold.",
	],
	[
		"press",
		"Public Relations",
		"A ceremonial cup has gone missing. Write the department’s response before the saucer hires a lawyer.",
	],
	[
		"heaven",
		"Heaven",
		"Four guests need a place in paradise. The library has just one seat.",
	],
	[
		"temporal",
		"Temporal Affairs",
		"Look back at a minute of focused production and choose how much to collect on your next stamp.",
	],
	[
		"parallel",
		"Parallel Offices",
		"Compare two staffing plans before you put Dave at the stamp counter.",
	],
	[
		"entropy",
		"Entropy",
		"Retire a machine and see what you can salvage. A change of heart is free.",
	],
	[
		"mobile-intake",
		"Pocket Intake",
		"The stamp, shift controls and desk upgrades share one vertical layout. A red visor and a ghost mug are optional.",
	],
	[
		"mobile-legal",
		"Legal on mobile",
		"Tap an award to review the class before sealing the settlement.",
	],
	[
		"mobile-heaven",
		"Heaven on mobile",
		"Check the remaining places and match each guest with an amenity on a phone.",
	],
] as const;
const el = <T extends HTMLElement = HTMLElement>(id: string) =>
	document.getElementById(id) as T;
const viewer = el<HTMLDialogElement>("viewer");
const hero = el<HTMLImageElement>("shot");
const full = el<HTMLImageElement>("full-shot");
const kind = (id: string) => (id.startsWith("mobile-") ? "mobile" : "desktop");
const num = (i: number) => String(i + 1).padStart(2, "0");
let current = 0;
const buttons = shots.map(([id, title], i) => {
	const button = document.createElement("button");
	button.dataset.shot = id;
	button.innerHTML = `<img loading="lazy" src="/screenshots/thumbs/${id}.webp" alt=""><span><b>${num(i)}</b> ${title}</span>`;
	button.onclick = () => {
		select(i);
		if (!location.hash) history.replaceState(null, "", "#intake");
		el("expand").focus({ preventScroll: true });
		document.querySelector(".heading")?.scrollIntoView({ block: "start" });
	};
	el("photos").append(button);
	return button;
});
function select(i: number) {
	current = i;
	const [id, title, description] = shots[i];
	const src =
		id === "intake"
			? new URL("../docs/intake.png", import.meta.url).href
			: `/screenshots/${id}.jpg`;
	hero.src = src;
	hero.alt = full.alt = `${title}. ${description}`;
	if (viewer.open) full.src = src;
	el<HTMLAnchorElement>("original").href = src;
	el("number").textContent = `${num(i)} / ${shots.length}`;
	el("device").textContent = kind(id);
	el("title").textContent = title;
	el("light-title").textContent = `${num(i)} · ${title}`;
	el("description").textContent = description;
	buttons.forEach((btn, j) => {
		btn.setAttribute("aria-current", String(i === j));
	});
	if (location.hash !== `#${id}` && (i !== 0 || location.hash))
		history.replaceState(null, "", `#${id}`);
}
function step(delta: number) {
	let i = current;
	do {
		i = (i + delta + shots.length) % shots.length;
	} while (buttons[i].hidden);
	select(i);
}
function openViewer() {
	full.src = hero.src;
	viewer.showModal();
}
const filters = document.querySelectorAll<HTMLButtonElement>("[data-filter]");
function filter(type: string) {
	filters.forEach((btn) => {
		btn.setAttribute("aria-pressed", String(btn.dataset.filter === type));
	});
	buttons.forEach((btn, i) => {
		btn.hidden = type !== "all" && kind(shots[i][0]) !== type;
	});
	const visible = buttons.filter((b) => !b.hidden);
	el("count").textContent = `${visible.length} files`;
	if (buttons[current].hidden) select(buttons.indexOf(visible[0]));
}
filters.forEach((btn) => {
	btn.onclick = () => filter(btn.dataset.filter ?? "all");
});
function fromHash() {
	const i = shots.findIndex(([id]) => id === location.hash.slice(1));
	filter("all");
	select(Math.max(i, 0));
}
window.addEventListener("hashchange", fromHash);
el("expand").onclick = openViewer;
el("dismiss").onclick = () => viewer.close();
el("next").onclick = el("forward").onclick = () => step(1);
el("prev").onclick = el("back").onclick = () => step(-1);
document.addEventListener("keydown", (event) => {
	if (event.altKey || event.ctrlKey || event.metaKey) return;
	if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
		event.preventDefault();
		step(event.key === "ArrowLeft" ? -1 : 1);
	}
});
for (const surface of [hero, full]) {
	let start: Touch | undefined;
	surface.addEventListener(
		"touchstart",
		(e) => {
			start = e.touches.length === 1 ? e.touches[0] : undefined;
		},
		{ passive: true },
	);
	surface.addEventListener(
		"touchend",
		(e) => {
			const end = e.changedTouches[0];
			if (!start || !end || e.touches.length) return;
			const dx = end.clientX - start.clientX;
			if (
				Math.abs(dx) > 55 &&
				Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5
			)
				step(dx < 0 ? 1 : -1);
			start = undefined;
		},
		{ passive: true },
	);
}
fromHash();
