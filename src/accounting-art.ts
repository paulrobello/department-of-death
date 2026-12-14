const ink = "#181817";
const paper = "#fff0c8";
const teal = "#16635b";
const red = "#ca3827";
const gold = "#ffcb4c";

export function accountingArt(filed: boolean): string {
	const celebration = filed
		? `<g fill="${gold}" stroke="${ink}" stroke-width="4"><path d="M118 25l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z"/><path d="M682 25l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z"/></g>`
		: `<g fill="${paper}" stroke="${ink}" stroke-width="4"><circle cx="126" cy="51" r="8"/><circle cx="674" cy="51" r="8"/></g>`;
	return `<svg class="accounting-art" viewBox="0 0 800 210" role="img" aria-label="A skull bookkeeper balances the department accounts" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="accounting-halftone" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="2" r="1.2" fill="${ink}" opacity=".2"/></pattern></defs>
 <rect width="800" height="210" fill="${teal}"/>
 <path fill="${gold}" stroke="${ink}" stroke-width="5" d="M0 0h800v39H0z"/>
 <path fill="${red}" stroke="${ink}" stroke-width="5" d="M0 171h800v39H0z"/>
 ${celebration}
 <g stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
  <path fill="${paper}" d="M65 166V76h82v90zM76 91h60v17H76zm0 28h60v17H76zm0 28h60v11H76z"/>
  <path fill="${paper}" d="M653 166V76h82v90zM664 91h60v17h-60zm0 28h60v17h-60zm0 28h60v11h-60z"/>
  <g fill="${gold}"><ellipse cx="55" cy="161" rx="21" ry="10"/><ellipse cx="744" cy="161" rx="21" ry="10"/><ellipse cx="55" cy="148" rx="21" ry="10"/><ellipse cx="744" cy="148" rx="21" ry="10"/></g>
  <path fill="${ink}" d="M235 205q2-69 65-79h200q63 10 65 79z"/>
  <path fill="${paper}" d="M314 111q-18-17-15-50 4-49 101-49t101 49q3 33-15 50l-10 37q-76 30-152 0z"/>
  <g fill="${ink}" stroke="none"><ellipse cx="355" cy="75" rx="21" ry="25"/><ellipse cx="445" cy="75" rx="21" ry="25"/><path d="M400 81l-11 22h22z"/></g>
  <path fill="none" d="M354 111q46 25 92 0M373 119v27m18-23v29m18-29v29m18-33v27"/>
  <path fill="${red}" d="M296 38q41-35 104-26 63-9 104 26l-13 17H309z"/>
  <path fill="${gold}" d="M282 31q118-25 236 0l-7 16q-111-20-222 0z"/>
  <path fill="${paper}" d="M342 63h-39l-17-12m116 12h39l17-12" fill-opacity=".7"/>
  <path fill="${gold}" d="M257 138h72l-4 38h-72z"/><path fill="${ink}" d="M265 146h55v5h-55zm0 11h55v5h-55z" stroke="none"/>
  <path fill="${paper}" d="M469 138h74l8 38h-78z"/><path fill="${ink}" d="M479 146h54v5h-54zm2 11h54v5h-54z" stroke="none"/>
  <path fill="${gold}" d="M257 161h290v45H257z"/>
  <path fill="${paper}" d="M280 168h104v15H280z"/>
  <path fill="${red}" d="M291 173h82v5h-82z" stroke="none"/>
  <g fill="${paper}"><circle cx="415" cy="174" r="7"/><circle cx="437" cy="174" r="7"/><circle cx="459" cy="174" r="7"/><circle cx="481" cy="174" r="7"/><circle cx="415" cy="193" r="7"/><circle cx="437" cy="193" r="7"/><circle cx="459" cy="193" r="7"/><circle cx="481" cy="193" r="7"/></g>
  <path fill="${ink}" d="M326 151h148v12H326z"/>
  <path fill="${paper}" d="M474 157q52-9 83-45l13 14q-28 43-89 52z"/>
  <path fill="${paper}" d="M548 126q34-20 63-5l-11 15q-28-9-47 6z"/>
  <path fill="${red}" d="M580 120q32-11 49 8l-10 13q-20-18-42-6z"/>
  <path fill="${paper}" d="M536 102q-8-14 4-22l22 17-10 16z"/>
  <path fill="${gold}" d="M580 157q18-20 36 0l-7 7q-11-11-22 0zM608 169q18-20 36 0l-7 7q-11-11-22 0z"/>
  <path fill="${paper}" d="M184 176q52-18 87 0l-9 20H193z"/>
  <path fill="${gold}" d="M205 176q-2-24 18-24t18 24z"/>
  <path fill="${paper}" d="M520 176q44-18 83 0l-9 20H528z"/>
  <path fill="${gold}" d="M547 176q-2-24 18-24t18 24z"/>
 </g>
 <rect width="800" height="210" fill="url(#accounting-halftone)" pointer-events="none"/>
</svg>`;
}
