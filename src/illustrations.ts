import { lifeArt } from "./life-art";
import { animalPortrait } from "./animals";
import type { Case } from "./contract";
import { femaleNames } from "./names";
import { humanPortrait } from "./people";

const ink = "#161615";
export function portrait(file: Case): string {
	if (file.form) return lifeArt(file.form);
	if (file.animal) return animalPortrait(file.animal);
	if (file.name === "Harold Jenkins") return "";
	if (file.name === "Gary") return '<span class="gary"></span>';
	return humanPortrait(file.name, femaleNames.has(file.name.split(" ")[0]));
}
const ghost =
	'<path fill="#fff6ce" d="M14 91Q8 18 36 12Q79-1 83 51L88 89L73 80L61 93L49 81L32 92L27 82Z"/><ellipse cx="40" cy="42" rx="4" ry="9"/><ellipse cx="62" cy="42" rx="4" ry="9"/><ellipse cx="53" cy="61" rx="6" ry="7"/>';
const cameos = [
	{
		name: "duck",
		left: 45,
		bottom: 43,
		width: 9,
		art: '<path fill="#ffdb52" d="M10 82C5 59 33 60 32 45Q17 12 46 10Q72 3 74 36Q61 46 74 61L94 46Q98 93 57 92Q21 95 10 82Z"/><path fill="#ee5324" d="M35 30Q7 43 4 34Q3 51 39 51Z"/><circle cx="43" cy="26" r="3"/><path d="M23 22L76 11L87 15L24 29ZM34 19L31 3L65 2L72 14ZM36 46Q51 36 65 49L52 56L47 50L37 58L29 51Z"/>',
		end: "translate(54%,-185%) scale(.25)",
	},
	{
		name: "escape",
		left: 48,
		bottom: 62,
		width: 8,
		art: `${ghost}<path fill="#ffe354" d="M17 6H82V17H17Z"/><path d="M25 8L29 14L32 8M68 8L71 14L75 8"/><path fill="none" d="M20 66L1 43M78 66L98 38"/>`,
		end: "translate(-240%,260%) scale(1.4) rotate(30deg)",
	},
	{
		name: "moustache",
		left: 29.8,
		bottom: 49.3,
		width: 9,
		art: '<path d="M4 46Q18 62 32 44Q45 30 51 42Q63 23 73 34Q85 42 96 24Q97 61 55 52Q21 76 4 46Z"/>',
		end: "translate(-30%,180%) rotate(-80deg)",
	},
];
export function coffeeGhost(): void {
	const steam = document.querySelector(".coffee .steam");
	if (
		!steam ||
		steam.querySelector(".coffee-ghost") ||
		matchMedia("(prefers-reduced-motion: reduce)").matches
	)
		return;
	const guest = document.createElementNS("http://www.w3.org/2000/svg", "g");
	guest.classList.add("coffee-ghost");
	guest.innerHTML = `<g transform="translate(43 55) scale(.34)" fill="${ink}" stroke="${ink}" stroke-width="4" stroke-linejoin="round">${ghost}<path fill="#ce2c1d" d="M36 69L49 74L64 69V83L50 78L36 83Z"/></g>`;
	steam.append(guest);
	guest.animate(
		[
			{ opacity: 0, transform: "translateY(6px) scale(.15)" },
			{
				opacity: 0.95,
				transform: "translate(-2px,0) scale(.8) rotate(-7deg)",
				offset: 0.34,
			},
			{
				opacity: 0.8,
				transform: "translate(3px,-10px) scale(1) rotate(5deg)",
				offset: 0.6,
			},
			{
				opacity: 0,
				transform: "translate(-3px,-27px) scale(.8) rotate(-5deg)",
			},
		],
		{ duration: 2800, easing: "ease-in-out" },
	).onfinish = () => guest.remove();
}
export function surprise(index: number): void {
	const stage = document.querySelector(".illustration");
	const gag = cameos[index];
	if (!stage || !gag || matchMedia("(prefers-reduced-motion: reduce)").matches)
		return;
	const guest = document.createElement("div");
	guest.className = `cameo ${gag.name}`;
	guest.setAttribute("aria-hidden", "true");
	guest.style.cssText = `position:absolute;left:${gag.left}%;bottom:${gag.bottom}%;width:${gag.width}%;pointer-events:none`;
	guest.innerHTML = `<svg viewBox="0 0 100 100" fill="${ink}" stroke="${ink}" stroke-width="4" stroke-linejoin="round">${gag.art}</svg>`;
	stage.append(guest);
	guest.animate(
		[
			{ opacity: 0, transform: "scale(.1) translateY(80%)" },
			{ opacity: 1, transform: "scale(1) rotate(-7deg)", offset: 0.18 },
			{ opacity: 1, transform: "translateY(-6%) rotate(6deg)", offset: 0.4 },
			{ opacity: 1, transform: "rotate(-3deg)", offset: 0.6 },
			{ opacity: 0, transform: gag.end },
		],
		{ duration: 3300, easing: "ease-in-out" },
	).onfinish = () => guest.remove();
}

