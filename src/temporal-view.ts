import type { Actions, Model } from "./contract";
import { timeArt } from "./experiment-art";
import { recent, timeBonus } from "./temporal";
import "./temporal.css";
export function temporalView(actions: Pick<Actions, "buy" | "temporal">) {
	function render(m: Model): string {
		const t = m.temporal,
			owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const training = m.skills
			.filter((s) => s.id.startsWith("Z"))
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p><div class="buttons"><button data-temporal-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="lab"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Time ledger</span><button data-floor="chart">Org chart ↗</button></div>
 ${timeArt()}<h3>Yesterday’s receipts</h3><p>Record automatic income while the game has focus. Once per shift, add a slice of it to your next direct stamp. Repeat and held ticks cannot collect it.</p>
 ${
		t.active
			? `<div class="time-tape">${Array.from({ length: 6 }, (_, i) => `<div class="${i >= 6 - t.selected / 10 ? "in-range" : ""}"><span>${60 - i * 10}–${50 - i * 10}s</span><strong data-bucket="${i}"></strong></div>`).join("")}</div>
 ${
		t.used
			? '<p class="callback">Collected this shift. Restructure to start another ledger.</p>'
			: `<p id="time-total" class="callback"></p>
 <div class="buttons time-buttons">${([10, 30, 60] as const).map((n) => `<button data-window-seconds="${n}" aria-pressed="${n === t.selected}" ${t.armed || (n === 30 && !owned.includes("Z1")) || (n === 60 && !owned.includes("Z2")) ? "disabled" : ""}>${n}s</button>`).join("")}</div>
 <div class="buttons"><button data-temporal="${t.armed ? "disarm" : "arm"}">${t.armed ? "Disarm bonus" : "Arm next stamp"}</button>${t.armed ? '<button data-floor="intake">Go to Intake</button>' : ""}</div>`
 }`
			: '<div class="buttons"><button data-temporal="inspect">Start ledger · Free</button></div>'
 }
 <section class="appeal-skills"><h3>Temporal · ${t.active ? "Requisitions" : "Start ledger to unlock"}</h3>${training}</section></section>`;
	}
	function tick(m: Model): void {
		const t = m.temporal;
		if (!t.active) return;
		const tape = recent(t, 60);
		document.querySelectorAll<HTMLElement>("[data-bucket]").forEach((el, i) => {
			const value = Math.floor(
				tape.slice(i * 10, i * 10 + 10).reduce((sum, n) => sum + n, 0),
			).toLocaleString("en-US");
			if (el.textContent !== value) el.textContent = value;
		});
		const n = timeBonus(t);
		const label = document.getElementById("time-total");
		const text = n
			? `${t.locked !== null ? "Locked" : t.armed ? "Armed" : "Preview"} · +${n.toLocaleString("en-US")} souls · ${t.selected} completed seconds`
			: "Waiting for a whole soul of automatic income.";
		if (label && label.textContent !== text) label.textContent = text;
		const arm = document.querySelector<HTMLButtonElement>(
			"[data-temporal=arm]",
		);
		if (arm) arm.disabled = n === 0;
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		const seconds = Number(d.windowSeconds);
		if (seconds === 10 || seconds === 30 || seconds === 60)
			actions.temporal({ type: "select", seconds });
		else if (
			d.temporal === "inspect" ||
			d.temporal === "arm" ||
			d.temporal === "disarm"
		)
			actions.temporal({ type: d.temporal });
		else if (d.temporalBuy) actions.buy(d.temporalBuy);
		else return false;
		return true;
	}
	return { render, click, tick };
}
