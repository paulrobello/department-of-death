import type { Model } from "./contract";
import { investigations } from "./records";
import { portrait } from "./illustrations";
import "./records.css";

function strings(model: Model, cols: number): string {
	const book = model.records;
	const file = investigations[book.solved];
	const rows = Math.ceil(file.exhibits.length / cols);
	const threads = file.links
		.filter(([a]) => book.linked.includes(a))
		.map(([a, b]) => {
			const x = (index: number) => (index % cols) * 100 + 50;
			const y = (index: number) => Math.floor(index / cols) * 100 + 8;
			const gap = Math.ceil(x(a) / 100) * 100;
			const d =
				y(a) === y(b)
					? `M${x(a)} ${y(a)}H${x(b)}`
					: `M${x(a)} ${y(a)}H${gap}V${y(b)}H${x(b)}`;
			return `<path d="${d}" stroke="#a6251b" stroke-width="3" vector-effect="non-scaling-stroke" fill="none"/>`;
		})
		.join("");
	return `<svg class="threads cols-${cols}" viewBox="0 0 ${cols * 100} ${rows * 100}" preserveAspectRatio="none" aria-hidden="true">${threads}</svg>`;
}
export function recordsPage(model: Model): string {
	const book = model.records;
	const file = investigations[book.solved];
	const solved = investigations.slice(0, book.solved);
	const done = solved
		.slice(0, book.review ? -1 : undefined)
		.map(
			(item, i) =>
				`<article><h4>${item.title} · +${item.award} souls</h4><p>${item.finding}</p><small>${i < book.cited ? "Cited in Appeals" : "Exhibit on file"}</small></article>`,
		)
		.join("");
	const courses = model.skills
		.filter((s) => s.id.startsWith("R"))
		.map(
			(s) =>
				`<article><strong>${s.name}</strong><p>${s.effect}</p>${s.requires.length ? `<small>Requires ${s.requires.map((id) => model.skills.find((n) => n.id === id)?.name).join(" + ")}</small>` : ""}<div class="buttons"><button data-record-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.affordable ? "Buy · " : ""}${s.price} souls`}</button></div></article>`,
		)
		.join("");
	let body = "";
	if (file && !book.review) {
		const links = file.links.filter(([i]) => book.linked.includes(i)).length;
		const ready = links === file.links.length;
		const cards = file.exhibits
			.map((e, i) => {
				const linked = book.linked.includes(i);
				return `<button data-exhibit="${i}" aria-pressed="${book.selected === i}" ${linked ? "disabled" : ""}>
 <span class="pin"></span><span class="slip"><small>${linked ? "✓ LINKED" : e.tag}</small><strong>${e.title}</strong>${e.detail}</span></button>`;
			})
			.join("");
		const options = file.options
			.map((o, i) => `<button data-conclusion="${i}">${o}</button>`)
			.join("");
		const subject = ["Elias Vane", "Gary", "The Inspector"][book.solved];
		body = `<section class="file-brief"><div class="mugshot" aria-hidden="true">${portrait({ name: subject, cause: "", last: "" })}</div><div><small>Case ${book.solved + 1} of ${investigations.length} · ${file.award} souls</small><h3>${file.title}</h3><p>${file.brief}</p></div></section>
 <div class="evidence-status"><strong>Links ${links}/${file.links.length}</strong><span role="status">${book.feedback.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</span><button id="case-hint" aria-pressed="${book.hint}">${book.hint ? "Hide hint" : "Hint"}</button></div>
 ${book.hint ? `<p class="case-hint">${file.hint}</p>` : ""}
 <div class="cork"><div class="exhibits">${cards}${strings(model, 3)}${strings(model, 2)}</div></div>
 ${ready ? `<section class="verdict"><h3>What happened?</h3>${options}</section>` : ""}`;
	} else {
		const last = solved.at(-1);
		body = `<section class="finding"><strong>Case closed · +${last?.award} souls</strong><h3>${last?.title}</h3><p>${last?.finding}</p><small>${book.cited === book.solved ? "Cited in Appeals" : "Exhibit on file"}</small>
 ${book.solved === 1 ? "<p>The Vane ledger is ready for your office shelf.</p>" : ""}
 ${file ? `<div class="buttons"><button id="next-file">Next file · ${file.title}</button></div>` : '<div class="buttons"><button data-floor="unlisted">Follow the service lift to B4</button></div>'}</section>`;
	}
	return `<div class="investigations"><div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Casebook · ${book.solved}/3</span><button data-floor="chart">Org chart ↗</button></div>
 ${body}
 ${done ? `<section class="casebook"><h3>Earlier findings</h3>${done}</section>` : ""}
 ${book.solved ? `<p class="case-note">${book.solved - book.cited} unused exhibit${book.solved - book.cited === 1 ? "" : "s"}. Evidence Locker and Right of Reply unlock Chain of Custody. Cite each finding once in Appeals.</p>` : ""}
 <div class="buttons file-links"><button data-floor="appeals">Appeals</button><button id="archive-from-records">Archive · ${model.archive.length}</button><button data-floor="private-office">My office</button></div>
 <section class="appeal-skills"><h3>Records requisitions · ${book.active ? "Shared soul balance" : "Link a pair to unlock"}</h3>${courses}</section>
 </div>`;
}
