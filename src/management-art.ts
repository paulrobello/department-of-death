import type { Ending } from "./executive";

const ink = "#181817",
	paper = "#fff0c8",
	teal = "#16635b",
	red = "#ca3827",
	gold = "#ffcb4c";
function poster(label: string, body: string): string {
	return `<svg class="management-art" viewBox="0 0 800 232" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="newsprint" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="2" r="1.2" fill="${ink}" opacity=".22"/></pattern></defs>
 <g stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${body}</g>
 <path fill="url(#newsprint)" d="M0 0h800v232H0z"/></svg>`;
}

function skull(): string {
	return `<path fill="${paper}" d="M-61-12Q-66-68 0-68T61-12L55 14 37 23 33 52Q0 70-33 52L-37 23-55 14Z"/>
 <g fill="${ink}" stroke="none"><ellipse cx="-26" cy="-9" rx="18" ry="22"/><ellipse cx="26" cy="-9" rx="18" ry="22"/><path d="M0 4l-9 15H9z"/></g>
 <path d="M-33 26Q0 40 33 26M-19 33v17M-6 35v18M6 35v18M19 33v17" fill="none"/>`;
}
export function auditor(): string {
	const cabinets = Array.from(
		{ length: 3 },
		(_, i) =>
			`<g transform="translate(0 ${i * 67})"><path fill="#1f433e" d="M0 0h130v63H0z"/><path fill="${teal}" d="M8 6h115v48H8z"/><path fill="${paper}" d="M37 12h56v17H37z"/><path d="M52 42h25"/></g>`,
	).join("");
	const wing = `<path fill="${paper}" d="M361 159Q304 62 125 20q8 39 52 62l-37-8q13 40 78 57l-44-2q25 46 132 47l52 13z"/>
 <path d="M177 82l98 43m-57 6 60 17M182 53q115 43 148 98" stroke-width="4" fill="none"/>`;
	return poster(
		"Auditor Seraphina inspects a giant ledger with a magnifying glass",
		`
 <path fill="${teal}" d="M0 0h800v232H0z"/><path fill="${gold}" d="M96 232L280 0h240l184 232z"/>
 <path fill="${red}" stroke="none" d="M400 210L279 0h54zM400 210L446 0h52zM400 210L200 0h-70zM400 210L600 0h70z"/>
 <g transform="translate(-16 10)">${cabinets}</g><g transform="translate(686 10)">${cabinets}</g>
 ${wing}<g transform="translate(800 0) scale(-1 1)">${wing}</g>
 <path fill="${ink}" d="M272 217q10-96 128-96t128 96z"/>
 <ellipse cx="400" cy="21" rx="94" ry="13" fill="${gold}"/><ellipse cx="400" cy="21" rx="67" ry="5" fill="#ec762d" stroke-width="2"/>
 <g transform="translate(400 102) rotate(-6)">${skull()}<path d="M-50-33l38 15m62-15L12-18" stroke-width="9"/>
 <path d="M-43-3h-7m70 0h10" stroke="${gold}"/>
 <path d="M58 14l57 56" stroke-width="18"/><circle r="39" cx="31" cy="-11" fill="#7bcabb" fill-opacity=".4" stroke-width="9"/><path d="M9-20q4-13 21-14" fill="none" stroke="white"/></g>
 <path fill="#84341e" d="M0 190h800v42H0z"/>
 <path d="M214 149l186 28 186-28-19 82H233z" fill="${red}"/>
 <path fill="${paper}" d="M230 136q109-5 170 35 61-40 170-35l-16 68q-90-6-154 21-64-27-154-21z"/>
 <path d="M400 171v54m-146-67q72 0 115 18m-110 3q64 0 109 16m178-37q-72 0-115 18m110 3q-64 0-109 16" fill="none" stroke-width="4"/>
 <path fill="${gold}" d="M471 160l22-5-2 70-12-9-11 14z"/>
 <path fill="${paper}" d="M29 146h132l15 66H17zM29 165h130m-135 17h146m-149 14h149"/>
 <path fill="${red}" d="M654 213v-21h23v-12q-30-32 12-34 42 2 12 34v12h23v21z"/>`,
	);
}

