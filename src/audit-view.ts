import type { Actions, Model } from "./contract";
import { auditor } from "./management-art";
import { findings } from "./audit";
import "./audit.css";

export function auditView(actions: Pick<Actions, "buy" | "audit">) {
	function render(m: Model): string {
		const a = m.audit;
		const owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const cards = m.skills
			.filter((s) => s.id.startsWith("D") || s.id === "K3")
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p>${s.id === "K3" ? '<small>Requires Preparation Ledger and both Accounting upgrades.</small><div class="buttons"><button data-floor="accounting">Accounting ↗</button></div>' : ""}<div class="buttons"><button data-audit-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price.toLocaleString("en-US")} souls`}</button></div></article>`,
			)
			.join("");
		let content = `<h3>Please account for eternity</h3><p>“We found a discrepancy,” says Auditor Seraphina. “We haven’t opened the file yet.”</p>
 <p>Freeze a copy of your records for three findings. Your department keeps earning. Retry any defense for free.</p>
 <div class="buttons"><button data-audit="start">Take sample · Free</button></div>`;
		if (a.frozen) {
			const files = findings(a.frozen);
			const f = files[a.index];
			content = `<h3>${a.index + 1}/${files.length} · ${f.title}</h3><p class="audit-sample">${f.record.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</p><p>${f.rule}</p>
 ${a.feedback ? `<p class="callback" role="status">${a.feedback}</p>` : ""}`;
			if (a.status === "open") {
				content += `${owned.includes("D1") ? `<p class="audit-hint">Ledger · <u>${f.hint}</u></p>` : ""}
 <div class="defenses">${f.options.map((text, i) => `<button data-audit-answer="${i}">${text}</button>`).join("")}</div>`;
			} else if (a.status === "retry") {
				content += `<div class="buttons"><button data-audit="retry">Retry defense</button>${owned.includes("D2") ? '<button data-audit="exempt">Invoke missing signature</button>' : ""}</div>`;
			} else if (a.index + 1 < files.length) {
				content +=
					'<div class="buttons"><button data-audit="next">Next finding</button></div>';
			} else {
				content += `<h3>Audit closed</h3><p>“Everything’s in order. We’ll look into that.”</p>
 <details><summary>Review all findings</summary>${files.map((file) => `<p><strong>${file.title}</strong> · ${file.reason}</p>`).join("")}</details>`;
			}
		}
		return `<section class="audit"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>${a.commendations}/3 cleared</span><button data-floor="chart">Org chart ↗</button></div>
 ${auditor()}${content}
 ${a.commendations ? `<p>Commendation earned · Medallion in your office and Clerical Immunity on Floor 7.</p><div class="buttons"><button data-floor="private-office">My office</button>${m.skills.some((s) => s.id === "E1") ? '<button data-floor="executive-suite">Executive Suite</button>' : ""}</div>` : ""}
 <section class="appeal-skills"><h3>Audit · ${a.active ? "Requisitions" : "Answer a finding to unlock"}</h3>${cards}</section></section>`;
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		if (d.auditAnswer !== undefined)
			actions.audit({ type: "answer", choice: Number(d.auditAnswer) });
		else if (
			d.audit === "start" ||
			d.audit === "retry" ||
			d.audit === "exempt" ||
			d.audit === "next"
		)
			actions.audit({ type: d.audit });
		else if (d.auditBuy) actions.buy(d.auditBuy);
		else return false;
		return true;
	}
	return { render, click };
}
