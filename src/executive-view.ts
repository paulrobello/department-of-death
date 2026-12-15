import type { Actions, Model } from "./contract";
import { boardroom } from "./management-art";
import {
	endingIds,
	policyIds,
	policies,
	policyBlock,
	policyEffects,
	slots,
	resolutions,
	type Ending,
	type Policy,
} from "./executive";
import { accessB4 } from "./unlisted";
import "./executive.css";

function terms(ids: Policy[], owned: string[]): string {
	const effect = policyEffects(ids, owned);
	const pct = (n: number) => `${n > 0 ? "+" : ""}${n}%`;
	return (
		[
			effect.manual && `Stamps ${pct(effect.manual)}`,
			effect.auto && `Automation ${pct(effect.auto)}`,
			effect.appeal && `Appeals ${pct(effect.appeal)}`,
		]
			.filter(Boolean)
			.join(" · ") || "Standard rates"
	);
}
const minutes =
	"Nell unfolds the signature strip she kept inside her timecard. It reads “Acting Supervisor, by order of the Acting Supervisor.” Whoever holds your stamp renews Directive 04. Today that’s you.";
export function executiveView(actions: Pick<Actions, "buy" | "govern">) {
	let tab: "policies" | "hearing" | "credits" = "policies";
	let pending: Ending | null = null;
	function begin(): void {
		tab = "policies";
		pending = null;
	}
	function render(m: Model): string {
		const e = m.executive,
			current = e.ending ? resolutions[e.ending] : null;
		const owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const banner = `<div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Office of the chair</span><button data-floor="chart">Org chart ↗</button></div>${boardroom(e.ending)}`;
		if (tab === "credits" && current)
			return `<section class="suite">${banner}<article class="credits" role="status">
 <small>Resolution filed · ${e.souvenirs.length}/3</small>
 <h3>${current.label}</h3><p>${current.story}</p><p>${current.line}</p>
 <strong>${current.gift} · Private office</strong>
 <div class="buttons"><button data-floor="intake">Continue playing</button><button data-session="hearing">Reopen hearing</button></div>
 <h4>Department of Death</h4><p>A game by Paul Robello</p><p>Chair · You<br>Night clerk · Nell Price<br>Probationary intern · Gary<br>Duplicate witness · Elias Vane &amp; Elias Vane</p>
 <div class="buttons"><button data-floor="private-office">Display souvenir</button><button data-session="policies">Policy desk</button></div>
 </article></section>`;
		if (tab === "hearing" && m.mystery.directive) {
			const options = endingIds
				.map(
					(id) =>
						`<button data-ending="${id}" aria-pressed="${pending === id}">${resolutions[id].name}${e.souvenirs.includes(id) ? " ✓" : ""}</button>`,
				)
				.join("");
			return `<section class="suite">${banner}<h3>Final hearing · Directive 04</h3>
 <p>${minutes}</p>
 <p class="docket-note">Choose a resolution to review it. You can reopen this hearing and keep every souvenir.</p>
 <div class="motions">${options}</div>
 ${
		pending
			? `<article class="resolution" role="status"><strong>${resolutions[pending].label}</strong><p>${resolutions[pending].story}</p>
 <div class="buttons"><button data-ratify="${pending}">Sign resolution · ${resolutions[pending].gift}</button></div></article>`
			: ""
 }
 <div class="buttons"><button data-session="policies">Back to policies</button></div></section>`;
		}
		const choices = policyIds
			.map((id) => {
				const signed = e.signed.includes(id);
				const block = signed
					? ""
					: policyBlock(e.signed, id, owned, m.audit.commendations);
				const after = signed
					? e.signed.filter((x) => x !== id)
					: [...e.signed, id];
				return `<article class="order-paper ${signed ? "in-force" : ""}"><h4>${policies[id].name}</h4>
 <p>${terms([id], owned)}</p>
 ${block || e.signed.length ? `<small>${block || `After ${signed ? "repeal" : "signing"} · ${terms(after, owned)}`}</small>` : ""}
 <div class="buttons"><button data-policy="${id}" ${block ? "disabled" : ""}>${signed ? "Revoke" : id === "amnesty" && !m.audit.commendations ? "Locked" : "Sign · Free"}</button>${id === "amnesty" && !m.audit.commendations ? '<button data-floor="divine-audit">Visit Audit</button>' : ""}</div></article>`;
			})
			.join("");
		const courses = m.skills
			.filter((s) => s.id.startsWith("E"))
			.map(
				(s) => `<article><strong>${s.name}</strong><p>${s.effect}</p>
 <div class="buttons"><button data-suite-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price.toLocaleString("en-US")} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="suite">${banner}
 <div class="hearing-call">${m.mystery.directive ? `<p>${current ? current.line : "Nell has the missing signature. The chair can call a hearing."}</p><button data-session="hearing">${current ? "Reopen" : "Call"} hearing · ${e.souvenirs.length}/3</button>` : `<p>The chair needs the original directive before a final hearing.</p><button data-floor="${accessB4(m) ? "unlisted" : "leads"}">${accessB4(m) ? "Search B4" : "Trace missing stop"}</button>`}</div>
 <h3>Policies · ${e.signed.length}/${slots(owned)} signed</h3>
 <p class="docket-note" role="status">${e.signed.length ? "In force · " : ""}${terms(e.signed, owned)}</p>
 <p>Changes affect Intake base rates and Appeals awards. Revoke for free. The first signed policy stays in force after restructuring.</p>
 <div class="policy-papers">${choices}</div>
 <section class="appeal-skills"><h3>Cabinet · ${e.active ? "Requisitions" : "Sign a policy to unlock"}</h3>${courses}</section></section>`;
	}
	function click(button: HTMLButtonElement, m: Model): boolean {
		const d = button.dataset;
		const policy = policyIds.find((id) => id === d.policy);
		const ending = endingIds.find((id) => id === d.ending);
		if (policy)
			actions.govern({
				type: m.executive.signed.includes(policy) ? "revoke" : "sign",
				policy,
			});
		else if (d.suiteBuy) actions.buy(d.suiteBuy);
		else if (d.session === "policies" || d.session === "hearing") {
			tab = d.session;
			pending = null;
		} else if (ending && tab === "hearing") pending = ending;
		else if (tab === "hearing" && pending && pending === d.ratify) {
			actions.govern({ type: "resolve", ending: pending });
			tab = "credits";
			pending = null;
		} else return false;
		return true;
	}
	return { begin, render, click };
}
