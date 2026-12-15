import type { Actions, Model } from "./contract";
import { complaint, hearing, room, type Hell } from "./hell";
import "./hell.css";

function hall(h: Hell, seats: number): string {
	const seated = h.groups.filter((t) => t.seated);
	const chair = (i: number) => `<g transform="translate(${65 + i * 90} 110)">
 <path fill="#802c22" d="M0 27V3Q0-8 12-8h40q10 0 10 12v23M5 35v15m52-15v15"/><path fill="#e36530" d="M-4 24h70v12H-4z"/>
 ${i < seated.length ? `<path fill="#fff3c8" d="M6 23V-9a25 25 0 0 1 50 0v32l-13-7-11 7-12-7Z"/><path d="M22-12v9m17-9v9M26 5h10" stroke-width="6"/>` : ""}</g>`;
	return `<svg viewBox="0 0 600 165" class="queue-art" aria-label="${h.windows.length} open windows and ${seated.length} occupied seats" role="img">
 <g stroke="#161815" stroke-width="4"><path fill="#ae3824" d="M0 0h600v165H0z"/><path fill="#60241e" d="M0 92h600v73H0z"/>
 ${[0, 1, 2]
		.map(
			(
				i,
			) => `<g transform="translate(${30 + i * 134} 8)"><path fill="#ffda78" d="M0 0h116v75H0z"/><path fill="#163f3c" d="M8 8h100v60H8z"/>
 ${i < h.windows.length ? `<path fill="#ef5631" d="M35 64L27 15l21 14h20l20-14-7 49Z"/><path stroke="#ffe39d" stroke-width="7" d="M41 39l12 4m11 0 12-4"/><path d="M50 54h16"/>` : '<path fill="#866a52" d="M8 8h100v60H8z"/><path d="M8 20h100M8 33h100M8 46h100M8 59h100"/>'}</g>`,
		)
		.join("")}
 <path fill="#ffcf60" d="M438 8h138v72H438z"/><text x="507" y="33" fill="#171715" stroke="none" text-anchor="middle" font-family="Anton,sans-serif" font-size="19">NOW SERVING</text><text x="507" y="68" stroke="none" fill="#a5281c" text-anchor="middle" font-family="Anton,sans-serif" font-size="32">FOREVER</text>
 ${Array.from({ length: seats }, (_, i) => chair(i)).join("")}</g></svg>`;
}
export function hellView(actions: Pick<Actions, "buy" | "routeHell">) {
	function render(m: Model): string {
		const h = m.hell,
			owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const cfg = room(h, owned);
		const rows = h.groups
			.map((t) => {
				const [title, quote] = complaint(t);
				const { pair } = hearing(h, t, owned);
				return `<article class="ticket"><h4>№ ${t.id} · ${title}${t.seated ? " · Seated" : ""}</h4><p>“${quote}”</p>
 <div class="buttons"><button data-seat="${t.id}" ${!t.seated && !cfg.free ? "disabled" : ""}>${t.seated ? "Stand" : "Seat"}</button>
 <button data-serve="${t.id}"></button>${t.seated && pair ? `<button data-joint="${t.id}"></button>` : ""}</div></article>`;
			})
			.join("");
		const courses = m.skills
			.filter((s) => s.id.startsWith("Q") || s.id === "I3")
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p>${s.id === "I3" ? '<small>Requires Hold Music and Queue Management.</small><div class="buttons"><button data-floor="it">IT ↗</button></div>' : ""}<div class="buttons"><button data-hell-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.price} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="queue"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Complaints</span><button data-floor="chart">Org chart ↗</button></div>
 ${hall(h, cfg.capacity)}
 <div class="queue-status">${cfg.free}/${cfg.capacity} seats free · ${cfg.throughput} hearings/min · <strong id="queue-wait"></strong></div>
 <div class="buttons"><button data-window="add" ${cfg.canOpen ? "" : "disabled"}>Open · +6/min, −1 seat</button><button data-window="remove" ${cfg.canClose ? "" : "disabled"}>Close · −6/min, +1 seat</button></div>
 <p>Serve one ticket now or seat two matching complaints for a joint hearing (+${owned.includes("Q2") ? 50 : 25}%). Each window takes 10s to reopen.</p>
 <p class="queue-result" role="status">${h.lastRoute || (h.active ? "Windows ready for another shift." : "First hearing opens training and starts the waiting clock.")}</p>
 <div class="tickets">${rows}</div>
 <p>Seated tickets gain ${owned.includes("Q3") ? 2 : 1} soul${owned.includes("Q3") ? "s" : ""}/sec for up to 30s of focused play.</p>
 ${owned.includes("I3") ? '<p class="callback" id="hold-status"></p>' : ""}
 <section class="appeal-skills"><h3>Waiting room requisitions</h3>${courses}</section></section>`;
	}
	function tick(m: Model): void {
		const label = document.getElementById("queue-wait");
		if (!label) return;
		const h = m.hell,
			owned = m.skills.filter((s) => s.owned).map((s) => s.id);
		const cfg = room(h, owned);
		const wait = cfg.wait ? `Wait ${Math.ceil(cfg.wait / 1000)}s` : "Ready";
		if (label.textContent !== wait) label.textContent = wait;
		const close = document.querySelector<HTMLButtonElement>(
			'[data-window="remove"]',
		);
		if (close) close.disabled = !cfg.canClose;
		for (const t of h.groups) {
			const { single, joint, pair } = hearing(h, t, owned);
			for (const kind of ["serve", "joint"]) {
				const button = document.querySelector<HTMLButtonElement>(
					`[data-${kind}="${t.id}"]`,
				);
				if (!button) continue;
				const copy =
					kind === "serve"
						? `Serve · +${single}`
						: `Join № ${pair?.id} · +${joint}`;
				if (button.textContent !== copy) button.textContent = copy;
				button.disabled = cfg.wait > 0;
			}
		}
	}
	function click(button: HTMLButtonElement): boolean {
		const d = button.dataset;
		if (d.window)
			actions.routeHell({ type: "window", delta: d.window === "add" ? 1 : -1 });
		else if (d.seat) actions.routeHell({ type: "seat", id: Number(d.seat) });
		else if (d.serve) actions.routeHell({ type: "route", id: Number(d.serve) });
		else if (d.joint) actions.routeHell({ type: "group", id: Number(d.joint) });
		else if (d.hellBuy) actions.buy(d.hellBuy);
		else return false;
		return true;
	}
	return { render, tick, click };
}
