const ink = "#181817";
const paper = "#fff0c8";
const teal = "#16635b";
const crimson = "#ca3827";
const gold = "#ffcb4c";

function poster(body: string): string {
	return `<svg class="switchboard-art" viewBox="0 0 800 200" role="img" aria-label="A skeleton telephone operator patches calls through a haunted switchboard" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="switchboard-newsprint" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="2" r="1.15" fill="${ink}" opacity=".2"/></pattern></defs>
 <g stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g>
 <path fill="url(#switchboard-newsprint)" stroke="none" d="M0 0h800v200H0z" opacity=".72"/>
 </svg>`;
}

function ghost(x: number, y: number, flip: number): string {
	return `<g transform="translate(${x} ${y}) scale(${flip} 1)" opacity=".9">
 <path fill="#7bcabb" d="M0-25q-23 1-28 29v45l10-8 9 10 9-10 10 10 10-10 10 8V4Q23-24 0-25z"/>
 <ellipse cx="-9" cy="2" rx="4" ry="7" fill="${ink}" stroke="none"/><ellipse cx="9" cy="2" rx="4" ry="7" fill="${ink}" stroke="none"/>
 <path d="M-7 17q7 5 14 0" fill="none" stroke-width="2"/></g>`;
}

export function switchboardArt(online: boolean): string {
	const lamp = online ? teal : crimson;
	const glow = online ? "#b7eee0" : "#ff8d62";
	const sockets = Array.from({ length: 4 }, (_, row) =>
		Array.from({ length: 5 }, (_, col) => {
			const x = 85 + col * 39;
			const y = 66 + row * 24;
			return `<circle cx="${x}" cy="${y}" r="7" fill="${paper}"/><circle cx="${x}" cy="${y}" r="3" fill="${row === 1 && col === 3 ? lamp : ink}" stroke="none"/>`;
		}).join(""),
	).join("");
	return poster(
		`<path fill="#d77a45" d="M0 0h800v200H0z"/>
 <path fill="${teal}" d="M0 19h800v162H0z"/>
 <path fill="#20504b" d="M25 34h238v137H25zM537 34h238v137H537z"/>
 <path fill="${gold}" d="M37 46h214v113H37zM549 46h214v113H549z"/>
 <path d="M48 56h192M48 151h192M560 56h192M560 151h192" stroke="#b97836" stroke-width="3"/>
 <g>${sockets}</g>
 <g transform="translate(515 0)">${sockets}</g>
 <path fill="${crimson}" d="M27 171h746v29H27z"/><path fill="#713527" d="M27 171h746v8H27z"/>
 <path fill="${paper}" d="M293 200q5-73 43-91 64-28 128 0 38 18 43 91z"/>
 <path fill="${crimson}" d="M304 200q9-56 38-69l-25-13q-20 29-24 82zM496 200q-9-56-38-69l25-13q20 29 24 82z"/>
 <path fill="${paper}" d="M344 109q-9-28-3-63 8-40 59-40t59 40q6 35-3 63l-17 8-4 22q-35 21-70 0l-4-22z"/>
 <g fill="${ink}" stroke="none"><ellipse cx="376" cy="43" rx="13" ry="17"/><ellipse cx="424" cy="43" rx="13" ry="17"/><path d="M400 56l-7 13h14z"/></g>
 <path d="M371 80q29 17 58 0m-42 9v25m13-23v28m13-28v28m13-30v25" fill="none"/>
 <path fill="${gold}" d="M329 15q6-12 27-15h88q21 3 27 15l-20 8q-51-12-102 0z"/>
 <path d="M334 14q-18 2-24 20m156-20q18 2 24 20" fill="none" stroke-width="7"/>
 <path fill="${ink}" d="M306 38h35v49h-35zM459 38h35v49h-35z"/><path stroke-width="8" fill="none" d="M470 80q0 36-34 35"/><rect x="416" y="107" width="25" height="16" rx="8" fill="${crimson}"/>
 <path d="M293 55q-32 22-17 60m231-60q32 22 17 60" fill="none" stroke-width="7"/>
 <path fill="${paper}" d="M276 110h25v17h-25zM499 110h25v17h-25z"/><path fill="${ink}" d="M274 126h30v8h-30zM497 126h30v8h-30z"/>
 <path d="M286 120q-17 5-31 21m248-21q17 5 31 21" fill="none" stroke-width="5"/>
 <path d="M314 142Q244 150 190 103 146 65 108 91q-23 16 6 31 38 19 81 47 53 35 120 16" fill="none" stroke-width="15"/>
 <path d="M486 142q70 8 124-39 44-38 82-12 23 16-6 31-38 19-81 47-53 35-120 16" fill="none" stroke-width="15"/>
 <path d="M314 142Q244 150 190 103 146 65 108 91q-23 16 6 31 38 19 81 47 53 35 120 16" fill="none" stroke="${gold}" stroke-width="9"/>
 <path d="M486 142q70 8 124-39 44-38 82-12 23 16-6 31-38 19-81 47-53 35-120 16" fill="none" stroke="${crimson}" stroke-width="9"/>
 <circle cx="290" cy="151" r="10" fill="${glow}"/><circle cx="510" cy="151" r="10" fill="${glow}"/>
 <path fill="${ink}" d="M352 158h96v42h-96z"/><path fill="${teal}" d="M363 163h74v37h-74z"/>
 <path d="M372 170h56m-56 10h56m-56 10h56" stroke="${paper}" stroke-width="3"/>
 <g><circle cx="58" cy="24" r="10" fill="${lamp}"/><circle cx="742" cy="24" r="10" fill="${lamp}"/><circle cx="58" cy="24" r="4" fill="${glow}" stroke="none"/><circle cx="742" cy="24" r="4" fill="${glow}" stroke="none"/></g>
 ${ghost(276, 48, 1)}${ghost(524, 48, -1)}`,
	);
}
