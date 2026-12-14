import "./uniform.css";

export interface Uniform {
	visor: string;
	logo: string;
}

const visors = [
	["green", "Reaper green"],
	["red", "Appeal red"],
	["blue", "Afterlife blue"],
	["gold", "Souls gold"],
	["teal", "Intake teal"],
	["purple", "Mourning purple"],
] as const;
const logos = [
	["skull", "Skull"],
	["ghost", "Ghost"],
	["stamp", "Stamp"],
	["heart", "Heart"],
	["clock", "Clock"],
	["star", "Star"],
] as const;
type Visor = (typeof visors)[number][0];
type Logo = (typeof logos)[number][0];

function allowed<T extends string>(
	value: string,
	values: readonly (readonly [T, string])[],
	fallback: T,
): T {
	return values.some(([id]) => id === value) ? (value as T) : fallback;
}

function visorChoices(selected: Visor): string {
	return visors
		.map(
			([id, name]) =>
				`<button type="button" class="uniform-swatch visor-${id}" data-visor="${id}" aria-pressed="${id === selected}" aria-label="${name}"><i aria-hidden="true"></i><span>${name}</span></button>`,
		)
		.join("");
}

function logoChoices(selected: Logo): string {
	return logos
		.map(
			([id, name]) =>
				`<button type="button" class="uniform-logo logo-${id}" data-logo="${id}" aria-pressed="${id === selected}" aria-label="${name}"><span class="logo-mark" aria-hidden="true">${logoSvg(id)}</span><span>${name}</span></button>`,
		)
		.join("");
}

function logoSvg(id: string): string {
	switch (id) {
		case "ghost":
			return `<svg viewBox="0 0 40 40"><path d="M8 32V17Q8 6 20 6t12 11v15l-6-4-6 4-6-4z"/><circle cx="15" cy="18" r="2.5" fill="var(--logo-detail, #f7edca)"/><circle cx="25" cy="18" r="2.5" fill="var(--logo-detail, #f7edca)"/><path d="M16 25q4 3 8 0" fill="none" stroke="var(--logo-detail, #f7edca)" stroke-width="2"/></svg>`;
		case "stamp":
			return `<svg viewBox="0 0 40 40"><path d="M12 30h16v5H12zM10 27h20v4H10zM16 27v-8h8v8zM14 18h12l-3-5h-6z"/></svg>`;
		case "heart":
			return `<svg viewBox="0 0 40 40"><path d="M20 34 7 21Q1 14 7 8q6-5 13 2 7-7 13-2 6 6 0 13z"/></svg>`;
		case "clock":
			return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14"/><path d="M20 11v10l7 4" fill="none" stroke="var(--logo-detail, #f7edca)" stroke-width="3"/><path d="M20 3v4M20 33v4M3 20h4M33 20h4" fill="none" stroke="currentColor" stroke-width="3"/></svg>`;
		case "star":
			return `<svg viewBox="0 0 40 40"><path d="m20 4 4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z"/></svg>`;
		default:
			return `<svg viewBox="0 0 40 40"><path d="M20 4Q7 4 7 18v10l6-3 7 5 7-5 6 3V18Q33 4 20 4Z"/><circle cx="15" cy="18" r="3" fill="var(--logo-detail, #f7edca)"/><circle cx="25" cy="18" r="3" fill="var(--logo-detail, #f7edca)"/><path d="m14 26 3 3 3-3 3 3 3-3" fill="none" stroke="var(--logo-detail, #f7edca)" stroke-width="2"/></svg>`;
	}
}

export function uniformForm(u: Uniform): string {
	const visor = allowed(u.visor, visors, "green");
	const logo = allowed(u.logo, logos, "skull");
	return `<section class="uniform-form" aria-labelledby="uniform-intro">
 <div class="uniform-intro"><h3 id="uniform-intro">Welcome to Intake</h3><p>Pick your visor and mug. You can change both in Shift.</p><p class="uniform-welcome"><b>Gary</b> · “Welcome aboard. The paperwork is already nervous.”</p></div>
 <div class="uniform-preview" aria-label="Live uniform preview"><div class="visor-crop"><span class="visor-tint" data-visor="${visor}"></span></div><div class="mug-crop"><span class="mug-mark" data-logo="${logo}">${logoSvg(logo)}</span></div></div>
 <fieldset><legend>Visor color</legend><div class="uniform-choices">${visorChoices(visor)}</div></fieldset>
 <fieldset><legend>Mug logo</legend><div class="uniform-choices logo-choices">${logoChoices(logo)}</div></fieldset>
 <button id="save-uniform" type="button">Save & return to desk</button>
</section>`;
}

const logoMarkup: Record<Logo, string> = Object.fromEntries(
	logos.map(([id]) => [id, logoSvg(id)]),
) as Record<Logo, string>;

export function applyUniform(u: Uniform): void {
	const visor = allowed(u.visor, visors, "green");
	const logo = allowed(u.logo, logos, "skull");
	const visorEl = document.getElementById("visor");
	const emblemEl = document.getElementById("emblem");
	if (visorEl) visorEl.dataset.visor = visor;
	if (emblemEl && emblemEl.dataset.logo !== logo) {
		emblemEl.dataset.logo = logo;
		emblemEl.innerHTML = logoMarkup[logo];
	}
}
