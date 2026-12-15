import type { Actions, Model } from "./contract";
import { ports, circuit, type Maintenance } from "./maintenance";
import { accessB4 } from "./unlisted";
import "./maintenance.css";
const sides = ["north", "east", "south", "west"];
function part(
	m: Maintenance,
	i: number,
	live: boolean,
	marked: boolean,
): string {
	const exits = ports(m, i);
	if (!exits.length)
		return '<div class="blank-plate" aria-hidden="true">×</div>';
	const shaft = exits
		.map((n) => `M50 50L${["50 0", "100 50", "50 100", "0 50"][n]}`)
		.join("");
	const teeth = Array.from(
		{ length: 10 },
		(_, n) =>
			`<rect x="44" y="17" width="12" height="15" transform="rotate(${n * 36} 50 50)"/>`,
	).join("");
	const rotor =
		i === 1
			? `<circle r="24" cx="50" cy="50" fill="#b63724" stroke="#181912" stroke-width="4"/><path d="${m.valve ? "M33 50H67M50 33V67" : "M38 38L62 62M62 38L38 62"}" stroke="#ffedbf" stroke-width="6"/>`
			: `<g fill="#161811" transform="rotate(${m.turns[i] * 90} 50 50)">${teeth}<circle cx="50" cy="50" r="27"/><circle cx="50" cy="50" r="21" fill="${live ? "#ffc743" : "#c5b48c"}"/><path d="M46 30h8v10h-8z"/></g>`;
	return `<div class="part"><button data-part="${i}" class="${marked ? "fault" : ""}" ${m.bypass === i ? "disabled" : ""} aria-label="Rotate ${i === 1 ? "valve" : "gear"} ${i + 1}, ${exits.map((n) => sides[n]).join(" to ")}${live ? ", powered" : ""}">
 <svg viewBox="0 0 100 100" aria-hidden="true"><path d="${shaft}" stroke="#171814" stroke-width="23"/><path d="${shaft}" stroke="${live ? "#ffdb54" : "#ecddbb"}" stroke-width="13"/>${rotor}<circle cx="50" cy="50" r="9" fill="#181811"/><text x="50" y="55" fill="#fff2be" text-anchor="middle" font-size="15">${i + 1}</text></svg></button>
 </div>`;
}
export function maintenanceView(actions: Pick<Actions, "buy" | "repair">) {
	function render(model: Model): string {
		const m = model.maintenance;
		const owned = model.skills.filter((s) => s.owned).map((s) => s.id);
		const { live, fault, complete } = circuit(m);
		const hint = owned.includes("T1") && !complete && fault !== undefined;
		const courses = model.skills
			.filter((s) => s.id.startsWith("T"))
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p>${s.id === "T3" ? "<small>Inspection Kit + Survey Team</small>" : ""}<div class="buttons"><button data-maintenance-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="workshop"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Service calls</span><button data-floor="chart">Org chart ↗</button></div>
 <h3>${m.elevator ? "Lift back in service" : m.active ? "02 · Car 2 lift relay" : "01 · Demonstration rig"}</h3>
 ${
		!m.elevator
			? `<p>Tap a part to rotate its pipes. Connect IN to OUT and open the red valve. Yellow means powered.</p>
 <div class="rig"><span>IN ▸</span><div>${m.turns.map((_, i) => part(m, i, live.has(i), hint && fault === i)).join("")}</div><span>▸ OUT</span></div>
 ${owned.includes("T2") ? `<div class="buttons bridge-tools"><strong>Bridge gear</strong>${[0, 2, 3, 4, 5].map((i) => `<button data-bridge="${i}" aria-label="Bridge gear ${i + 1}" aria-pressed="${m.bypass === i}">${i + 1}</button>`).join("")}</div>` : ""}
 <div class="buttons"><button data-fix="valve">${m.valve ? "Close" : "Open"} valve</button><button data-fix="test">Test · +${m.active ? 150 : 75} souls</button><button data-fix="reset">Reset panel</button></div>
 ${hint ? `<p>Inspection Kit · ${fault === 1 && !m.valve ? "Open the valve." : `Check part ${fault + 1}. Trace the lift path through 1, 4, 5, 2, 3 and 6.`}</p>` : ""}`
			: ""
 }
 <p class="repair-status" role="status">${m.feedback || (complete ? "Circuit live. Test the repair." : "Warranty expired in 1842.")}</p>
 ${m.elevator ? `<div class="buttons"><button data-floor="${accessB4(model) ? "unlisted" : "leads"}">${accessB4(model) ? "Ride to B4" : "Check the inspection sheet"}</button><button data-floor="field-operations">Field Operations</button></div>` : ""}
 <section class="appeal-skills"><h3>Maintenance · ${m.active ? "Requisitions" : "Restore the rig to unlock"}</h3>${courses}</section></section>`;
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		if (d.part !== undefined)
			actions.repair({ type: "rotate", index: Number(d.part) });
		else if (d.bridge !== undefined)
			actions.repair({ type: "bridge", index: Number(d.bridge) });
		else if (d.fix === "valve" || d.fix === "test" || d.fix === "reset")
			actions.repair({ type: d.fix });
		else if (d.maintenanceBuy) actions.buy(d.maintenanceBuy);
		else return false;
		return true;
	}
	return { render, click };
}
