import type { Actions, Model } from "./contract";
import { equipment, places, busy, itinerary, type FieldJob } from "./field";
import { candidates, stationed, type Clerk } from "./personnel";
import { postcard } from "./postcard";
import "./field.css";

function teamName(id: FieldJob["team"]) {
	return id === "training" ? "Training team" : candidates[id].name;
}
function jobPanel(job: FieldJob, m: Model): string {
	const harold = m.appeals.history.find((r) => r.caseId === "harold-jenkins");
	const site = places[job.location];
	const title = `<small>Assignment ${job.id} · ${teamName(job.team)} · ${equipment[job.equipment]}</small><h3>${site.name}</h3>`;
	const report =
		job.stage === "travel"
			? `<p>Return in <b data-remaining="${job.id}">${Math.ceil(job.remaining / 1000)}s</b> · ${job.reward} souls</p>`
			: job.stage === "interview"
				? `<p>${site.witness}</p><div class="buttons">${site.routes.map((text, i) => `<button data-route="${i}" data-job="${job.id}">${text}</button>`).join("")}</div>`
				: job.stage === "evidence"
					? `<p>${site.clues[job.route ?? 0]}</p><div class="buttons"><button data-report="${job.id}">Submit evidence</button></div>`
					: `<p>${site.report}</p><div class="buttons"><button data-field-claim="${job.id}">Claim · ${job.reward} souls</button></div>`;
	return `<article class="assignment">${title}${harold && job.location === "cemetery" ? `<p class="callback">Harold Jenkins · ${harold.outcome === "reinstate" ? "I’m here to collect my old nameplate." : "Please remove me from this plot."}</p>` : ""}${report}</article>`;
}
export function fieldView(actions: Pick<Actions, "buy" | "field">) {
	function render(m: Model): string {
		const f = m.field,
			site = places[f.location];
		const owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const trip = itinerary(f, owned);
		const full = f.jobs.length >= trip.capacity;
		const available = (team: FieldJob["team"]) =>
			!busy(f, team) && (team === "training" || !stationed(m.staff, team));
		const teams: FieldJob["team"][] = [
			"training",
			...m.staff.hired.filter(
				(id) => id === "scout" || m.departments.includes("Personnel"),
			),
		];
		const cards = Object.entries(places)
			.map(
				([id, item]) =>
					`<button class="postcard" data-field-location="${id}" aria-pressed="${id === f.location}">${postcard(id)}<strong>${item.name}</strong></button>`,
			)
			.join("");
		const teamButtons = teams
			.map(
				(id) =>
					`<button data-field-team="${id}" aria-pressed="${f.team === id}" ${available(id) ? "" : "disabled"}>${teamName(id)}${!available(id) ? (busy(f, id) ? " · Away" : " · Posted") : id !== "training" ? " +15" : ""}</button>`,
			)
			.join("");
		const gear = Object.entries(equipment)
			.map(
				([id, name]) =>
					`<button data-field-equipment="${id}" aria-pressed="${f.equipment === id}">${name}${owned.includes("X1") && site.tool === id ? " ★" : ""}</button>`,
			)
			.join("");
		const courses = m.skills
			.filter((s) => s.id.startsWith("X"))
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p><div class="buttons"><button data-field-skill="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price} souls`}</button></div></article>`,
			)
			.join("");
		const canPlay =
			f.routes[f.location] === undefined &&
			!f.jobs.some((j) => j.location === f.location);
		return `<section class="expeditions"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Teams out · ${f.jobs.length}/${trip.capacity}</span><button data-floor="chart">Org chart ↗</button></div>
 ${f.lastClaim ? `<p class="callback" role="status">${f.lastClaim}</p>` : ""}
 ${f.jobs.map((job) => jobPanel(job, m)).join("")}
 <div class="postcards">${cards}</div>
 <p>${site.description} ${f.leads.includes(f.location) ? "" : `First report · ${site.prize}.`}</p>
 ${
		full
			? ""
			: `<div class="dispatch-form">
 <h3>Choose a team</h3><div class="buttons">${teamButtons}</div>
 <p>Posted clerks must come off duty first. Teams return when you claim their report.${m.cover && f.team === "mabel" ? " Sending Mabel costs 10 souls/sec in Mailroom coverage until you claim her report." : ""}</p>
 <h3>Pack equipment</h3><div class="buttons">${gear}</div>
 <p>${trip.match ? "Matching equipment · +30 included." : "Matching gear adds 30 souls."} ${owned.includes("T3") ? "Hazard Pay · Safe route saves 10s. " : ""}Travel only advances while the game has focus.</p>
 <div class="buttons dispatch-buttons">${canPlay ? `<button data-field-play ${available(f.team) ? "" : "disabled"}>Investigate now · ${trip.reward} souls</button>` : ""}<button data-field-dispatch ${available(f.team) ? "" : "disabled"}>Dispatch · ${trip.duration}s · ${trip.reward} souls</button></div></div>`
 }
 ${f.leads.length ? `<h3>Field notebook</h3>${f.leads.map((id) => `<p><strong>${places[id].name} · </strong>${f.routes[id] === undefined ? "" : `${places[id].clues[f.routes[id]]} `}${places[id].report}</p>`).join("")}` : ""}
 <section class="appeal-skills"><h3>Requisitions · ${f.active ? "This shift" : "Send a team to unlock"}</h3>${courses}</section></section>`;
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		if (d.fieldLocation)
			actions.field({
				type: "location",
				id: d.fieldLocation as FieldJob["location"],
			});
		else if (d.fieldTeam)
			actions.field({ type: "team", id: d.fieldTeam as Clerk | "training" });
		else if (d.fieldEquipment)
			actions.field({
				type: "equipment",
				id: d.fieldEquipment as FieldJob["equipment"],
			});
		else if (d.fieldPlay !== undefined || d.fieldDispatch !== undefined)
			actions.field({
				type: "dispatch",
				interactive: d.fieldPlay !== undefined,
			});
		else if (d.job)
			actions.field({
				type: "choice",
				id: d.job,
				route: d.route === "0" ? 0 : 1,
			});
		else if (d.report) actions.field({ type: "report", id: d.report });
		else if (d.fieldClaim) actions.field({ type: "claim", id: d.fieldClaim });
		else if (d.fieldSkill) actions.buy(d.fieldSkill);
		else return false;
		return true;
	}
	function tick(m: Model) {
		for (const j of m.field.jobs) {
			const el = document.querySelector(`[data-remaining="${j.id}"]`);
			if (el) el.textContent = `${Math.ceil(j.remaining / 1000)}s`;
		}
	}
	return { render, click, tick };
}