const gear =
	'<path fill-rule="evenodd" d="M-5-26H5L6-21L10-19L16-22L22-16L19-10L21-5L26-4V5L21 6L19 10L22 16L16 22L10 19L6 21L5 26H-5L-6 21L-10 19L-16 22L-22 16L-19 10L-21 6L-26 5V-5L-21-6L-19-10L-22-16L-16-22L-10-19L-6-21ZM-10 0A10 10 0 1 0 10 0A10 10 0 1 0-10 0" />';
const sheet =
	'<path d="M14 46L34 14H91L74 46Z" fill="#ffefc8"/><path d="M39 24H77M35 31H72M30 38H60" />';
const art: Record<string, string> = {
	stamp:
		'<g transform="rotate(9 50 32)"><path fill="#e43b25" d="M40 42L40 27C20 0 79-6 66 22L58 29L57 42L81 42L87 59H10L17 42Z"/><path d="M40 24L47 27L45 42H40ZM11 59H87V63H11Z"/><path stroke="#ffe7b0" d="M38 15Q41 9 51 9M19 53L22 48H42"/></g>',
	copies: `<g transform="translate(-4 -6)"><g transform="translate(1 20)">${sheet}</g><g transform="translate(0 10)">${sheet}</g>${sheet}</g>`,
	gears: `<g transform="translate(32 40) scale(.85)">${gear}</g><g transform="translate(69 23) scale(.75)">${gear}</g>`,
	ghosts:
		'<path fill="#fff0c5" d="M9 62Q8 12 31 26Q50 33 48 61M54 60Q60 10 78 22Q96 29 96 61"/><path fill="#fff0c5" d="M30 62Q33 4 52 4T74 62"/><path stroke-width="5" d="M21 37V44M29 37V44M46 19V28M56 19V28M76 33V40M84 33V40"/>',
	belt: `<g transform="translate(0 -4) scale(.53 .8)">${sheet}</g><g transform="translate(45 -5) scale(.53 .8)">${sheet}</g><rect x="4" y="37" width="92" height="22" rx="11"/><path stroke="#ffecbc" stroke-width="9" d="M17 48H18M38 48H39M60 48H61M81 48H82"/>`,
	megaphone:
		'<path d="M9 26L66 12L72 51L31 45L33 64H21L18 43H9ZM78 15L87 3L89 6ZM82 24L96 18V21ZM83 32L96 36L94 39Z"/>',
	filing:
		'<path d="M16 14L37 4H82V52L65 64H16Z"/><path fill="#ffebbe" d="M16 14H65V64H16Z"/><path d="M16 39H65M34 22H47M34 46H47"/>',
	calendar:
		'<path fill="#ffefc8" d="M15 11H80L88 57L12 63Z"/><path d="M15 11H80V21H15ZM27 5H33V14H27ZM63 5H69V14H63Z"/><path stroke-dasharray="6 10" stroke-width="5" d="M25 31H77M26 42H77M24 53H63"/>',
	office:
		'<path d="M5 24L48 7L91 24ZM14 51H84V57H14ZM7 60H91V63H7ZM46 8V0H63V5H46Z"/><path stroke-width="8" d="M22 26V51M41 26V51M59 26V51M77 26V51"/>',
	vortex:
		'<path fill="none" stroke-width="7" d="M51 33Q54 43 61 35C72 18 40 10 32 30C17 59 71 75 82 41C98 0 28-14 13 25Q4 51 29 63"/>',
};
export function icon(symbol: string): string {
	return `<svg class="symbol" viewBox="0 0 100 68" aria-hidden="true" stroke="currentColor" fill="currentColor" stroke-width="3.7" stroke-linejoin="round">${art[symbol]}</svg>`;
}
