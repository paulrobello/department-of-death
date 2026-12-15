import type { Actions, Model } from "./contract";
import { accountingArt } from "./accounting-art";
import {
	allowance,
	budgetBonus,
	changed,
	desks,
	remaining,
	requests,
} from "./accounting";
import "./accounting.css";

const labels = { stamp: "Intake", auto: "Automation", appeal: "Appeals" };
const units = { stamp: "/stamp", auto: "/sec", appeal: "/ruling" };
export function accountingView(actions: Pick<Actions, "buy" | "budget">) {
	function render(m: Model): string {
		const a = m.accounting,
			left = remaining(a.draft),
			dirty = changed(a);
		const memo = requests[a.completed];
		const ready = left === 0 && dirty;
		const approved = ready && memo?.matches(a.draft);
		const owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const live = budgetBonus(a.filed, owned),
			draft = budgetBonus(a.draft, owned);
		const rows = desks
			.map((id) => {
				const name = labels[id];
				const count = a.draft[id];
				const marks = Array.from(
					{ length: allowance },
					(_, i) => `<i class="${i < count ? "allocated" : ""}"></i>`,
				).join("");
				return `<div class="allocation">
 <div><strong>${name}</strong><span>+${live[id]}${units[id]}${draft[id] === live[id] ? "" : ` → <b>+${draft[id]}${units[id]}</b>`}</span></div>
 <div class="budget-marks" aria-hidden="true">${marks}</div>
 <div class="balance"><button data-minus="${id}" aria-label="Remove from ${name}" ${count === 0 ? "disabled" : ""}>−</button><output aria-label="${name} stamps">${count}</output><button data-plus="${id}" aria-label="Add to ${name}" ${left === 0 ? "disabled" : ""}>+</button></div></div>`;
			})
			.join("");
		const training = m.skills
			.filter((s) => s.id.startsWith("K") || s.id === "Y3")
			.map(
				(s) => `<article><strong>${s.name}</strong><p>${s.effect}</p>
 ${s.id === "Y3" ? '<small>Requires Lead Counsel and Ink Allowance.</small><div class="buttons"><button data-floor="legal">Legal ↗</button></div>' : ""}${s.id === "K3" ? "<small>Requires Ink Allowance, Night Accounts and Preparation Ledger in Divine Audit.</small>" : ""}
 <div class="buttons"><button data-budget-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price.toLocaleString("en-US")} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="accounts">
 <div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Budget office</span><button data-floor="chart">Org chart ↗</button></div>
 <div class="accounts-intro">${accountingArt(!!a.filed)}
 <p class="budget-help">Divide six reusable stamps among the desks. File for free to change the bonuses. Requests are optional.</p></div>
 <section class="budget-request">${
		memo
			? `<small>Request ${a.completed + 1}/${requests.length} · +${memo.award} souls</small>
 <h3>${memo.name}</h3><p>${memo.brief}</p>`
			: "<h3>Books balanced</h3><p>All requests paid. Adjust your budget whenever you like.</p>"
 }</section>
 <section class="budget-sheet"><div class="ledger-head"><strong>Live → Draft</strong><span aria-live="polite">${left ? `${left} left to assign` : dirty ? (approved ? "Request matched" : "Ready to file") : "Budget in force"}</span></div>
 ${rows}</section>
 <div class="buttons"><button data-budget="file" ${ready ? "" : "disabled"}>${approved ? `File · +${memo.award} souls` : "File budget"}</button>
 <button data-budget="restore" ${a.filed && dirty ? "" : "disabled"}>Undo edits</button><button data-budget="clear" ${left === allowance ? "disabled" : ""}>Clear</button></div>
 ${a.receipt ? `<p class="budget-receipt" role="status">${a.receipt}</p>` : ""}
 ${
		a.completed
			? `<details class="paid-requests"><summary>Paid requests · ${a.completed}/${requests.length}</summary>${requests
					.slice(0, a.completed)
					.map((r) => `<p>${r.name}<strong>+${r.award} souls</strong></p>`)
					.join("")}</details>`
			: ""
 }
 <section class="appeal-skills"><h3>Accounting · ${a.filed ? "Requisitions" : "File any budget to unlock"}</h3>${training}</section>
 ${m.skills.some((s) => s.id === "K3") ? '<div class="buttons"><button data-floor="divine-audit">Visit Divine Audit ↗</button></div>' : ""}
 </section>`;
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		const desk = desks.find((id) => id === (d.plus ?? d.minus));
		if (desk) actions.budget({ type: "move", desk, delta: d.plus ? 1 : -1 });
		else if (
			d.budget === "file" ||
			d.budget === "restore" ||
			d.budget === "clear"
		)
			actions.budget({ type: d.budget });
		else if (d.budgetBuy) actions.buy(d.budgetBuy);
		else return false;
		return true;
	}
	return { render, click };
}