function director(x: number, flip: number, hat: string): string {
	return `<g transform="translate(${x} 106) scale(${flip} 1)">
 <path fill="${ink}" d="M-132 142Q-127 33-14 29 63 19 96 134z"/>
 <path fill="${paper}" d="M-52 37L7 126l37-84z"/><path fill="${hat}" d="M-17 50H25L15 72l14 51H-9L-1 72z"/>
 <g transform="rotate(11)">${skull()}
 <path fill="${hat}" d="M-63-26l8-42q28-18 98-11l18 35z"/><path fill="${ink}" d="M-63-26Q2-67 89-41L58-24z"/>
 <path stroke-width="6" stroke="${paper}" d="M-23-7h7m47 0h7"/></g></g>`;
}
export function boardroom(ending: Ending | null): string {
	const day = ending === "reform",
		publicFloor = ending === "disclose",
		sealed = ending === "preserve";
	const city = Array.from({ length: 16 }, (_, i) => {
		const y = 48 + ((i * 39) % 73);
		return `<g transform="translate(${i * 52 - 16} ${y})"><path fill="#20504b" d="M0 150V0h47v150z"/><path d="M11 13h26M11 30h26M11 47h26M11 64h26" stroke="${day ? paper : gold}" stroke-dasharray="5 6"/></g>`;
	}).join("");
	const emblem = day
		? `<path fill="${gold}" d="M346 137q26-23 24-53-1-35 30-35 31 0 30 35-2 30 24 53z"/><circle cx="400" cy="44" r="8" fill="${gold}"/><path d="M388 138q12 28 24 0M338 73l-19-10m27-9-12-20m128 39 19-10m-27-9 12-20" fill="none"/>`
		: publicFloor
			? `<path fill="${paper}" d="M323 35l137-16 17 111-137 18z"/><text transform="rotate(-7 397 95)" x="397" y="115" text-anchor="middle" font-size="88" font-family="Anton,sans-serif" fill="${red}" stroke="none">B4</text><path d="M311 65l-34-9m36 34-41 10m211-35 34-9m-32 34 41 10" stroke="${paper}"/>`
			: sealed
				? `<path fill="${ink}" d="M297 0h206v149H297z"/><path fill="${red}" d="M297 29h206v24H297zM387 0h26v149h-26z"/><path d="M368 78V60a32 32 0 0 1 64 0v18" fill="none" stroke="${paper}" stroke-width="11"/><rect x="351" y="73" width="98" height="68" fill="${gold}"/><path d="M400 96v22" stroke-width="12"/>`
				: `<circle cx="400" cy="85" r="69" fill="${gold}"/><g transform="translate(400 88) scale(.78)">${skull()}</g>`;
	return poster(
		"The executive boardroom overlooking the department",
		`
 <path fill="${day ? "#ffd379" : publicFloor ? "#438e88" : "#d75f39"}" d="M0 0h800v232H0z"/>
 <circle fill="${paper}" cx="${day ? 316 : 516}" cy="57" r="44" stroke="none"/>${city}
 <path d="M0 7h800M0 151h800M232 0v159M568 0v159" stroke-width="14"/>
 ${emblem}${director(118, 1, red)}${director(682, -1, teal)}
 <path fill="#a54126" d="M230 157h340l120 75H110z"/><path fill="#f5b04b" d="M237 164h326l61 47H175z"/>
 <path fill="${paper}" d="M360 174h81l22 35H338zM261 178l59 5-14 21-69-6z"/><path d="M373 184h55m-62 12h69" stroke-width="3"/>
 <path fill="${red}" d="M476 201v-15h15v-8q-18-25 10-26 28 1 10 26v8h15v15z"/>
 <g fill="${ink}"><path d="M245 181l-9-61m317 61 11-61" stroke-width="8"/><rect x="224" y="96" width="25" height="41" rx="12"/><rect x="551" y="96" width="25" height="41" rx="12"/></g>
 <path d="M230 107h12m-12 9h12m-12 9h12m315-18h12m-12 9h12m-12 9h12" stroke="${paper}" stroke-width="3"/>`,
	);
}
