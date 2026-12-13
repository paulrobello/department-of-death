import type { Poster } from "./posters";

const black = "#181915",
	cream = "#fff0c4",
	red = "#c93524",
	gold = "#ffdb62",
	green = "#076461";
const skull = `<path fill="${cream}" d="M-55 14Q-80-59-16-69Q48-81 60-23L55 2L68 14L55 18L54 38Q24 68-22 50L-32 24Z"/>
<path fill="${black}" d="M-55 14L-63-16Q-51-42-23-33L-31-11L-17 14L-34 7L-25 29Z"/>
<path fill="${black}" d="M-12-8Q-2-45 14-10Q4-22-12-8M30-13Q39-47 48-14Q39-26 30-13M20 9L26-4L32 7L26 4Z"/>
<path fill="${black}" d="M-11 12Q21 32 53 15Q45 45 19 42Q2 40-11 12Z"/>
<path fill="${cream}" stroke-width="2" d="M-5 17Q23 31 50 17L45 28Q21 39 3 28ZM7 22L12 31M20 25L22 34M33 24L32 32M43 20L40 30"/>
<path fill="${black}" d="M-62-26Q-44-75 44-57L34-76Q-23-90-55-60Z"/>
<path fill="${gold}" d="M-55-25Q-7-59 72-48L37-58Q-26-69-55-25Z"/>`;
const body = `<path fill="${black}" d="M-100 103L-91 81L-29 44L4 54L41 79L75 102Z"/><path fill="${cream}" d="M-29 40L8 53L30 99L-33 99L-56 63Z"/><path fill="${red}" d="M-24 59L-4 61L-4 72L13 102L-9 102L-15 74Z"/>`;
const clock = `<g transform="translate(53 47) rotate(13)"><path fill="${gold}" d="M-8-39V-50H8V-39Z"/><circle r="39" fill="${red}"/><circle r="31" fill="${cream}"/><path d="M0-26V-22M26 0H22M0 26V22M-26 0H-22M-12-14L0 0L16-5" fill="none"/><circle r="3"/></g>`;
const spirit = `<path fill="${cream}" d="M-42-1Q-43-65 6-69Q63-71 55-5Q53 34 85 23Q70 66 42 48Q36 77 54 85Q19 95 4 72Q-8 95-61 87Q-29 66-40 36Q-60 39-74 4L-69-5Q-50 12-42-1Z"/>
<path fill="${black}" d="M-36-36Q-31-72 8-71Q48-75 56-46L18-53L1-40L-7-51Z"/>
<path fill="${red}" d="M-39-38Q4-55 69-47L44-60Q-1-66-39-38Z"/>
<ellipse cx="-9" cy="-17" rx="5" ry="12"/><ellipse cx="26" cy="-20" rx="5" ry="12"/>
<path d="M-11 5Q11 14 36 0Q23 47-11 5Z" fill="${black}"/><path fill="${red}" d="M-21 34L3 43L26 32V58L3 48L-21 59Z"/>
<path d="M-71 3L-87-77" stroke-width="6"/><path d="M-87-77L-15-82L-80-44Z" fill="${red}"/><path d="M-74-66L-66-59L-53-73" fill="none" stroke="${cream}"/>`;
const mug = `<g transform="translate(36 38)"><path d="M30 15Q73 6 62 37Q59 51 28 49" stroke-width="10" fill="none"/><path fill="${gold}" d="M-27 8Q-20-4 34 7V54Q8 61-27 55Z"/><ellipse cy="9" cx="3" rx="29" ry="5"/><path fill="${red}" d="M-8 24Q-2 15 4 25Q16 10 21 26Q20 33 5 47Q-11 37-8 24Z"/><path d="M-3-3Q13-16-1-24T8-49M13-4Q24-15 14-27" stroke="${cream}" fill="none"/></g>`;
const wings = `<path d="M-15 27Q-58-5-103-42Q-106 5-80 16L-95 14Q-81 42-55 41L-65 46Q-37 67-15 43M45 28Q83 0 100-33Q109 9 84 25L98 22Q75 56 41 45Z" fill="${cream}"/>`;
const art = {
	deadline: [
		gold,
		red,
		["BEAT THE", "DEADLINE"],
		`<g transform="translate(0 -9) rotate(-8)">${body}${skull}</g>${clock}`,
	],
	spirit: [green, cream, ["THAT’S THE", "SPIRIT!"], spirit],
	break: [
		red,
		cream,
		["REST IN", "PIECES"],
		`<g transform="translate(-17 -7) rotate(8)">${body}${skull}</g>${mug}`,
	],
	appeal: [
		"#f3cf83",
		black,
		["GIVE DEATH", "A SECOND", "CHANCE"],
		`${wings}<g transform="scale(.77)">${body}${skull}<ellipse cy="-97" rx="50" ry="9" fill="none" stroke="${red}" stroke-width="8"/></g>`,
	],
} as const;

export function posterArt(id: Exclude<Poster, "team">): string {
	const [bg, fg, lines, character] = art[id];
	const titles = lines
		.map(
			(line, i) =>
				`<text x="120" y="${lines.length === 3 ? 42 + 40 * i : 56 + 55 * i}" text-anchor="middle" fill="${fg}" font-family="Anton,sans-serif" font-size="${lines.length === 3 ? 37 : 50}" textLength="208" lengthAdjust="spacingAndGlyphs">${line}</text>`,
		)
		.join("");
	const rays = Array.from(
		{ length: 19 },
		(_, i) =>
			`<path transform="rotate(${i * 19} 120 234)" d="M117 142l-4-70h16l-6 70Z"/>`,
	).join("");
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 360" preserveAspectRatio="none" aria-hidden="true">
 <rect width="240" height="360" fill="${bg}"/>
 <g class="printed"><g opacity=".25" fill="${fg}">${rays}</g>
 <g transform="rotate(-4 120 74) skewX(-4)">${titles}</g>
 <g transform="translate(119 231)" stroke="${black}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="${black}">${character}</g>
 <path d="M5 337H235" stroke="${black}" stroke-width="5"/>
 <text x="120" y="353" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13" letter-spacing="2" fill="${black}">DEPT. OF DEATH</text></g></svg>`;
}
