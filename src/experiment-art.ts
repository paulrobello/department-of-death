const ink = "#181817";
const paper = "#fff0c8";
const teal = "#16635b";
const crimson = "#ca3827";
const gold = "#ffcb4c";

function banner(className: string, label: string, body: string): string {
	return `<svg class="${className}" viewBox="0 0 800 200" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="${className}-halftone" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="2" r="1.25" fill="${ink}" opacity=".2"/></pattern></defs>
 <g stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g>
 <path fill="url(#${className}-halftone)" stroke="none" d="M0 0h800v200H0z"/></svg>`;
}

function skull(expression: "stern" | "worried" | "gleeful" = "stern"): string {
	const mouth =
		expression === "worried"
			? "M-25 27q25-18 50 0"
			: expression === "gleeful"
				? "M-28 19q28 25 56 0"
				: "M-27 24q27 11 54 0";
	const brow =
		expression === "worried"
			? "M-34-26l25-8m18 8 25-8"
			: expression === "gleeful"
				? "M-35-25l25 5m20-5-25 5"
				: "M-34-29l24 4m20-4-24 4";
	return `<path fill="${paper}" d="M-52-9Q-59-58 0-61t52 52L47 13 31 21 28 45Q0 58-28 45l-3-24-16-8z"/>
 <g fill="${ink}" stroke="none"><ellipse cx="-21" cy="-12" rx="14" ry="18"/><ellipse cx="21" cy="-12" rx="14" ry="18"/><path d="M0 0l-7 13H7z"/></g>
 <path d="${brow}${mouth}M-17 28v18M-6 30v17M6 30v17M17 28v18" fill="none"/>`;
}

function clock(x: number, y: number, r: number, color: string): string {
	return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${color}"/><circle r="${r - 11}" fill="${paper}"/><path d="M0-${r - 19}v${r - 19}m0 0h${r - 19}M0 0l${Math.round(r * 0.45)} ${Math.round(r * 0.2)}"/><circle r="5" fill="${crimson}"/></g>`;
}

export function timeArt(): string {
	return banner(
		"experiment-time-art",
		"Temporal Affairs, a clockmaker skeleton guards a surreal giant hourglass",
		`
 <path fill="${teal}" d="M0 0h800v200H0z"/><path fill="${gold}" d="M0 161h800v39H0z"/>
 <path fill="${crimson}" d="M0 16h800v23H0zM0 177h800v23H0z"/><path d="M27 40v121M773 40v121M63 40v121M737 40v121" stroke="${gold}" stroke-width="7"/>
 <g fill="${paper}">${clock(91, 91, 37, paper)}${clock(710, 89, 31, paper)}</g>
 <path fill="${paper}" d="M312 20h176l-31 61 31 99H312l31-99z"/><path fill="${crimson}" d="M343 81h114l-24 35H367z"/><path fill="${gold}" d="M349 81l51-53 51 53zM349 119l51 53 51-53z"/>
 <path fill="${ink}" d="M318 20h164M318 180h164" stroke-width="11"/><path d="M400 28v144M369 23h-27m120 0h-27M369 177h-27m120 0h-27" fill="none" stroke="${paper}" stroke-width="5"/>
 <path fill="${crimson}" d="M247 200q8-84 73-84h38l42 84zM553 200q-8-84-73-84h-38l-42 84z"/>
 <g transform="translate(400 91) rotate(-4)">${skull("stern")}<path fill="${teal}" d="M-61 41h122l27 68H-88z"/><path d="M-31 62h-43m117 0h43M-20 84h40" stroke="${gold}" stroke-width="7"/><path fill="${gold}" d="M-65-48l18-19 12 16 18-14 10 17-28 25z"/><path d="M-75-39l-23 28m90-26 24-22" fill="none" stroke-width="7"/><circle cx="-98" cy="-9" r="12" fill="${paper}"/><path d="M-98-20v22m-11-11h22"/></g>
 <path d="M115 148h44m-22-22v44M640 148h44m-22-22v44" stroke="${ink}" stroke-width="6"/>`,
	);
}

function desk(x: number, flip = 1): string {
	return `<g transform="translate(${x} 0) scale(${flip} 1)"><path fill="${gold}" d="M-91 143h182v30H-91z"/><path fill="${crimson}" d="M-76 173h13v27h-13zm126 0h13v27H50z"/><path fill="${paper}" d="M-65 151h75v13h-75z"/><path d="M-55 151v-29h46v29m-36-20h27"/><path fill="${teal}" d="M18 151h51v-31H18z"/><path d="M27 130h31m-31 10h22" stroke="${paper}" stroke-width="3"/></g>`;
}

