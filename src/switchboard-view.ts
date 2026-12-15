import type { Actions, Model } from "./contract";
import {
	simulate,
	capacity,
	checkRule,
	sourceIds,
	sources,
	price,
	holdBonus,
	maxHold,
} from "./switchboard";
import { switchboardArt } from "./switchboard-art";
import "./switchboard.css";

export function holdStatus(m: Model): string {
	const b = m.it;
	if (b.holdMs >= maxHold) return "Full · +150 on your next direct stamp";
	const bank = holdBonus(b);
	return `+${bank} banked · ${m.hell.groups.some((t) => t.seated) ? `${Math.ceil((60000 - (b.holdMs % 60000)) / 1000)}s to +50 more` : "Seat a ticket in Hell to resume"}`;
}
export function switchboardView(actions: Pick<Actions, "buy" | "configure">) {
	function render(m: Model): string {
		const b = m.it,
			owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const rule = b.draft,
			block = checkRule(b, owned);
		const inputs = sourceIds
			.map(
				(id) =>
					`<button data-event="${id}" aria-pressed="${rule.source === id}" ${id === "hell" && !m.departments.length ? "disabled" : ""}>${sources[id].label}${id === "hell" && !m.departments.length ? " · Open B3" : ""}</button>`,
			)
			.join("");
		const outputs = (["express", "delay"] as const)
			.map(
				(route) =>
					`<button data-route-it="${route}" aria-pressed="${rule.route === route}">${route === "express" ? "Express" : "Hold 15s"} · +${price({ source: rule.source, route }, owned)} souls</button>`,
			)
			.join("");
		const lines = b.rules
			.map(
				(r) =>
					`<article><span>${sources[r.source].label}<small>${r.route === "express" ? "Instant" : "After 15s"} · +${price(r, owned)} souls</small></span><button data-unplug="${r.source}">Disconnect</button></article>`,
			)
			.join("");
		const skills = m.skills
			.filter((s) => s.id.startsWith("I"))
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p>${s.id === "I3" ? "<small>Requires Hold Music and Hell’s Queue Management.</small>" : ""}<div class="buttons"><button data-it-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price.toLocaleString("en-US")} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="switchboard">
 <div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Switchboard</span><button data-floor="chart">Org chart ↗</button></div>
 <div class="it-intro">${switchboardArt(b.rules.length > 0)}<div><h3>Automated processing</h3><p>Connect a line to earn extra souls when you finish work on another floor.</p></div></div>
 <div class="patch-panel"><h4>When this happens</h4><div class="patch-inputs">${inputs}</div><h4>Route the ticket</h4><div class="patch-outputs">${outputs}</div>
 <p>Hold pays more after 15 focused seconds. Each event holds one ticket at a time. Extra matches on a busy line earn no IT bonus.</p></div>
 <div class="buttons"><button data-it="test">Test rule</button><button data-it="apply" ${block ? "disabled" : ""}>${block || (b.rules.some((r) => r.source === rule.source) ? "Update rule" : "Connect · Free")}</button></div>
 ${b.message === "test" ? `<aside class="test-card" role="status"><h3>Test run · 3 events</h3><p>No souls issued. Totals include processing time.</p><table><thead><tr><th>Spacing</th><th>Express</th><th>Hold</th></tr></thead><tbody>${[5, 20].map((gap) => `<tr><th>${gap}s apart</th>${(["express", "delay"] as const).map((route) => `<td class="${route === rule.route ? "chosen" : ""}">+${simulate({ source: rule.source, route }, owned, gap)}</td>`).join("")}</tr>`).join("")}</tbody></table></aside>` : b.message === "connected" ? '<p class="callback" role="status">Connected. Only future events run this rule.</p>' : ""}
 <h3>Live lines · ${b.rules.length}/${capacity(owned)}</h3>
 <div class="lines-it">${lines || "<p>No rules connected.</p>"}</div>
 <div class="it-log"><p id="it-log"></p><p id="it-pending"></p></div>
 ${b.active ? `<div class="buttons"><button data-it="guard" aria-pressed="${b.guard}">Pause Repeat for amended and returning files · ${b.guard ? "On" : "Off"}</button></div>` : ""}
 ${owned.includes("I3") ? `<p class="callback" id="hold-status">${holdStatus(m)}</p>` : ""}
 <section class="appeal-skills"><h3>IT · ${b.active ? "Requisitions" : "Connect a rule to unlock"}</h3>${skills}</section>
 ${m.departments.length ? '<div class="buttons"><button data-floor="hell">Visit Hell · B3 ↗</button></div>' : "<p>Open Records or Personnel to connect to Hell.</p>"}
 </section>`;
	}
	function tick(m: Model): void {
		const b = m.it;
		const lines = [
			["it-log", b.last || "Waiting for a ticket."],
			[
				"it-pending",
				b.jobs
					.map(
						(job) =>
							`${sources[job.source].label} · +${job.pay} in ${Math.ceil(job.remaining / 1000)}s`,
					)
					.join(" / "),
			],
		];
		for (const [id, value] of lines) {
			const el = document.getElementById(id);
			if (el && el.textContent !== value) el.textContent = value;
		}
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		const source = sourceIds.find((id) => id === (d.event ?? d.unplug));
		if (source)
			actions.configure(
				d.unplug ? { type: "disconnect", source } : { type: "source", source },
			);
		else if (d.routeIt === "express" || d.routeIt === "delay")
			actions.configure({ type: "route", route: d.routeIt });
		else if (d.it === "test" || d.it === "apply" || d.it === "guard")
			actions.configure({ type: d.it });
		else if (d.itBuy) actions.buy(d.itBuy);
		else return false;
		return true;
	}
	return { render, click, tick };
}
