const ink = "#181817";
const paper = "#fff0c8";
const teal = "#16635b";
const crimson = "#ca3827";
const gold = "#ffcb4c";
const wood = "#70402d";

function poster(body: string, sealed: boolean): string {
	return `<svg class="legal-art" viewBox="0 0 800 200" role="img" aria-label="${sealed ? "The sealed courtroom judgment" : "A skull judge hears ghost witnesses in court"}" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="legal-newsprint" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="2" r="1.2" fill="${ink}" opacity=".2"/></pattern></defs>
 <g stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g>
 <path fill="url(#legal-newsprint)" stroke="none" d="M0 0h800v200H0z"/></svg>`;
}

function ghost(x: number, flip: number, tint: string): string {
	return `<g transform="translate(${x} 94) scale(${flip} 1)">
 <path fill="${tint}" d="M-55 75Q-63 18-49-25-38-59 0-60t49 35q14 43 6 125l-19-14-18 18-18-18-18 18z"/>
 <ellipse cx="-18" cy="-25" rx="9" ry="14" fill="${ink}" stroke="none"/><ellipse cx="18" cy="-25" rx="9" ry="14" fill="${ink}" stroke="none"/>
 <path d="M-12 2q12 9 24 0m-35 22q9 8 18 0m5 0q9 8 18 0" fill="none" stroke-width="3"/>
 <path d="M-44 61q10 8 20 0m48 0q10 8 20 0" fill="none"/>
 </g>`;
}

function scales(): string {
	return `<g transform="translate(245 52)">
 <path stroke="${gold}" stroke-width="8" d="M0 0v103m-19 0h38m-59-92h80" fill="none"/>
 <path d="M-40 13l-21 48h42zm80 0L19 61h42z" stroke="${paper}" fill="none" stroke-width="3"/>
 <path fill="${gold}" d="M-64 61h48q-24 42-48 0zm80 0h48q-24 42-48 0z"/>
 <circle r="9" cy="10" fill="${gold}"/>
 </g>`;
}
export function legalArt(sealed: boolean): string {
	const gavel = `<path d="M515 190h84v10h-84z" fill="${gold}"/>
 <g transform="translate(485 147) rotate(${sealed ? 6 : -51})">
 <rect x="-17" y="-6" width="95" height="13" rx="6" fill="${gold}"/>
 <rect x="51" y="-23" width="42" height="46" fill="${crimson}"/>
 <path fill="${gold}" d="M45-35h54v13H45zm0 57h54v13H45z"/>
 <path stroke="${ink}" d="M59-6h26M59 6h26" />
 <rect x="-12" y="-15" width="29" height="30" rx="8" fill="${paper}"/><path d="M-3-13v17m10-17v17"/>
 </g>${sealed ? '<path stroke="#ffcb4c" stroke-width="6" d="M510 166l-9-12m96 24 16-8m-22-12 9-15"/>' : ""}`;
	const curls = [-1, 1]
		.map(
			(sign) =>
				`<g transform="scale(${sign} 1)">${[-45, -21, 3, 27].map((y) => `<circle cx="64" cy="${y}" r="16" fill="#fff8df"/><path d="M58 ${y}q4-9 12-2" stroke-width="3"/>`).join("")}</g>`,
		)
		.join("");
	return poster(
		`<path fill="${wood}" d="M0 0h800v200H0z"/>
 <path fill="#9b5a35" d="M0 0h800v22H0zM0 178h800v22H0z"/>
 <path d="M38 0v200M126 0v200M214 0v200M586 0v200M674 0v200M762 0v200" stroke="#4b2b24" stroke-width="9"/>
 <path d="M42 32h164m-164 25h164m388-25h164m-164 25h164" stroke="#d28a48" stroke-width="3"/>
 <path fill="${teal}" d="M278 0h244v35H278zM290 35h220v108H290z"/>
 <path fill="${gold}" d="M302 44h196v90H302z"/>
 ${ghost(116, 1, "#7bcabb")}${ghost(684, -1, "#7bcabb")}
 ${scales()}
 <path fill="${crimson}" d="M276 200q4-58 44-73 80-29 160 0 40 15 44 73z"/>
 <path fill="${paper}" d="M329 200q8-55 71-55t71 55z"/>
 <g transform="translate(400 104)">
  <path fill="${paper}" d="M-57-10Q-62-59 0-63t57 53l-7 26-18 8-3 26Q0 64-29 50l-4-26-18-8z"/>
  <g fill="${ink}" stroke="none"><ellipse cx="-24" cy="-14" rx="15" ry="19"/><ellipse cx="24" cy="-14" rx="15" ry="19"/><path d="M0 0l-8 14H8z"/></g>
  <path d="M-30 22q30 16 60 0M-18 31v22M-6 34v21M6 34v21M18 31v22" fill="none"/>
  ${curls}
  <path fill="#fff8df" d="M-64-50Q-75-77-42-78Q-26-104 0-84Q26-104 42-78Q75-77 64-50Q40-57 0-42Q-40-57-64-50Z"/><path d="M-43-67l-4 10m23-17-3 13m70-6 4 10m-23-17 3 13" fill="none"/>
 </g>
 ${gavel}
 <path fill="${gold}" d="M353 177h94l-12 23h-70z"/>`,
		sealed,
	);
}
