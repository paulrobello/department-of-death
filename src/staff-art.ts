const ink = "#171716";

const speckle =
	'<path fill="#171716" opacity=".18" d="M7 12h2v2H7zm11-5h2v2h-2zm18 6h2v2h-2zm29-6h2v2h-2zm18 8h2v2h-2zM12 88h2v2h-2zm28 4h2v2h-2zm35-7h2v2h-2zM88 72h2v2h-2z"/>';

const frame = (name: string, art: string, bg: string): string =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${name} personnel portrait" preserveAspectRatio="xMidYMid meet"><rect width="100" height="100" rx="3" fill="${bg}"/><path fill="#fff1c7" d="M8 8h84v84H8z"/><path fill="${bg}" d="M8 8h84v12H8z"/><path fill="${ink}" opacity=".16" d="M8 20h84v2H8z"/>${speckle}<path fill="none" stroke="${ink}" stroke-width="4" d="M8 8h84v84H8z"/>${art}<path fill="${ink}" d="M13 13h17v3H13zm57 0h17v3H70z"/></svg>`;

const portraits: Record<string, string> = {
	scout: frame(
		"Scout, field correspondent",
		`<path fill="#22584e" stroke="${ink}" stroke-width="4" d="M15 91Q15 66 50 68T85 91Z"/><path fill="#ffe4b3" stroke="${ink}" stroke-width="4" d="M27 32h48v26Q49 89 27 58Z"/><path fill="#bc3826" stroke="${ink}" stroke-width="4" d="M15 41l9-6L34 14l19 6 16-6 10 20 11 7Z"/><path fill="${ink}" d="M27 34h50l-7-8H32Z"/><circle cx="39" cy="51" r="8" fill="#fff3d2" stroke="${ink}" stroke-width="3"/><circle cx="61" cy="51" r="8" fill="#fff3d2" stroke="${ink}" stroke-width="3"/><path d="M47 51h6M37 50v4M59 50v4M49 65h9" stroke="${ink}" stroke-width="3"/><path fill="#ffd062" d="M34 70l18 9 18-9-9 18H42Z"/>`,
		"#ffcd4a",
	),
	mabel: frame(
		"Mabel, relief clerk",
		`<path fill="#b93b2b" stroke="${ink}" stroke-width="3.5" d="M29 40Q17 25 28 17Q38 7 53 14Q69 6 78 22Q86 38 73 46L66 42H34Z"/><path fill="#f4d9aa" stroke="${ink}" stroke-width="3.5" d="M28 40Q24 21 47 18Q72 17 73 42L66 61Q51 72 35 60Z"/><path fill="#d58d57" stroke="${ink}" stroke-width="3" d="M35 60Q49 73 66 61L71 89H26Z"/><path fill="#f4d9aa" stroke="${ink}" stroke-width="3" d="M37 41Q42 35 47 41Q42 47 37 41ZM56 41Q62 35 67 41Q62 47 56 41Z"/><path fill="none" stroke="${ink}" stroke-width="2.5" d="M47 52q6 4 12 0M43 47h9M56 47h11M52 47v5"/><path fill="#171716" d="M27 31Q31 17 48 16L43 25L34 32zM65 29q8-7 10 5l-5 7z"/><path fill="#d94835" stroke="${ink}" stroke-width="2.5" d="M31 74h39l10 18H21Z"/><path fill="none" stroke="#fff1c7" stroke-width="2" d="M49 78v12M59 78v12"/><path fill="#ffdb52" stroke="${ink}" stroke-width="2" d="M73 69q8-8 13 1v20H73z"/><path fill="none" stroke="${ink}" stroke-width="2" d="M77 78h6M80 75v12"/>`,
		"#35a9a5",
	),
	brenda: frame(
		"Brenda, deceased accountant",
		`<path fill="#d94a35" stroke="${ink}" stroke-width="3.5" d="M24 35Q17 19 29 14H76Q84 24 76 39Z"/><path fill="#f4d9aa" stroke="${ink}" stroke-width="3.5" d="M30 37Q29 19 49 18Q70 18 70 39L64 60Q51 71 37 60Z"/><path fill="#f4d9aa" stroke="${ink}" stroke-width="3" d="M37 59Q50 73 65 59L70 91H27Z"/><path fill="${ink}" d="M37 36q3-10 8-1v7q-5 5-8 0zm19 0q3-10 8-1v7q-5 5-8 0z"/><path fill="none" stroke="${ink}" stroke-width="2.5" d="M43 50h15M47 57h7"/><path fill="#fff1c7" stroke="${ink}" stroke-width="2.5" d="M31 11h45l-4 16H27Z"/><path fill="none" stroke="${ink}" stroke-width="2" d="M38 17h31M34 22h34"/><path fill="#ffdb52" stroke="${ink}" stroke-width="2.5" d="M55 64l5-16 4 1-5 17zM40 75h23v11H40z"/><path fill="none" stroke="${ink}" stroke-width="2" d="M44 79h15M44 83h11"/><path fill="#d94a35" stroke="${ink}" stroke-width="3" d="M25 75h50l8 17H17Z"/>`,
		"#e8bd48",
	),
	kevin: frame(
		"Kevin, teal poltergeist",
		`<path fill="#42aaa2" stroke="${ink}" stroke-width="3.5" d="M25 89Q19 65 28 47Q23 21 48 16Q75 14 75 44Q84 66 76 91L65 83L53 92L42 83Z"/><path fill="#fff1c7" stroke="${ink}" stroke-width="3" d="M34 43Q37 31 47 36Q43 48 34 43ZM56 38Q64 31 68 43Q60 48 56 38Z"/><path fill="${ink}" d="M39 40l3 4-6 1zm24 0 4 4-6 1z"/><path fill="none" stroke="${ink}" stroke-width="2.5" d="M44 57q7 6 14 0M51 49v7"/><path fill="#d94a35" stroke="${ink}" stroke-width="3" d="M43 65h18l-2 11H41Z"/><path fill="#fff1c7" d="M47 67h4v8h-4zm7 0h4v8h-4z"/><path fill="#d94a35" stroke="${ink}" stroke-width="3" d="M28 74h45l10 18H18Z"/><path fill="none" stroke="${ink}" stroke-width="2.5" d="M50 76v14M38 80l7 4M63 80l-7 4"/>`,
		"#e8bd48",
	),
	dave: frame(
		"Dave, junior clerk",
		`<path fill="#171716" stroke="${ink}" stroke-width="3.5" d="M28 40Q21 17 47 15Q73 13 75 39L67 29Q48 38 28 40Z"/><path fill="#f4d9aa" stroke="${ink}" stroke-width="3.5" d="M29 39Q28 21 49 20Q71 20 71 42L64 61Q51 69 36 59Z"/><path fill="#d58d57" stroke="${ink}" stroke-width="3" d="M36 59Q51 72 65 59L72 91H28Z"/><path fill="#171716" d="M38 39q4-5 8 0M56 39q4-5 8 0"/><circle fill="#42aaa2" stroke="${ink}" stroke-width="2" cx="40" cy="48" r="2"/><circle fill="#42aaa2" stroke="${ink}" stroke-width="2" cx="62" cy="47" r="2"/><path fill="none" stroke="${ink}" stroke-width="2.5" d="M48 51q5 3 10 0M46 57q4 3 9 0"/><path fill="#35a9a5" stroke="${ink}" stroke-width="2" d="M30 54l-5 7 5 2zM70 53l6 7-5 3z"/><path fill="#d94a35" stroke="${ink}" stroke-width="3" d="M25 74h52l8 18H17Z"/><path fill="#fff1c7" stroke="${ink}" stroke-width="2" d="M45 70h12l-2 21h-8z"/><path fill="#d94a35" stroke="${ink}" stroke-width="2" d="M49 75h7l-4 7z"/><path fill="#42aaa2" stroke="${ink}" stroke-width="2" d="M30 40l-2 8 5 1zM72 40l2 8-5 1z"/>`,
		"#d94a35",
	),
};

export function staffPortrait(id: string): string {
	return portraits[id.toLowerCase()] ?? portraits.dave;
}
