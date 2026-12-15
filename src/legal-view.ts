import type { Actions, Model } from "./contract";
import {
	activeLegal,
	available,
	best,
	briefs,
	perfectAward,
	quote,
} from "./legal";
import { legalArt } from "./legal-art";
import "./legal.css";

function text(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll('"', "&quot;");
}
export function legalView(actions: Pick<Actions, "buy" | "litigate">) {
	function render(m: Model): string {
		const l = m.legal,
			p = l.selected,
			ink = m.accounting.filed?.stamp ?? 0;
		const owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const advice = owned.includes("Y2");
		const latest = l.sealed.at(-1);
		const done = l.sealed.length === l.classes.length;
		const total = l.sealed.reduce((sum, j) => sum + j.paid, 0);
		const remaining = best(l, l.sealed);
		const rows = l.classes
			.map((c, row) => {
				const settled = l.sealed.find((j) => j.row === row);
				const cells = briefs
					.map((name, brief) => {
						const pair = { row, brief };
						if (!available(l, pair))
							return settled?.brief === brief
								? `<td class="paid-cell">✓ ${settled.paid}</td>`
								: '<td class="spent">—</td>';
						const q = quote(l, pair, owned, ink);
						const recommended =
							advice && best(l, [...l.sealed, pair]) === remaining;
						return `<td><button data-class="${row}" data-brief="${brief}" aria-pressed="${p?.row === row && p.brief === brief}" aria-label="${text(c.cause)} · ${name} · ${q.paid} souls${recommended ? " · Recommended" : ""}">${recommended ? "★ " : ""}${q.paid}</button></td>`;
					})
					.join("");
				return `<tr><th scope="row">${text(c.cause)}<small>${c.people.length} claims · ${c.witnesses} ${c.witnesses === 1 ? "witness" : "witnesses"}</small></th>${cells}</tr>`;
			})
			.join("");
		let decision = "<p>Choose a payout above to review the class.</p>";
		if (p) {
			const c = l.classes[p.row],
				q = quote(l, p, owned, ink);
			decision = `<strong>${text(c.cause)} · ${briefs[p.brief]}</strong><p>“${text(c.note)}”</p><small>${text(c.people.join(" · "))}</small>
 <div class="buttons"><button data-seal="${l.number}" data-row="${p.row}" data-argument="${p.brief}">Seal ${c.people.length} claims · +${q.paid} souls</button></div>
 ${q.bonus ? `<small>Includes the +${q.bonus} perfect docket bonus.</small>` : ""}`;
		} else if (latest) {
			decision = `<strong>Filed · ${text(l.classes[latest.row].cause)} · +${latest.paid} souls</strong>
 ${done ? `<p>${latest.bonus ? `Perfect docket · +${latest.bonus} included.` : `Docket closed. Another pairing could have earned ${best(l, []) - remaining + perfectAward} more souls.`} Total · ${total} souls.</p><div class="buttons"><button data-next-docket>Next docket</button></div>` : "<p>Choose another class and an unused argument.</p>"}`;
		}
		const training = m.skills
			.filter((s) => s.id.startsWith("Y"))
			.map(
				(s) => `<article><strong>${s.name}</strong><p>${s.effect}</p>
 ${s.id === "Y3" ? `<small>Requires Lead Counsel and Accounting’s Ink Allowance. Current budget · +${ink * 10} per class.</small>` : ""}
 <div class="buttons"><button data-legal-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price.toLocaleString("en-US")} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="court">
 <div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Docket № ${l.number}</span><button data-floor="chart">Org chart ↗</button></div>
 <div class="court-brief">${legalArt(!!latest && !p)}<div><h3>Class actions</h3>
 <p>One seal settles everyone with the same cause of death. Use each column once. Earn <b>+${perfectAward}</b> for the best total.</p></div></div>
 <div class="court-record"><strong>${l.sealed.length}/3 sealed</strong><span>${total} souls · ${l.perfect} perfect</span></div>
 <table class="docket"><thead><tr><th scope="col">Cause of death</th><th scope="col">Flat fee</th><th scope="col">Per head</th><th scope="col">Witnesses</th></tr></thead><tbody>${rows}</tbody></table>
 ${advice && !done ? "<small>★ Best remaining choices</small>" : ""}
 <section class="judgment" aria-live="polite">${decision}</section>
 <details><summary>How settlements work${l.lastTotal ? ` · Last docket paid ${l.lastTotal}` : ""}</summary>
 <p>Each claim pays ${owned.includes("Y1") ? 30 : 20} souls. Add 95 for the flat fee, 35 per claimant for Per Head, or 55 per witness for Witnesses. ${owned.includes("Y3") ? `Court Costs adds ${ink * 10} per seal.` : ""} The grid includes all current bonuses.</p>
 <p>Each row and column closes after one seal. Only the three argument fees decide the perfect docket bonus. It pays with the final seal. Settlements are final.</p></details>
 <section class="appeal-skills"><h3>Legal · ${activeLegal(l) ? "Requisitions" : "Seal a class to unlock"}</h3>${training}</section>
 <div class="buttons"><button data-floor="accounting">Accounting ↗</button></div>
 </section>`;
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		if (d.class !== undefined)
			actions.litigate({
				type: "select",
				row: Number(d.class),
				brief: Number(d.brief),
			});
		else if (d.seal !== undefined)
			actions.litigate({
				type: "seal",
				docket: Number(d.seal),
				row: Number(d.row),
				brief: Number(d.argument),
			});
		else if (d.nextDocket !== undefined) actions.litigate({ type: "next" });
		else if (d.legalBuy) actions.buy(d.legalBuy);
		else return false;
		return true;
	}
	return { render, click };
}