export function parallelArt(): string {
	return banner(
		"experiment-parallel-art",
		"Parallel Offices, mirror skeletal clerks work across a lightning divide",
		`
 <path fill="${crimson}" d="M0 0h800v200H0z"/><path fill="${teal}" d="M0 0h400v200H0z"/><path fill="${gold}" d="M400 0h400v200H400z"/>
 <path d="M400 0l-18 29 25 22-31 28 24 26-29 32 31 25-18 38 16 20" fill="none" stroke="${paper}" stroke-width="10"/>
 <path d="M400 0v200" stroke="${ink}" stroke-width="3" stroke-dasharray="3 9"/><path d="M24 31h160m-132 17h107M616 31h160m-107 17h132" stroke="${paper}" stroke-width="3" opacity=".7"/>
 ${desk(179)}${desk(621, -1)}
 <g transform="translate(260 88) rotate(-5)">${skull("worried")}<path fill="${paper}" d="M-65-57h130v16H-65z"/><path fill="${gold}" d="M-78-41h156l-18 15H-60z"/><path fill="${teal}" d="M-61 42h122l17 71H-78z"/><path d="M-35 65h-44m114 0h44M-25 86h50" stroke="${gold}" stroke-width="7"/><path d="M-51-2l-33 38m84-38 33 38" fill="none"/></g>
 <g transform="translate(540 88) scale(-1 1) rotate(-5)">${skull("stern")}<path fill="${paper}" d="M-65-57h130v16H-65z"/><path fill="${gold}" d="M-78-41h156l-18 15H-60z"/><path fill="${crimson}" d="M-61 42h122l17 71H-78z"/><path d="M-35 65h-44m114 0h44M-25 86h50" stroke="${gold}" stroke-width="7"/><path d="M-51-2l-33 38m84-38 33 38" fill="none"/></g>
 <path fill="${paper}" d="M339 15h122v21H339z"/><path d="M351 25h98" stroke="${crimson}" stroke-width="5"/><path fill="${ink}" d="M0 185h800v15H0z"/>`,
	);
}

function star(x: number, y: number, r: number, color: string): string {
	return `<path fill="${color}" d="M${x} ${y - r}l${r * 0.28} ${r * 0.62} ${r * 0.72} ${r * 0.08}-${r * 0.55} ${r * 0.45} .2 ${r * 0.75}-${r * 0.65} ${-r * 0.4}-.65 ${r * 0.4}.15-${r * 0.75}-.55 ${-r * 0.45}.72-${r * 0.08}z"/>`;
}

export function entropyArt(): string {
	return banner(
		"experiment-entropy-art",
		"Entropy, an archivist skeleton watches old machines dissolve into stars",
		`
 <path fill="${ink}" d="M0 0h800v200H0z"/><path fill="${teal}" d="M0 0h800v35H0z"/><path fill="${crimson}" d="M0 173h800v27H0z"/>
 <path d="M31 44h735M31 56h512M31 68h624" stroke="${gold}" stroke-width="3" opacity=".7"/>
 ${star(83, 105, 9, gold)}${star(154, 48, 6, paper)}${star(690, 62, 8, gold)}${star(751, 116, 6, paper)}${star(614, 29, 5, crimson)}${star(94, 159, 5, crimson)}
 <path fill="${paper}" d="M41 127h171v25H41zM53 108h147v19H53z"/><path d="M68 115h118m-130 25h132" stroke="${teal}" stroke-width="4"/>
 <g transform="translate(394 112) rotate(-7)"><path fill="${crimson}" d="M-64 42h128l28 54H-92z"/><path fill="${teal}" d="M-47 26h94l18 70H-65z"/>${skull("gleeful")}<path fill="${gold}" d="M-59-49h118v15H-59zM-76-34h152l-14 14H-62z"/><path d="M-24 63h48M-31 79h62" stroke="${gold}" stroke-width="7"/><path d="M-53 16l-42 40m95-40 42 40" fill="none" stroke="${paper}" stroke-width="6"/><path fill="${paper}" d="M54 1h62v45H54z"/><path d="M64 12h42m-42 11h30m-30 11h42" stroke="${ink}" stroke-width="3"/></g>
 <g transform="translate(574 114) rotate(9)"><path fill="${gold}" d="M-74 39h148v26H-74z"/><path fill="${crimson}" d="M-55 65h14v35h-14zm96 0h14v35H41z"/><path fill="${paper}" d="M-57-6h114v45H-57z"/><path fill="${teal}" d="M-39 5h78v24H-39z"/><circle cx="-17" cy="17" r="8" fill="${gold}"/><circle cx="17" cy="17" r="8" fill="${gold}"/><path d="M-9 17h18" stroke="${ink}"/></g>
 <path d="M485 103l-31-18m39 8-17-35m75 50 31-22m-40 13 17-38" stroke="${gold}" stroke-width="5" stroke-dasharray="4 8"/>
 <path fill="${paper}" d="M242 184h321v16H242z"/><path fill="${gold}" d="M259 174h287v10H259z"/>`,
	);
}
