import type { Actions, Model } from "./contract";
import { parallelArt } from "./experiment-art";
import { candidates, posts, postIds, type Clerk } from "./personnel";
import { validPosts } from "./parallel";
import { busy } from "./field";
import "./parallel.css";
const fmt = (n: number) =>
	n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const name = (id?: Clerk) => (id ? candidates[id].name : "Vacant");
export function parallelView(actions: Pick<Actions, "buy" | "parallel">) {
	let confirm = false;
	function begin() {
		confirm = false;
	}
	function render(m: Model): string {
		const p = m.parallel,
			owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const draft = p.draft ?? m.staff.posts;
		const valid = validPosts(draft, m.staff, m.field);
		const changed = postIds.some((id) => draft[id] !== m.staff.posts[id]);
		const rows = postIds
			.map((post) => {
				const options = m.staff.hired
					.map(
						(id) =>
							`<button data-parallel-assign="${id}" data-post-id="${post}" aria-pressed="${draft[post] === id}" ${busy(m.field, id) ? "disabled" : ""}>${name(id)}${busy(m.field, id) ? " · Away" : ""}</button>`,
					)
					.join("");
				return `<div class="mirror-post"><strong>${posts[post]}</strong> · ${name(m.staff.posts[post])} → ${name(draft[post])}<div class="buttons">${options}<button data-clear-post="${post}" ${draft[post] ? "" : "disabled"}>Clear</button></div></div>`;
			})
			.join("");
		const training = m.skills
			.filter((s) => s.id.startsWith("O"))
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p><div class="buttons"><button data-parallel-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price} souls`}</button></div></article>`,
			)
			.join("");
		const before = [m.manual, m.auto, m.appeals.active.outcomes[0].award];
		const after = [m.alternate.manual, m.alternate.auto, m.alternate.appeal];
		return `<section class="lab"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Staff plans</span><button data-floor="chart">Org chart ↗</button></div>
 ${parallelArt()}<h3>Two offices, one payroll</h3>
 <p>Compare the live roster with a draft. Swapping puts the previous roster in the draft. Field teams must return first.</p>
 ${
		!p.draft
			? '<div class="buttons"><button data-parallel="open">Copy live roster · Free</button></div>'
			: `
 ${rows}
 ${
		valid
			? `<div class="lab-totals" role="status">${before.map((n, i) => `<div>${["Stamp", "Auto/sec", "First ruling"][i]}<strong>${fmt(n)} → ${fmt(after[i])}</strong></div>`).join("")}</div>
 <p>Mailroom coverage · ${fmt(m.mailRate)} → ${fmt(m.alternate.mailRate)}/sec, included above.</p>
 ${owned.includes("O3") ? `<p class="callback">5-minute automation · ${fmt(m.auto * 300)} → ${fmt(m.alternate.auto * 300)} souls</p>` : ""}`
			: '<p class="callback">A clerk in this draft is away. Clear their post or claim the report.</p>'
 }
 ${confirm && valid && changed ? '<p class="callback">Replace all live posts with the draft now?</p><div class="buttons"><button data-parallel="apply">Confirm swap</button><button data-parallel="cancel">Cancel</button></div>' : `<div class="buttons"><button data-parallel="review" ${valid && changed ? "" : "disabled"}>Review swap</button><button data-parallel="restore">Copy live</button></div>`}
 ${owned.includes("O1") ? `<div class="buttons"><button data-parallel="save" ${valid ? "" : "disabled"}>Save snapshot</button><button data-parallel="load" ${p.saved && validPosts(p.saved, m.staff, m.field) ? "" : "disabled"}>Load snapshot</button></div>${p.saved ? `<p>Saved · ${postIds.map((id) => name(p.saved?.[id])).join(" / ")}</p>` : ""}` : ""}
 ${owned.includes("O2") ? `<p>Maximize clerk bonuses</p><div class="buttons">${postIds.map((id) => `<button data-optimize="${id}">${posts[id]}</button>`).join("")}</div>` : ""}`
 }
 <section class="appeal-skills"><h3>Parallel Offices · ${p.active ? "Requisitions" : "Copy a roster to unlock"}</h3>${training}</section>
 <div class="buttons"><button data-floor="personnel">Personnel ↗</button></div></section>`;
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset,
			previous = confirm;
		confirm = d.parallel === "review";
		const post = postIds.find(
			(id) => id === (d.postId ?? d.clearPost ?? d.optimize),
		);
		if (d.parallelAssign && Object.hasOwn(candidates, d.parallelAssign) && post)
			actions.parallel({
				type: "assign",
				clerk: d.parallelAssign as Clerk,
				post,
			});
		else if (d.clearPost && post) actions.parallel({ type: "clear", post });
		else if (d.optimize && post)
			actions.parallel({ type: "optimize", target: post });
		else if (d.parallel === "apply" && previous)
			actions.parallel({ type: "apply", confirmed: true });
		else if (
			d.parallel === "open" ||
			d.parallel === "save" ||
			d.parallel === "load" ||
			d.parallel === "restore"
		)
			actions.parallel({ type: d.parallel });
		else if (d.parallelBuy) actions.buy(d.parallelBuy);
		else if (!confirm && d.parallel !== "cancel") return false;
		return true;
	}
	return { render, click, begin };
}
