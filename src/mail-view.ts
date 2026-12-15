import type { Actions, Model } from "./contract";
import { busy } from "./field";
import { dispatch, quoteParts, partPrices, type Tile } from "./mailroom";
import "./mail.css";

const tools = {
	belt: ["Belt", "Move a letter one square in the arrow direction."],
	splitter: [
		"Splitter",
		"Straight goes to Gold. The clockwise branch must reach Teal.",
	],
	tube: ["Tube", "Jump two squares, passing over the square in between."],
	station: [
		"Station",
		"Add 5 souls/sec to each destination on this route, once per bin.",
	],
	rotate: ["Rotate", "Turn a piece clockwise by a quarter turn."],
	erase: ["Erase", "Remove a piece from the draft."],
} as const;
type Choice = keyof typeof tools;
const directions = ["east", "south", "west", "north"];
function glyph(tool: Choice, dir = 0): string {
	const symbol = {
		belt: '<rect x="4" y="12" width="52" height="36" rx="8" fill="#504839"/><path stroke="#e2b575" stroke-dasharray="4 5" d="M11 17h40M11 43h40"/><path fill="#fff3ce" d="M11 25h21v-6l16 11-16 11v-6H11Z"/>',
		splitter:
			'<path d="M5 20H36V9L56 25 36 40V29H28V43H36L22 56 8 43H16V29H5Z" fill="#ffdc54"/><path fill="#25b6a8" d="M16 33h12v10h8L22 56 8 43h8Z"/>',
		tube: '<path fill="#87dbd1" d="M7 15h46v30H7Z"/><path fill="#ffecbf" d="M3 10h9v40H3ZM48 10h9v40h-9Z"/><path d="m18 21 10 9-10 9m12-18 10 9-10 9" fill="none" stroke-width="5"/>',
		station:
			'<rect x="6" y="7" width="48" height="46" rx="4" fill="#c23824"/><rect x="13" y="12" width="34" height="13" fill="#fff6ce"/><path d="M13 33h21v-6l13 11-13 11v-6H13Z" fill="#fff6ce"/>',
		rotate:
			'<path d="M45 20A18 18 0 1 0 47 38" stroke-width="7" fill="none"/><path d="m49 7 1 20-19-4Z"/>',
		erase:
			'<path d="M8 37 35 9 54 28 32 51H21Z" fill="#fb8261"/><path d="m19 26 19 19M24 51h30"/>',
	}[tool];
	return `<svg viewBox="0 0 60 60" aria-hidden="true" stroke="#161512" stroke-width="2.4" stroke-linejoin="round" style="transform:rotate(${dir * 90}deg)">${symbol}</svg>`;
}
function cell(tile: Tile | null, index: number, fault: number | null): string {
	const fixed =
		index === 6 ? "In" : index === 11 ? "Gold" : index === 23 ? "Teal" : "";
	const name =
		fixed ||
		(tile ? `${tools[tile.tool][0]} ${directions[tile.dir]}` : "Empty");
	return `<button data-cell="${index}" aria-label="Row ${Math.floor(index / 6) + 1}, column ${(index % 6) + 1}, ${name}" class="mail-cell ${fault === index ? "fault" : ""}" ${fixed ? "disabled" : ""}>${fixed || (tile ? glyph(tile.tool, tile.dir) : "")}</button>`;
}
function envelope(path: number[], index: number): string {
	const points = path.map(
		(i) => `${(i % 6) * 100 + 50} ${Math.floor(i / 6) * 100 + 50}`,
	);
	return `<g class="mail-letter" style="offset-path:path('M${points.join(" L")}');animation-delay:${index * -1.6}s" stroke="#151512" stroke-width="4"><rect x="-21" y="-15" width="42" height="30" fill="${index || path.at(-1) === 23 ? "#79efe5" : "#ffdf60"}"/><path d="M-21-15 0 1 21-15" fill="none"/></g>`;
}
export function mailView(
	actions: Pick<Actions, "buy" | "mailApply" | "mailEdit">,
) {
	let tool: Choice = "belt";
	let tested = false;
	function begin() {
		tool = "belt";
		tested = false;
	}
	function render(model: Model): string {
		const { draft, live, undo } = model.mail;
		const owned = model.skills.filter((s) => s.owned).map((s) => s.id);
		const result = dispatch(
			draft,
			owned,
			model.staff.posts,
			busy(model.field, "mabel"),
		);
		const { cost, extras } = quoteParts(model.mail);
		const bill = extras
			.map(({ tool, count }) => `${count} × ${tools[tool][0]}`)
			.join(" + ");
		const current = JSON.stringify(draft) === JSON.stringify(live);
		const valid = tested && result.valid;
		const running = current || valid;
		const preview = result.rate;
		const cells = draft
			.map((tile, index) => cell(tile, index, result.fault))
			.join("");
		const status = running
			? `${result.message} +${preview}/sec`
			: tested
				? result.message
				: !live && !draft[8]
					? "Fill the red gap with a belt, then test your route."
					: "Test the draft to trace a letter.";
		const choices = (Object.keys(tools) as Choice[])
			.map(
				(id) =>
					`<button data-tool="${id}" aria-pressed="${id === tool}">${glyph(id)}${tools[id][0]}<small>${id === "rotate" || id === "erase" ? "Free" : `${partPrices[id]} souls`}</small></button>`,
			)
			.join("");
		const courses = model.skills
			.filter((s) => s.id.startsWith("L"))
			.map(
				(s) =>
					`<article><strong>${s.name}</strong><p>${s.effect}</p>${s.requires.length ? `<small>Requires ${s.requires.map((id) => model.skills.find((n) => n.id === id)?.name).join(" + ")}</small>` : ""}<div class="buttons"><button data-mail-buy="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.affordable ? "Buy · " : ""}${s.price} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="mail-panel">
 <div class="floor-banner"><button data-floor="elevator">↑ Elevator</button><span>Live +${model.mailRate}/sec</span><button data-floor="chart">Org chart ↗</button></div>
 <div class="mail-machine">
 <div class="machine-title"><strong>Dead Letter Office</strong><span>${current ? "In service" : "Draft"}</span></div>
 <div class="mail-grid">${cells}<svg class="mail-track" viewBox="0 0 600 400" aria-hidden="true">${running ? result.paths.map(envelope).join("") : ""}</svg></div>
 <p role="status">${status}</p></div>
 <div class="mail-tools">${choices}</div>
 <p class="tool-hint">${tool === "station" && owned.includes("L1") ? "Add 10 souls/sec to each destination on this route, once per bin." : tools[tool][1]}</p>
 <p class="mail-quote">${cost ? `${bill} · ${cost} souls` : "No new parts needed"}<span id="mail-short"></span></p>
 <div class="buttons mail-actions">
 <button id="undo-mail" ${undo.length ? "" : "disabled"}>Undo</button>
 <button id="restore-mail" ${live && !current ? "" : "disabled"}>Restore</button>
 <button id="test-mail">Test route</button>
 <button id="apply-mail" data-cost="${cost}" data-ready="${valid && !current}" ${valid && !current && cost <= model.wallet ? "" : "disabled"}>${cost ? `Apply · ${cost}` : "Apply free"}</button>
 </div>
 <p class="tool-hint">${live ? "Your live route keeps earning. Pay only for new parts on Apply. Reuse them free." : "Four belts included. Pay for extra parts only on Apply. Each bin earns 10 souls/sec."}${model.cover ? " Mabel is covering both bins." : ""}</p>
 <section class="appeal-skills">${courses}</section></section>`;
	}
	function click(button: HTMLButtonElement): boolean {
		const { dataset: d, id } = button;
		if (d.tool) tool = d.tool as Choice;
		else if (d.cell !== undefined) {
			tested = false;
			actions.mailEdit(Number(d.cell), tool);
		} else if (id === "undo-mail" || id === "restore-mail") {
			tested = false;
			actions.mailEdit(0, id === "undo-mail" ? "undo" : "restore");
		} else if (id === "test-mail") tested = true;
		else if (id === "apply-mail" && tested) {
			tested = false;
			actions.mailApply();
		} else if (d.mailBuy) actions.buy(d.mailBuy);
		else return false;
		return true;
	}
	return { begin, render, click };
}
