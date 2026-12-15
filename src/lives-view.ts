import type { Actions, Model } from "./contract";
import {
	forms,
	occupations,
	regrets,
	recipe,
	known,
	type LifeForm,
} from "./lives";
import { lifeArt } from "./life-art";
import "./lives.css";

export function livesView(actions: Pick<Actions, "buy" | "life">) {
	function render(m: Model): string {
		const l = m.lives,
			owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const preview = recipe(l, owned);
		const choices = (
			key: string,
			items: { id: string; name: string }[],
			value: string,
		) =>
			`<div class="life-options ${key}">${items.map((item) => `<button data-life-${key}="${item.id}" aria-pressed="${item.id === value}">${key === "form" ? lifeArt(item.id as LifeForm) : ""}${item.name}</button>`).join("")}</div>`;
		const entries = l.discoveries
			.map(
				(life, i) =>
					`<button class="life-entry" data-recall="${i}">${lifeArt(life.form)}<strong>${life.name}</strong><small>${life.occupation} · ${life.cause}</small></button>`,
			)
			.join("");
		const training = m.skills
			.filter((s) => s.id.startsWith("N") || s.id === "P4")
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p>${s.id === "P4" ? "<small>Requires On the Job and Previous Life.</small>" : ""}${s.id === "N3" ? "<small>Requires Previous Life + Duplicate Index</small>" : ""}<div class="buttons"><button data-life-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="lives"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>New lives</span><button data-floor="chart">Org chart ↗</button></div>
 <div class="life-file"><div class="life-photo">${lifeArt(preview.form)}</div><div><small>${known(l) ? "Known recipe" : "New combination"} · +${preview.bonus} souls at Intake</small><h3>${preview.name}</h3><p>${preview.last}</p></div></div>
 <h4>Former occupation</h4>${choices("occupation", occupations, l.occupation)}
 <h4>Unfinished business</h4>${choices("regret", regrets, l.regret)}
 <h4>Next life</h4>${choices("form", forms, l.form)}
 <div class="buttons life-filing">
 <button data-life-action="release" ${l.pending ? "disabled" : ""}>Release soul · Free</button>
 ${owned.includes("N1") ? `<button data-life-action="inherit" aria-pressed="${l.inherit}">Inherit ${l.last?.trait}</button>` : ""}
 ${owned.includes("N2") ? `<button data-life-action="toggle-auto" aria-pressed="${l.auto}" ${known(l) ? "" : "disabled"}>Auto · ${l.auto ? "On" : "Off"}</button>` : ""}
 </div>
 <p class="life-note" role="status">${m.returning ? `${m.returning.name} is on the desk. Stamp for +${m.returning.bonus} extra souls. ` : ""}${l.pending ? `${l.pending.name} is queued. Clear the current certificate at Intake.` : m.returning ? "" : "A released soul returns behind the current file. Match a regret to a form for +5."}</p>
 <section class="appeal-skills"><h3>Requisitions · ${l.active ? "This shift" : "Release a soul to unlock"}</h3>${training}</section>
 <h3>Encyclopedia · ${l.discoveries.length} / ${occupations.length * regrets.length * forms.length}</h3>
 ${entries ? `<p>Pick a discovery to load its recipe.</p><div class="life-library">${entries}</div>` : "<p>Your first release starts the collection.</p>"}
 </section>`;
	}
	function click(button: HTMLButtonElement, m: Model): boolean {
		const d = button.dataset;
		if (d.lifeOccupation)
			actions.life({ type: "select-occupation", value: d.lifeOccupation });
		else if (d.lifeRegret)
			actions.life({ type: "select-regret", value: d.lifeRegret });
		else if (d.lifeForm)
			actions.life({ type: "select-form", value: d.lifeForm as LifeForm });
		else if (d.recall !== undefined)
			actions.life({ type: "recall", index: Number(d.recall) });
		else if (d.lifeAction === "release") actions.life({ type: "release" });
		else if (d.lifeAction === "inherit")
			actions.life({ type: "inherit", enabled: !m.lives.inherit });
		else if (d.lifeAction === "toggle-auto")
			actions.life({ type: "toggle-auto" });
		else if (d.lifeBuy) actions.buy(d.lifeBuy);
		else return false;
		return true;
	}
	return { render, click };
}
