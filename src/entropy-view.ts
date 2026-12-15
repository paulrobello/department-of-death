import type { Actions, Model } from "./contract";
import { machines, limit } from "./entropy";
import { entropyArt } from "./experiment-art";
import "./experiments.css";
const swap = { S: "+2/sec", M1: "+5/sec", A1: "+3/stamp", A2: "+8/stamp" };
export function entropyView(actions: Pick<Actions, "buy" | "entropy">) {
	function render(m: Model): string {
		const e = m.entropy,
			owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const cap = limit(owned);
		const different = machines.some(
			(id) => e.draft.includes(id) !== e.retired.includes(id),
		);
		const rows = machines
			.map((id) => {
				const skill = m.skills.find((s) => s.id === id);
				const checked = e.draft.includes(id);
				return `<button data-machine="${id}" aria-pressed="${checked}" ${!skill?.owned || (!checked && e.draft.length >= cap) ? "disabled" : ""}>
 <strong>${skill?.name}</strong><small>${!skill?.owned ? "Buy at Intake" : checked ? "✓ Retire" : "Keep"} · ${swap[id]} per level</small></button>`;
			})
			.join("");
		const terms = (n: number) =>
			Number(n.toFixed(3)).toLocaleString("en-US", {
				maximumFractionDigits: 3,
			});
		const diff = (["manual", "auto", "fifth"] as const)
			.map(
				(id, i) =>
					`<div>${["Per stamp", "Per second", "Fifth stamp"][i]}<strong>${terms(m[id])} → ${terms(m.reclaimed[id])}</strong></div>`,
			)
			.join("");
		const skills = m.skills
			.filter((s) => s.id.startsWith("G"))
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p><div class="buttons"><button data-salvage="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="lab"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Entropy</span><button data-floor="chart">Org chart ↗</button></div>
 ${entropyArt()}<h3>Department of useful waste</h3>
 <p>Retire a system to trade its normal output for a flat bonus. Prerequisites and Repeat stay unlocked. Restore it for free at any time.</p>
 ${
		!e.active
			? '<div class="buttons"><button data-entropy="inspect">Inspect machinery · Free</button></div>'
			: `
 <h3>Retirement plan · ${e.draft.length}/${cap}</h3>
 <div class="machines">${rows}</div>
 <div class="lab-totals" role="status">${diff}</div>
 <div class="buttons"><button data-entropy="apply" ${different ? "" : "disabled"}>${different ? "Apply plan" : "Plan in force"}</button><button data-entropy="undo" ${different ? "" : "disabled"}>Undo edits</button><button data-entropy="restore" ${e.draft.length ? "" : "disabled"}>Keep all</button></div>
 <p>Figures show current and proposed rates. Reclaimed output bypasses multipliers.</p>`
 }
 <section class="appeal-skills"><h3>Entropy · ${e.active ? "Requisitions" : "Inspect to unlock"}</h3>${skills}</section></section>`;
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		const id = machines.find((x) => x === d.machine);
		if (id) actions.entropy({ type: "toggle", id });
		else if (
			d.entropy === "inspect" ||
			d.entropy === "undo" ||
			d.entropy === "apply" ||
			d.entropy === "restore"
		)
			actions.entropy({ type: d.entropy });
		else if (d.salvage) actions.buy(d.salvage);
		else return false;
		return true;
	}
	return { render, click };
}
