import type { Actions, Model } from "./contract";
import { amenities, capacity, residents, score, values } from "./heaven";
import { heavenArt } from "./wings-art";
import "./heaven.css";

export function heavenView(actions: Pick<Actions, "buy" | "heaven">) {
	function render(m: Model): string {
		const h = m.heaven,
			owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const points = values(h.group, owned);
		const room = amenities.map(
			(_, i) =>
				capacity(h.group, i) - h.seats.filter((seat) => seat === i).length,
		);
		const count = h.seats.filter((x) => x !== null).length;
		const seats = residents(h.group)
			.map(
				(r, i) =>
					`<tr><th scope="row">${r.name}<small>${amenities[r.first]} first</small></th>${amenities
						.map((name, j) => {
							const selected = h.seats[i] === j;
							return `<td><button data-heaven-assign="${i}" data-heaven-amenity="${j}" aria-label="${r.name} · ${name}" aria-pressed="${selected}" ${h.paid || (!selected && !room[j]) ? "disabled" : ""}>${h.paid ? (selected ? "✓" : "—") : `${selected ? "✓ " : j === r.first ? "★ " : ""}${points[i][j]}`}</button></td>`;
						})
						.join("")}</tr>`,
			)
			.join("");
		const training = m.skills
			.filter((s) => s.id.startsWith("W"))
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p><div class="buttons"><button data-heaven-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="heaven-room"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Group ${h.group}</span><button data-floor="chart">Org chart ↗</button></div>
 <div class="welcome-party">${heavenArt(!!h.paid)}<div><h3>Cloud reservations</h3><p>Choose one place per guest. ★ marks a first choice. Tap a checked seat to free it.</p></div></div>
 <div class="heaven-score" role="status"><span>${count}/4 seated</span><strong>${h.paid ? "Paid" : "Preview"} · ${h.paid || score(h.seats, points)} souls</strong></div>
 <table class="cloud-plan"><thead><tr><th>Guest</th>${amenities.map((name, i) => `<th>${name}<small>${room[i]} left</small></th>`).join("")}</tr></thead><tbody>${seats}</tbody></table>
 ${h.paid ? `<p class="callback">${h.paid === h.best ? "Best possible welcome. Even the clouds applauded." : `Best possible · ${h.best} souls. The concierge has filed the seating chart.`}</p><div class="buttons"><button data-heaven-next="${h.group}">Next group</button></div>` : `<div class="buttons"><button data-heaven-welcome="${h.group}" ${count === 4 ? "" : "disabled"}>Welcome · +${score(h.seats, points)} souls</button>${owned.includes("W2") ? '<button data-plan="suggest">Suggest seats</button>' : ""}<button data-plan="clear" ${count ? "" : "disabled"}>Clear</button></div>`}
 <section class="appeal-skills"><h3>Heaven · ${h.active ? "Requisitions" : "Welcome a group to unlock"}</h3>${training}</section></section>`;
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		if (d.heavenAssign !== undefined)
			actions.heaven({
				type: "assign",
				resident: Number(d.heavenAssign),
				amenity: Number(d.heavenAmenity),
			});
		else if (d.heavenWelcome)
			actions.heaven({ type: "welcome", group: Number(d.heavenWelcome) });
		else if (d.heavenNext)
			actions.heaven({ type: "next", group: Number(d.heavenNext) });
		else if (d.plan === "clear" || d.plan === "suggest")
			actions.heaven({ type: d.plan });
		else if (d.heavenBuy) actions.buy(d.heavenBuy);
		else return false;
		return true;
	}
	return { render, click };
}
