const ink = "#181817";
const paper = "#fff0c8";
const teal = "#16635b";
const crimson = "#ca3827";
const gold = "#ffcb4c";
const cloud = "#fff8df";

function poster(className: string, label: string, body: string): string {
	return `<svg class="${className}" viewBox="0 0 800 200" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="${className}-halftone" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="2" r="1.25" fill="${ink}" opacity=".2"/></pattern></defs>
 <g stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g>
 <path fill="url(#${className}-halftone)" stroke="none" d="M0 0h800v200H0z"/></svg>`;
}

function skull(): string {
	return `<path fill="${paper}" d="M-52-9Q-59-58 0-61t52 52L47 13 31 21 28 45Q0 58-28 45l-3-24-16-8z"/>
 <g fill="${ink}" stroke="none"><ellipse cx="-21" cy="-12" rx="14" ry="18"/><ellipse cx="21" cy="-12" rx="14" ry="18"/><path d="M0 0l-7 13H7z"/></g>
 <path d="M-28 21q28 14 56 0M-17 28v18M-6 30v17M6 30v17M17 28v18" fill="none"/>`;
}

function microphone(
	x: number,
	y: number,
	rotate: number,
	color: string,
): string {
	return `<g transform="translate(${x} ${y}) rotate(${rotate})"><path fill="${color}" d="M-9-35q0-14 9-14t9 14v27q0 14-9 14t-9-14z"/><path d="M-19-8q0 25 19 25t19-25M0 17v14m-13 0h26" fill="none"/></g>`;
}

function camera(x: number, y: number, flash: boolean): string {
	return `<g transform="translate(${x} ${y})"><path fill="${teal}" d="M-27-18h54v34h-54z"/><path fill="${gold}" d="M-16-18l7-10h18l7 10z"/><circle cx="0" cy="0" r="11" fill="${paper}"/><circle cx="0" cy="0" r="5" fill="${ink}"/>${flash ? `<path d="M-34-31l-13-12m19 6-4-18m16 13 7-17M34-31l13-12m-19 6 4-18m-16 13-7-17" stroke="${gold}" stroke-width="5"/>` : ""}</g>`;
}

export function pressArt(active: boolean): string {
	const flashes = active
		? `<path fill="${gold}" stroke="none" d="M91 30l10-21 7 17 20-8-12 19 18 12-23 1-2 22-12-18-19 10 9-20-18-11zM696 34l10-21 7 17 20-8-12 19 18 12-23 1-2 22-12-18-19 10 9-20-18-11z"/>`
		: `<path fill="${paper}" d="M75 27h42v5H75zM683 27h42v5h-42z"/>`;
	return poster(
		"wings-press-art",
		active
			? "A skull spokesperson faces a lively press scrum"
			: "A skull spokesperson waits before the press scrum",
		`
 <path fill="${crimson}" d="M0 0h800v200H0z"/><path fill="${teal}" d="M0 0h800v38H0z"/><path fill="${gold}" d="M0 169h800v31H0z"/>
 <path fill="${paper}" d="M0 40h800v116H0z"/><path d="M0 54h800M0 145h800" stroke="${gold}" stroke-width="7"/>
 ${flashes}
 <path fill="${crimson}" d="M281 200q8-66 119-66t119 66z"/><path fill="${paper}" d="M337 200q10-49 63-49t63 49z"/>
 <g transform="translate(400 92) rotate(${active ? -6 : 5})">${skull()}
  <path fill="${teal}" d="M-61-24l9-40q30-22 98-8l23 42z"/><path fill="${gold}" d="M-66-23Q4-55 77-31l-7 13q-64-20-132 7z"/>
  <path d="M-38-10h10m56 0h10" stroke="${gold}" stroke-width="6"/><path d="M-28 22q28-${active ? 2 : 11} 56 0" fill="none"/>
  <path fill="${crimson}" d="M-16 44h32l-6 16H-10z"/>
 </g>
 ${camera(76, 126, active)}${camera(724, 126, active)}
 ${microphone(199, 192, -25, crimson)}${microphone(255, 191, -10, teal)}${microphone(545, 191, 10, crimson)}${microphone(601, 192, 25, teal)}
 <g transform="translate(111 90) rotate(-8)"><path fill="${paper}" d="M-44-29h89v57h-89z"/><path d="M-32-15h62M-32-3h66M-32 9h39M18 9h14" fill="none" stroke-width="3"/><path fill="${crimson}" d="M-31 18h60v6h-60z"/></g>
 <path fill="${ink}" d="M0 180h83v20H0zm717 0h83v20h-83z"/>`,
	);
}

