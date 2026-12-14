import type { Model } from "./contract";
import { pressArt, heavenArt } from "./wings-art";
import { entropyArt, parallelArt, timeArt } from "./experiment-art";
import { switchboardArt } from "./switchboard-art";
import { legalArt } from "./legal-art";
import { accountingArt } from "./accounting-art";
import { boardroom, auditor } from "./management-art";
import { staffPortrait } from "./staff-art";
import { lifeArt } from "./life-art";
import { icon, portrait } from "./illustrations";
import { postcard } from "./postcard";
import "./cutaway.css";

function art(id: string, m: Model): string {
	const trio = (images: string[]) =>
		`<span class="mini-set">${images.join("")}</span>`;
	switch (id) {
		case "press":
			return pressArt(!!m.press.last);
		case "heaven":
			return heavenArt(!!m.heaven.paid);
		case "temporal":
			return timeArt();
		case "entropy":
			return entropyArt();
		case "parallel":
			return parallelArt();
		case "it":
			return switchboardArt(!!m.it.rules.length);
		case "legal":
			return legalArt(!!m.legal.sealed.length);
		case "accounting":
			return accountingArt(!!m.accounting.filed);
		case "executive-suite":
			return boardroom(m.executive.ending);
		case "divine-audit":
			return auditor();
		case "field-operations":
			return postcard(m.field.location);
		case "reincarnation":
			return trio([lifeArt("frog"), lifeArt("goose"), lifeArt("raccoon")]);
		case "personnel":
			return trio(["mabel", "kevin", "brenda"].map(staffPortrait));
		case "appeals":
			return trio(
				["Bernard Whitmore", "Edna Pritchard", "June Sharp"].map((name) =>
					portrait({ name, cause: "", last: "" }),
				),
			);
		case "private-office":
			return trio([icon("office"), icon("calendar"), icon("office")]);
		case "maintenance":
			return trio(["gears", "belt", "gears"].map(icon));
		case "mailroom":
			return trio(["copies", "belt", "filing"].map(icon));
		case "records":
			return trio(["filing", "copies", "filing"].map(icon));
		case "hell":
			return trio(["ghosts", "megaphone", "ghosts"].map(icon));
		case "intake":
			return trio(["copies", "stamp", "copies"].map(icon));
		default:
			return trio(["ghosts", "vortex", "ghosts"].map(icon));
	}
}
export function lift(directory: string, m: Model): string {
	const nav = `<section class="lift-mode"><strong>Passenger lift</strong><button id="lift-mode">${m.plainLift ? "Illustrated building" : "Compact directory"}</button></section>`;
	if (m.plainLift) return nav + directory;
	const template = document.createElement("template");
	template.innerHTML = directory;
	const root = template.content.querySelector(".directory");
	if (!root) return nav + directory;
	root.classList.add("cutaway-mode");
	const grid = document.createElement("section");
	grid.className = "cutaway-grid";
	const stops = root.querySelectorAll<HTMLButtonElement>("button[data-floor]");
	stops[0]?.before(grid);
	for (const button of stops) {
		const id = button.dataset.room ?? button.dataset.floor ?? "";
		button.classList.add("cutaway-stop");
		if (button.dataset.floor === "shift")
			button.classList.add("requires-package");
		const scene = document.createElement("span");
		scene.className = "room-scene";
		scene.setAttribute("aria-hidden", "true");
		scene.innerHTML = art(id, m);
		button.prepend(scene);
		grid.append(button);
	}
	return nav + template.innerHTML;
}
