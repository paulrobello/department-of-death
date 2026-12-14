import { resolutions } from "./executive";
import type { Model } from "./contract";
import { accessB4, type Lead } from "./unlisted";
import "./unlisted.css";

const notes: Record<Lead, [string, string]> = {
	desk: [
		"Two desks, one timecard",
		"Under a century of dust, both desks have the same nameplate. Gary punched in on the left. Every hundred years the machine punches him in again on the right. The second drawer needs a countersignature.",
	],
	witness: [
		"Nell Price · Acting night clerk",
		"“I came down to cover Gary’s lunch. When they erased this floor, payroll forgot to send a relief clerk. Here. Take my stamp. And if you see Gary, tell him his soup’s gone cold.”",
	],
	directive: [
		"Directive 04 · Continuity of service",
		"If an employee dies before relief arrives, copy their most recent certificate, advance the date by one century and renew their probation. File all copies below B3. Destroy the lift button after use.",
	],
};

function office(open: boolean): string {
	const cabinets = Array.from(
		{ length: 4 },
		(_, i) =>
			`<g transform="translate(${7 + i * 54} ${52 + (i % 2) * 10})"><path fill="#517872" d="M0 0h51v105H0z"/>${[0, 1, 2, 3].map((j) => `<path fill="#24504e" d="M3 ${4 + 24 * j}h45v21H3z"/><path stroke="#dfbf7e" d="M18 ${13 + 24 * j}h15"/>`).join("")}</g>`,
	).join("");
	return `<svg class="night-office" viewBox="0 0 660 205" aria-label="Nell at the switchboard between two abandoned desks and a sealed cabinet" role="img" xmlns="http://www.w3.org/2000/svg">
 <g stroke="#141918" stroke-width="4" stroke-linejoin="round">
 <path fill="#123c3b" d="M0 0h660v205H0z"/><path d="M0 21h660M0 32h660M291 0v34m49-34v34" fill="none"/>
 ${cabinets}
 <path fill="#0b2a29" d="M427 33h202v144H427z"/><path fill="#f3be65" d="M445 47h168v106H445z"/>
 <path fill="#203c37" d="M450 52h158v96H450z"/>
 <path stroke="#fff1bc" stroke-width="5" d="M463 65h41m-41 11h24m-24 11h33"/>
 <path fill="#c13824" d="M539 60h54v61h-54z"/><text x="566" y="105" font-family="Anton,sans-serif" font-size="39" text-anchor="middle" fill="#fff0bd" stroke="none">B4</text>
 <path fill="#f5d16f" opacity=".27" stroke="none" d="M260 37h105l102 153H158z"/>
 <path fill="#edb249" d="M247 40l28-19h76l26 19z"/><path stroke="#fff6bb" stroke-width="8" d="M254 44h116"/>
 <path fill="#fbefcc" d="M260 154l12-48q-10-47 44-47 54 0 44 47l16 48z"/>
 <path d="M270 88q40-42 89 0l5-11q-14-34-57-23-33 5-37 34" fill="#a6b9a4"/>
 <circle cx="315" cy="68" r="6" fill="#edb249"/>
 <path d="M269 96h94" stroke-width="6"/><g fill="#efab44"><circle cx="293" cy="99" r="14"/><circle cx="338" cy="99" r="14"/></g>
 <path d="M296 93v11m38-11v11m-28 17q11 7 19-2" fill="none"/>
 <path d="M264 148v-38q-15-1-11-22t14-10" stroke-width="10" fill="none"/>
 <path fill="#bd4c31" d="M215 135h209l19 47H193z"/><path stroke="#f4cd72" stroke-dasharray="9 9" stroke-width="9" d="M230 148h180m-190 16h190"/>
 <path fill="#081e1e" d="M0 181h660v24H0z"/>
 ${[0, 460].map((x) => `<g transform="translate(${x} 0)"><path fill="#cc8e4f" d="M0 148h200v57H0z"/><path fill="#724630" d="M0 160h200v45H0z"/><path fill="#f3d994" d="M79 166h47v20H79z"/><path fill="#fbefcc" d="M13 147l4-31 68 2 3 29zM13 129h70m-66 9h69"/><path fill="#132321" d="M109 148l8-19h52l8 19z"/><path fill="#f6d47c" d="M120 128v-23h46v23z"/></g>`).join("")}
 ${open ? '<path fill="#fff4cf" d="M515 148l-6-64 61-6 7 70z"/><path d="M521 98l37-4m-36 15l38-4m-37 15l30-3"/><circle cx="560" cy="131" r="10" fill="#b8341e"/>' : ""}
 </g></svg>`;
}
export function leads(m: Model): string {
	const ruled = m.appeals.history.length > 0,
		lift = m.maintenance.elevator;
	return `<div class="night-file"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Missing stop</span></div>
 <h3>The button that isn’t there</h3>
 <p>Car 2 stops once more than the floor plan allows. Prove it either way.</p>
 <article><h4>Records · ${m.records.solved}/3</h4>
 <p>${["Find the two death dates on Elias Vane’s certificates.", "Gary’s initials are on the copy. Trace his pay slips.", "Gary’s been on probation for 4,000 years. Check the lift log."][m.records.solved] ?? "Car 2 stopped below B3."}</p>
 <div class="buttons"><button data-floor="${m.departments.includes("Records") ? "records" : "shift"}">${m.departments.includes("Records") ? "Investigate" : "Open Records · 1 package"}</button></div></article>
 <article><h4>Carbon copy · ${Number(ruled) + Number(lift)}/2</h4>
 <p>${ruled ? "✓ The carbon copy of your first ruling carries a B4 routing stamp signed by Gary." : "Rule on any appeal to get a carbon copy."}</p>
 <p>${lift ? "✓ The inspection sheet lists an extra stop below B3." : "Repair the elevator in Maintenance to get its inspection sheet."}</p>
 <div class="buttons">${ruled ? "" : '<button data-floor="appeals">Hear appeal</button>'}${lift ? "" : `<button data-floor="maintenance" ${m.skills.some((s) => s.id === "T1") ? "" : "disabled"}>Maintenance · Acting Supervisor</button>`}</div></article>
 ${m.field.leads.includes("hotel") ? "<p>Field note · The Last Resort has billed Gary for 4,000 years of room service.</p>" : ""}</div>`;
}
export function unlisted(m: Model): string {
	if (!accessB4(m)) return leads(m);
	const book = m.mystery;
	const result = m.executive.ending ? resolutions[m.executive.ending] : null;
	const choice = book.reading;
	const label = book.directive
		? "Directive filed"
		: book.desk && book.witness
			? "Open drawer 04"
			: "Inspect both leads";
	return `<section class="night-file"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>${label}</span></div>
 ${office(book.directive)}
 <h3>${result?.label ?? "The night shift"}</h3>
 <p>${result ? result.line : m.records.solved >= 3 ? "The log was right. Car 2 stops here for six seconds." : "Gary’s routing stamp matches the missing stop on the inspection sheet."}</p>
 <div class="buttons">${(["desk", "witness", "directive"] as const).map((id, i) => `<button data-lead="${id}" aria-pressed="${choice === id}" ${i === 2 && !(book.desk && book.witness) ? "disabled" : ""}>${book[id] ? "✓ " : ""}${["Search desks", "Talk to Nell", "Read directive"][i]}</button>`).join("")}</div>
 ${choice ? `<article role="status"><h4>${notes[choice][0]}</h4><p>${notes[choice][1]}</p></article>` : ""}
 <h4>Casebook · ${Number(book.desk) + Number(book.witness) + Number(book.directive)}/3</h4>
 <p>${book.desk ? "Gary has two timecards." : "Whose desks were these?"} ${book.witness ? "Nell handed over her stamp." : "Who kept the office open?"} ${result ? "The chair signed the resolution. Reopen the hearing upstairs to change it." : book.directive ? "Directive 04 accounts for the copied certificates. Who signed it? The signature block has been cut away." : "The drawer needs a timecard and a countersignature."}</p>${book.directive ? (m.skills.some((s) => s.id === "E1") ? `<div class="buttons"><button data-floor="executive-suite">Executive Suite · ${result ? "Revisit" : "Call"} hearing</button></div>` : "<p>Take Directive 04 upstairs once you reach Acting Supervisor and own Records and Personnel.</p>") : ""}</section>`;
}
