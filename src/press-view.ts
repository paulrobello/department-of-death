import type { Actions, Model } from "./contract";
import { pressArt } from "./wings-art";
import { currentStory, forecast } from "./press";
import "./press.css";

export function pressView(actions: Pick<Actions, "buy" | "publish">) {
	function render(m: Model): string {
		const p = m.press,
			story = currentStory(p),
			owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const next = forecast(p, owned);
		const ready = next.pieces.length === 2;
		const pieces = story.pieces
			.map(
				(piece, i) =>
					`<button data-press-piece="${piece.id}" aria-pressed="${p.selected.includes(piece.id)}"><strong>${piece.label}</strong><small>${piece.text}</small><em>${["Facts", "Spin", "Quote"][i]} · +${piece.value} souls</em></button>`,
			)
			.join("");
		const training = m.skills
			.filter((s) => s.id.startsWith("V"))
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p><div class="buttons"><button data-press-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="press-room"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Edition ${p.edition}</span><button data-floor="chart">Org chart ↗</button></div>
 <div class="press-brief">${pressArt(!!p.last)}<div><h3>${story.title}</h3><p>${story.brief}</p></div></div>
 <div class="press-record"><strong>Reputation ${p.reputation}</strong><span>Readership · +${5 * (5 + p.reputation)}</span></div>
 ${
		p.last
			? `<section class="press-draft"><h3>Published · +${p.last.award} souls</h3><p>${next.pieces.map((c) => c.text).join(" ")}</p><p class="callback">${p.last.reaction}</p><div class="buttons"><button data-next-edition="${p.edition}">Next edition</button></div></section>`
			: `
 ${p.callback ? `<p class="callback">Letters to the editor · ${p.callback}</p>` : ""}
 <p class="press-tip">Choose two lines. Spin pays more today. A higher reputation raises future readership, up to 50 souls.</p>
 <div class="press-pieces">${pieces}</div>
 <section class="press-draft" role="status"><strong>${ready ? `Reputation ${p.reputation} → ${next.reputation}` : `${p.selected.length}/2 lines selected`}</strong>
 <div class="buttons"><button data-publish="${p.edition}" ${ready ? "" : "disabled"}>${ready ? `Publish · +${next.award} souls` : "Publish statement"}</button></div></section>`
 }
 <section class="appeal-skills"><h3>Public Relations · ${p.active ? "Requisitions" : "Publish to unlock"}</h3>${training}</section></section>`;
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		if (d.pressPiece) actions.publish({ type: "piece", id: d.pressPiece });
		else if (d.publish)
			actions.publish({ type: "publish", edition: Number(d.publish) });
		else if (d.nextEdition)
			actions.publish({ type: "next", edition: Number(d.nextEdition) });
		else if (d.pressBuy) actions.buy(d.pressBuy);
		else return false;
		return true;
	}
	return { render, click };
}