function cloudShape(x: number, y: number, scale: number): string {
	return `<path fill="${cloud}" d="M${x} ${y + 18 * scale}q0-${18 * scale} ${18 * scale}-${18 * scale} 8-${17 * scale} 23-${7 * scale} 9-${16 * scale} 25-${16 * scale} 17 0 24 16 18-8 37 3 11 6 11 22z"/>`;
}

function guest(x: number, y: number, flip: number, color: string): string {
	return `<g transform="translate(${x} ${y}) scale(${flip} 1)"><circle cx="0" cy="-17" r="12" fill="${paper}"/><path d="M-16 30q2-36 16-36t16 36z" fill="${color}"/><path d="M-7-18h4m7 0h4M-6-11q6 5 12 0M-11 5l-15-12m31 12L20-8" fill="none"/></g>`;
}

export function heavenArt(active: boolean): string {
	const gateOpen = active ? "M350 42v158M450 42v158" : "M382 42v158M418 42v158";
	return poster(
		"wings-heaven-art",
		active
			? "A welcoming skeleton concierge opens the golden gates"
			: "A halo-wearing skeleton concierge stands at the golden gates",
		`
 <path fill="${teal}" d="M0 0h800v200H0z"/><path fill="${gold}" d="M0 151h800v49H0z"/>
 ${cloudShape(46, 31, 1)}${cloudShape(606, 22, 1.15)}<path fill="${paper}" d="M46 128q34-29 68 0zM686 123q30-26 60 0z"/>
 <path fill="${crimson}" d="M0 165h800v35H0z"/><path fill="${gold}" d="M45 164h188v36H45zM567 164h188v36H567z"/>
 <g fill="${paper}"><path d="M37 163V90l38-28 38 28v73z"/><path d="M687 163V90l38-28 38 28v73z"/></g>
 <g stroke="${crimson}" stroke-width="5"><path d="M60 102h30m-30 18h30m-30 18h30M710 102h30m-30 18h30m-30 18h30"/></g>
 <path fill="${gold}" d="M316 200V44h168v156z"/><path fill="${crimson}" d="M329 200V57h142v143z"/><path d="${gateOpen}" stroke="${gold}" stroke-width="12"/><path d="M400 50v150" stroke="${paper}" stroke-width="7"/>
 <g transform="translate(400 96)"><circle cx="0" cy="-48" r="34" fill="none" stroke="${gold}" stroke-width="8"/><g transform="rotate(${active ? -3 : 2})">${skull()}<path fill="${teal}" d="M-54 43h108l24 57H-78z"/><path fill="${paper}" d="M-21 49h42l-8 52H-13z"/><path d="M-31 66h-19m81 0h19" stroke="${gold}" stroke-width="7"/></g></g>
 ${guest(255, 169, 1, crimson)}${guest(549, 169, -1, teal)}
 <path fill="${paper}" d="M256 135h35v24h-35zM509 135h35v24h-35z"/><path d="M260 143h27m-27 8h20M513 143h27m-27 8h20" stroke-width="2"/>
 <path d="M275 157l-15-19m265 19 15-19" stroke="${ink}" stroke-width="4"/>
 <circle cx="400" cy="28" r="6" fill="${crimson}"/><path d="M400 7v-7m-20 11-5-7m45 7 5-7" stroke="${gold}" stroke-width="4"/>`,
	);
}
