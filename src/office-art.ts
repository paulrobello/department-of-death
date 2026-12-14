import type { Decor } from "./decor";
import { newDecor } from "./decor";

const ink = "#191816";
const paper = "#f7edca";
const red = "#c83a2b";
const mustard = "#e4ae32";
const teal = "#145b58";

function reward(id: string): string {
	const common = `stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
	switch (id) {
		case "compass":
			return `<g ${common} class="reward-compass"><circle cx="33" cy="7" r="5" fill="none"/><circle cx="33" cy="30" r="23" fill="${mustard}"/><circle cx="33" cy="30" r="18" fill="${paper}"/><path d="M22 44l6-19 16-10-5 20Z" fill="#125c55"/><path d="M28 25l16-10-5 20Z" fill="${red}"/></g>`;
		case "ledger":
			return `<g ${common} class="reward-ledger"><path d="M10 5h41v43H10Z" fill="#fff2bc"/><path d="M8 4h40v39H8Z" fill="#087169"/><path d="M15 4v39"/><path d="M21 11h21v13H21Z" fill="#ffdb62"/><path d="M26 17h11"/><path d="M30 36v16l5-4 5 4V36Z" fill="#bc3020"/></g>`;
		case "stamp":
			return `<g ${common} class="reward reward-stamp"><path fill="${mustard}" d="M23 31V19C7 0 57-5 48 16l-7 7v8h17l4 12H7l5-12Z"/><path fill="${mustard}" d="M7 43h55v6H7Z"/><path d="M28 16q5-9 13-7M18 39h25" fill="none" stroke="${paper}"/></g>`;
		case "cookie":
			return `<g ${common} class="reward reward-cookie"><path fill="#d98638" d="M9 32q8-25 32-24 13 1 19 13-11 1-13 11 0 13 13 16-17 10-34 1Q7 43 9 32Z"/><path fill="#f7d98b" d="M19 31q8-13 27-11-7 6-7 14t9 11q-13 4-23-1-10-6-6-13Z"/><circle cx="23" cy="27" r="2" fill="${ink}"/><circle cx="35" cy="21" r="2" fill="${ink}"/><circle cx="29" cy="40" r="2" fill="${ink}"/></g>`;
		case "ghost":
			return `<g ${common} class="reward reward-ghost"><path fill="#fff8d8" d="M10 48V22Q11 5 29 5t19 17v26l-8-6-8 7-8-7-7 6Z"/><path fill="${red}" d="M20 8h24v6H20Z"/><path d="M24 25v5M36 25v5" fill="none"/><circle cx="24" cy="26" r="2.4" fill="${ink}" class="blink"/><circle cx="36" cy="26" r="2.4" fill="${ink}" class="blink"/><path d="M27 37q3 3 6 0" fill="none"/></g>`;
		case "clock":
			return `<g ${common} class="reward reward-clock"><circle cx="33" cy="28" r="22" fill="${mustard}"/><circle cx="33" cy="28" r="16" fill="${paper}"/><path d="M33 28V17M33 28l9 5M33 5v-4M6 28H1M60 28h5" fill="none"/><path d="M18 52h30" fill="none"/></g>`;
		case "cup":
			return `<g ${common} class="reward reward-cup"><path fill="#e7dfc0" d="M13 18h39v25q-2 10-19 10T14 43Z"/><path fill="${red}" d="M13 18h39v8H13Z"/><path d="M52 25q20-3 15 12-2 7-15 5" fill="none"/><path d="M22 10q-5-7 1-10M34 10q-5-7 1-10" fill="none"/></g>`;
		case "commendation":
			return `<g ${common} class="reward reward-commendation"><path fill="${red}" d="M18 5h12v22H18zm19 0h12v22H37z"/><circle cx="33" cy="31" r="22" fill="${mustard}"/><path fill="${paper}" d="m33 16 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z"/></g>`;
		case "seal":
			return `<g ${common} class="reward reward-seal"><path fill="${red}" d="M18 12h30v25l-15 15-15-15z"/><circle cx="33" cy="25" r="10" fill="${mustard}"/><path d="M27 25h12M33 19v12" fill="none"/></g>`;
		case "bell":
			return `<g ${common} class="reward reward-bell"><path fill="${mustard}" d="M15 40q2-8 5-11V19q2-14 13-14t13 14v10q3 3 5 11Z"/><path fill="${red}" d="M11 40h44v7H11z"/><circle cx="33" cy="53" r="5" fill="${teal}"/><path d="M33 5V1" fill="none"/></g>`;
		case "lantern":
			return `<g ${common} class="reward reward-lantern"><path fill="${mustard}" d="M20 14h26l-4 34H24z"/><path fill="${paper}" d="M25 20h16v19H25z"/><path d="M24 14q0-10 9-10t9 10M16 48h34M30 48v6h6v-6" fill="none"/></g>`;
		case "pet":
			return `<g ${common} class="reward reward-pet"><g class="reward-pet-halo"><ellipse cx="33" cy="7" rx="15" ry="4" fill="none" stroke="${mustard}" stroke-width="4"/><path d="M20 8q13-5 26 0" fill="none" stroke="${paper}" stroke-width="2"/></g><path d="M17 29 13 14l13 8q7-4 14 0l13-8-4 16v13q-4 9-16 9T17 42Z" fill="${teal}"/><path d="M25 28v2m16-2v2" fill="none" stroke="${paper}" stroke-width="4" stroke-linecap="round"/><path d="M28 38q5 4 10 0M16 39Q4 34 9 25q2-4 8 1" fill="none"/><circle cx="27" cy="29" r="2" fill="${paper}"/><circle cx="39" cy="29" r="2" fill="${paper}"/></g>`;
		case "relic":
			return `<g ${common} class="reward reward-relic"><path d="M20 7h26M20 53h26" fill="none" stroke="${red}" stroke-width="6"/><path d="M23 9q0 11 10 19Q23 36 23 51M43 9q0 11-10 19 10 8 10 23" fill="${paper}" stroke="${red}" stroke-width="4"/><path d="M27 31h12q-2 7-6 10-4-3-6-10Z" fill="${mustard}"/><path d="M32 17v5m0 21v5" fill="none" stroke="${ink}"/><circle cx="33" cy="29" r="3" fill="${teal}"/><path d="m11 17 5 4m34-4-5 4m-34 20 5-4m34 4-5-4" fill="none" stroke="${mustard}"/></g>`;
		case "painting":
			return `<g ${common} class="reward reward-painting"><rect x="6" y="3" width="54" height="57" rx="2" fill="${mustard}"/><rect x="12" y="9" width="42" height="45" fill="#8bc6b0"/><path d="M12 43q15-12 42 0v11H12Z" fill="#397866" stroke="none"/><path d="M23 41q-2-13 7-18l-3-8 9 5 8-5-2 9q7 7 4 17l-6-5-8 4-6-4Z" fill="#fff1c7"/><path d="M29 27q5-5 10 0m-15 5-4-2m27 2 4-2m-14-8v-4" fill="none"/><circle cx="31" cy="30" r="1.5" fill="${ink}"/><circle cx="39" cy="30" r="1.5" fill="${ink}"/><path d="M34 35q2 2 4 0" fill="none"/></g>`;
		default:
			return "";
	}
}

/** Render the private office and its earned reward shelf as responsive inline SVG. */
export function officeArt(
	slots: readonly (string | null)[],
	decor: Decor = newDecor(),
): string {
	const windowFill =
		{
			afterlife: "#de5b36",
			storm: "#334d67",
			city: "#492d55",
			garden: "#3d6b4d",
		}[decor.window] ?? "#de5b36";
	const windowView =
		decor.window === "storm"
			? '<circle cx="104" cy="35" r="25" fill="#d8e9e4"/><path d="M12 36 44 8m-8 51 47-51m-8 76 54-70m-4 93 40-57" stroke="#d8e9e4" stroke-width="4" opacity=".7"/><path d="M8 105q36-20 72 0t72 0v14H8Z" fill="#203c50" stroke="none"/>'
			: decor.window === "city"
				? '<circle cx="112" cy="31" r="18" fill="#ffdc63"/><path fill="#edb84d" stroke="none" d="M14 111V75h15v36H14zm22 0V53h18v58H36zm26 0V69h13v42H62zm21 0V43h19v68H83zm27 0V63h18v48h-18z"/><path d="M14 84h15m7-15h18m8 13h13m8-22h19m8 15h18" stroke="#fff0a0" stroke-width="3"/>'
				: decor.window === "garden"
					? '<circle cx="112" cy="29" r="19" fill="#ffe39a"/><path fill="#b5d76b" stroke="none" d="M8 112q34-42 67 0 33-47 79 0Z"/><path d="M44 112V83m0 7-13-9m13 18 15-13m45 26V78m0 15-13-9m13 16 14-12" stroke="#244d3d" stroke-width="4"/><circle cx="30" cy="89" r="5" fill="#e85b47"/><circle cx="133" cy="91" r="5" fill="#e85b47"/>'
					: "";
	const windowScene =
		decor.window === "afterlife"
			? '<circle cx="100" cy="55" r="35" fill="#ffdc63" stroke="none"/><path fill="#612c34" d="M8 119V86h17V60h19v24h8V48h13V34h8v15h7v47h12V72h18v-9h9v7h8V47h10v-7h6v21h11v58Z"/><path stroke="#fcd571" stroke-width="5" d="M31 70h5m-5 10h5m24-21h3m6 0h3m-12 12h3m6 0h3m-12 12h3m42 3h4m6 0h4m15-17h3m-3 10h3"/>'
			: windowView;
	const lightingWash =
		decor.lighting === "red-alert"
			? '<rect width="800" height="370" fill="#c83a2b" opacity=".12"/>'
			: decor.lighting === "moon-lantern"
				? '<rect width="800" height="370" fill="#385c8e" opacity=".13"/>'
				: decor.lighting === "halo-lamp"
					? '<rect width="800" height="370" fill="#e4ae32" opacity=".1"/>'
					: "";
	const lightingFixture =
		decor.lighting === "fluorescent"
			? ""
			: decor.lighting === "halo-lamp"
				? '<path d="M352 61h96l-10 18h-76z" fill="#fff0c3"/><circle cx="400" cy="72" r="26" fill="#ffe27b" opacity=".22" stroke="none"/>'
				: decor.lighting === "moon-lantern"
					? '<path d="M382 42q18-20 36 0v28h-36z" fill="#e4ae32"/><circle cx="400" cy="57" r="10" fill="#fff0c3"/><path d="M376 70h48M400 42V28" fill="none"/>'
					: '<path d="M365 52h70v12h-70z" fill="#c83a2b"/><circle cx="400" cy="58" r="9" fill="#ffdb62" stroke="none"/>';
	const defaultFurniture =
		'<path d="M210 370v-47h370v47" fill="#291f1c"/><path d="M261 370v-24q0-21 21-21h228q21 0 21 21v24" fill="#c43722"/><path d="M277 367v-21q0-7 9-7h220q10 0 10 7v21" fill="none" stroke="#ff9050"/><path d="M12 322h183v43H12ZM598 322h190v43H598Z" fill="#aa5831"/><path d="M66 336h66v11H66ZM660 336h66v11h-66Z" fill="#e8b452"/>';
	const furnitureMarkup =
		decor.furniture === "velvet-sofa"
			? '<path d="M72 370v-41q0-27 27-27h602q27 0 27 27v41Z" fill="#7c2430"/><path d="M91 328q0-18 22-18h574q22 0 22 18v28H91Z" fill="#a8323b"/><path d="M112 328h576M112 354h576" stroke="#e3a04b" stroke-width="4"/><g fill="#f2c05b" stroke="#191816" stroke-width="2"><circle cx="170" cy="341" r="5"/><circle cx="250" cy="341" r="5"/><circle cx="330" cy="341" r="5"/><circle cx="410" cy="341" r="5"/><circle cx="490" cy="341" r="5"/><circle cx="570" cy="341" r="5"/><circle cx="650" cy="341" r="5"/></g>'
			: decor.furniture === "bone-desk"
				? '<path d="M64 325h672v45H64Z" fill="#e6c88b"/><path d="M92 370v-45m616 45v-45" stroke="#fff0c3" stroke-width="13"/><path d="M312 325q18-35 42 0h92q24-35 42 0" fill="#fff0c3" stroke="#191816" stroke-width="4"/><path d="M393 318h18v-28h-18z" fill="#191816"/><path d="M382 290q20-18 40 0" fill="#c83a2b" stroke="#191816" stroke-width="3"/><path d="M400 278v-8m-10 12-6-7m20 7 6-7" stroke="#e4ae32" stroke-width="3"/>'
				: '<path d="M135 370v-63h530v63Z" fill="#2c2526"/><path d="m150 307 250-55 250 55Z" fill="#4b2929"/><path d="M185 307h430" stroke="#e4ae32" stroke-width="6"/><path d="M400 287v-39" stroke="#fff0c3" stroke-width="5"/><path d="M388 248q12-18 24 0v16h-24z" fill="#e4ae32"/><path d="M335 333q65-66 130 0" fill="none" stroke="#c83a2b" stroke-width="9"/><circle cx="400" cy="315" r="12" fill="#ffe27b"/>';
	const rewards = slots
		.slice(0, 3)
		.map(
			(id, index) =>
				`<g transform="translate(${[137, 399, 661][index]} 177)">${id ? `<g transform="scale(1.48) translate(-33 0)">${reward(id)}</g>` : `<text x="0" y="53" text-anchor="middle" font-size="20" font-weight="900">VACANT</text>`}</g>`,
		)
		.join("");
	return `<svg class="office-art" viewBox="0 0 800 370" role="img" aria-label="A private civil service office with a shelf for earned rewards" xmlns="http://www.w3.org/2000/svg">
<defs>
 <pattern id="office-dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="${ink}" opacity=".14"/></pattern>
 <style>
  .office-art{display:block;width:100%;height:auto;background:${paper};color:${ink}}
  .office-art text{font-family:Anton,sans-serif}
  .reward{transform-box:fill-box;transform-origin:center bottom}
  .reward-ghost{animation:office-float 2.8s ease-in-out infinite}
	  .reward-pet{animation:office-pet-bob 2.2s ease-in-out infinite}
	  .reward-pet-halo{animation:office-halo 1.8s ease-in-out infinite alternate}
  .blink{animation:office-blink 3.4s steps(1,end) infinite}
  @keyframes office-float{50%{transform:translateY(-5px) rotate(-2deg)}}
  @keyframes office-blink{0%,46%,50%,100%{opacity:1}48%{opacity:0}}
  @keyframes office-pet-bob{50%{transform:translateY(-3px)}}
  @keyframes office-halo{to{transform:translateY(-3px) scale(1.08)}}
  @media (prefers-reduced-motion:reduce){.reward-ghost,.reward-pet,.reward-pet-halo,.blink{animation:none}}
 </style>
</defs>
<rect width="800" height="370" fill="#177672"/>
<path fill="#115651" d="M0 0h800v24H0zM0 0l138 370H0zM267 0l190 370H320L160 0"/>
<path fill="#fece65" opacity=".22" d="M622 62h161L520 370H145Z"/>
${lightingWash}
<g stroke="${ink}" stroke-width="4" stroke-linejoin="round">
 <path d="M236 0v23M524 0v23" fill="none"/>
 <path d="M178 21h410l-17 27H194Z" fill="#f3be53"/><path d="M195 32h375l-9 16H204Z" fill="#fff9cd"/>
 <path stroke="#f7e68d" stroke-width="6" d="M214 54h337"/>
 ${lightingFixture}
 <g transform="translate(604 20)">
  <rect x="6" y="6" width="162" height="127" fill="#143d3d"/>
  <rect width="162" height="127" fill="#ffe4a1"/>
  <rect x="8" y="8" width="146" height="111" fill="${windowFill}"/>
  ${windowView}
  ${windowScene}
  <path d="M8 110h146M84 8v111M8 21h146M8 29h146M8 37h146" stroke-width="5"/>
 </g>
 <g transform="translate(31 18) rotate(-4 64 60)">
  <path fill="#153f3c" d="M6 6h126v139H6Z"/><path fill="#ffdf60" d="M0 0h126v139H0Z"/>
  <path fill="#c93b25" d="M7 7h112v77H7Z"/>
  <path d="M46 72V59C15 44 31 12 62 13s46 32 17 46v13Z" fill="#ffe9b6"/>
  <path d="M49 41h1m23 0h1" stroke-width="15" stroke-linecap="round"/><path d="m60 54 3-4 3 4m-10 9v9m10-9v9"/>
  <text text-anchor="middle" x="63" y="109" font-size="23" stroke="none">DIE ONCE.</text><text text-anchor="middle" x="63" y="131" font-size="21" stroke="none">FILE TWICE.</text>
 </g>
 <path fill="#103d3c" d="M163 170h446V97H163Z"/>
 <rect x="181" y="80" width="402" height="66" fill="#ffe7ab"/>
 <path d="M194 91h376v44H194Z" fill="#113f3c"/>
 <text x="382" y="125" fill="#ffe3a1" text-anchor="middle" font-size="32" letter-spacing="4" stroke="none">OFFICE OF THE REAPER</text>
 <path d="M0 230h800v140H0Z" fill="#93472f"/>
 <path d="M0 300h800v70H0Z" fill="#5c3329"/>
 <path d="M0 150h800v139H0Z" fill="#6a3328"/>
 ${[0, 1, 2].map((i) => `<g transform="translate(${12 + i * 262} 159)"><rect width="250" height="120" fill="#f7ca78"/><path d="M0 0h250v119l-12-15V14H12v90L0 119Z" fill="#b36238"/><path d="M12 14h226v90H12Z" fill="#f7d791"/><path d="M14 16h221v11L14 62Z" fill="#d99e58" stroke="none"/><ellipse cx="125" cy="99" rx="62" ry="5" fill="#8d5639" stroke="none"/></g>`).join("")}
 <rect x="0" y="282" width="800" height="15" fill="#f5b74c"/>
 <path d="M0 302h800" stroke-width="8"/>
 <path d="M0 312h800v58H0Z" fill="#7c3c2b"/>
 ${decor.furniture === "filing-cabinet" ? defaultFurniture : furnitureMarkup}
</g>
${rewards}
<rect width="800" height="370" fill="url(#office-dots)" pointer-events="none"/>
</svg>`;
}
