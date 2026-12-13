import { posterArt } from "./poster-art";
import { posters, posterIds, type Poster } from "./posters";
import type { Model } from "./contract";
import "./posters.css";

export function hangPoster(wall: HTMLElement, id: Poster): void {
	if (wall.dataset.hung === id) return;
	wall.dataset.hung = id;
	wall.title = `${posters[id].name} · Change poster`;
	wall.setAttribute("aria-label", wall.title);
	wall.innerHTML = id === "team" ? "" : posterArt(id);
	const phone = document.getElementById("phone-poster");
	if (phone)
		phone.innerHTML =
			(id === "team" ? '<span class="original-print"></span>' : posterArt(id)) +
			"Posters";
}
export function gallery(model: Model): string {
	const items = posterIds
		.map((id) => {
			const poster = posters[id],
				owned = model.posters.owned.includes(id),
				current = model.posters.hung === id;
			const label = current
				? "On the wall"
				: owned
					? "Hang poster"
					: `Buy · ${poster.price.toLocaleString("en-US")} souls`;
			return `<article class="${current ? "on-wall" : ""}">
 <div class="print">${id === "team" ? '<span class="original-print"></span>' : posterArt(id)}</div>
 <div><h3>${poster.name}</h3><p>${poster.effect}</p></div>
 <div class="buttons"><button data-poster="${id}" aria-label="${label} · ${poster.name}" ${current || (!owned && model.wallet < poster.price) ? "disabled" : ""}>${label}</button></div>
 </article>`;
		})
		.join("");
	return `<section class="gallery"><p>Buying a poster hangs it at Intake. Only the one on the wall gives a bonus. Keep them through restructuring and swap for free.</p><div class="prints">${items}</div></section>`;
}
