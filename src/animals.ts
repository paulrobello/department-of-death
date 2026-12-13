export type Animal = "raccoon" | "goose" | "possum" | "frog" | "cat" | "pigeon";

const ink = "#161615";
const paper = "#fff0bf";
const red = "#dc3926";
const teal = "#40877f";
const dots = Array.from(
	{ length: 26 },
	(_, row) => `M${row % 2 ? 1 : 3} ${row * 4}h100`,
).join("");

const portraits: Record<Animal, string> = {
	raccoon: `
		<path d="M4 103L13 88L36 77H66L93 91L98 103" fill="${teal}"/>
		<path d="M21 86L30 83L35 102H25ZM71 81L81 86L77 102H67Z"/>
		<path d="M31 71L51 81L69 70L75 87L57 97L52 89L43 97L29 87Z" fill="${paper}"/>
		<path d="M17 42Q5 29 10 12Q21 10 36 24L62 24Q76 10 88 13Q92 24 83 42L96 53L88 54L97 63L82 65L86 70L56 85L34 79L10 68L16 64L3 60L13 54L5 52Z" fill="#8eafa0"/>
		<path d="M17 20L29 28L19 35ZM81 20L70 29L79 35Z"/>
		<path d="M11 60L25 37L74 34L91 62Q73 77 55 81Q31 77 11 60Z" stroke="none" fill="${paper}"/>
		<path d="M12 56L26 42Q41 39 50 50Q61 37 76 42L90 55L74 65L52 59L29 66Z"/>
		<path d="M26 48L44 51Q42 65 26 48ZM58 50L76 46Q65 64 58 50Z" fill="${paper}" stroke="none"/>
		<path d="M37 52V54M69 49V51" stroke-width="5"/>
		<path d="M44 61Q48 57 59 60Q59 65 52 67Q46 66 44 61Z"/>
		<path d="M52 67V71Q60 75 68 67M52 71L46 73M22 65L8 70M78 65L93 69" fill="none"/>
		<path d="M20 34Q21 8 43 6Q67 1 76 30Z" fill="${red}"/>
		<path d="M16 30Q46 20 79 24L82 37Q52 34 18 43Z" fill="${red}"/>
		<path d="M27 31L28 36M36 29L37 34M46 28V33M56 27V32M66 27V31" stroke-width="2"/>
	`,
	goose: `
		<path d="M11 102Q35 79 23 51C10 10 70 6 70 38L65 48Q70 65 46 65Q42 78 62 102Z" fill="${paper}"/>
		<path d="M47 58Q40 60 34 56Q35 63 46 65Z" stroke="none"/>
		<path d="M55 43Q64 44 69 36Q76 46 95 48Q97 57 80 58Q83 65 59 60L47 51Z" fill="#f28a2d"/>
		<path d="M47 50Q56 57 81 58M72 46L76 48M40 48Q44 45 48 47" fill="none" stroke-width="2.2"/>
		<path d="M36 29L60 37Q50 47 41 40Z" fill="#fff8db"/>
		<ellipse cx="51" cy="37" rx="2.5" ry="3.5"/>
		<path d="M34 27L61 35" stroke-width="5"/>
		<path d="M22 34Q6 27 7 17Q26 2 56 6L57 21Z" fill="${paper}"/>
		<path d="M18 25L58 14L61 21L21 33Z"/>
		<path d="M21 31Q7 31 6 43L14 39L15 46L23 33Z"/>
		<path d="M23 75L51 83L75 103H2Z" fill="${teal}"/>
		<path d="M15 74L39 95L53 81M11 79L39 101L57 85" fill="none" stroke="${paper}" stroke-width="2"/>
		<path d="M22 65L49 72L51 81L21 75ZM49 74L60 69L66 78L56 83L67 94L58 95L54 101L48 83Z" fill="${red}"/>
	`,
	possum: `
		<path d="M3 103L9 90L33 74L60 75L87 103Z"/>
		<path d="M30 74L51 101L65 78Z" fill="${paper}"/>
		<circle cx="65" cy="23" r="15"/><circle cx="65" cy="23" r="9" fill="#ed8a73"/>
		<path d="M8 74L15 63L7 65L17 49L18 33L34 22L32 13L46 20L49 10L57 23Q68 25 71 43L91 54L69 73L47 84L19 79L22 74Z" fill="#909d91"/>
		<path d="M33 44Q40 21 55 34Q67 24 72 43L92 54L68 74L46 81L22 69L31 68L21 55L32 58Z" fill="${paper}" stroke="none"/>
		<circle cx="22" cy="26" r="17"/><path d="M14 34Q4 17 22 15Q33 15 32 27L23 24L23 35Z" fill="#ed8a73"/>
		<ellipse cx="46" cy="44" rx="4" ry="6"/><ellipse cx="64" cy="41" rx="3" ry="5"/>
		<path d="M39 34L46 31M59 30L66 31M47 58L26 48M46 62L22 60M77 48L89 40M80 52L95 47" fill="none" stroke-width="2"/>
		<path d="M42 66L79 61Q53 84 42 66Z"/>
		<path d="M50 66L54 72L57 65L63 70L66 64L71 66L74 63Z" fill="${paper}" stroke="none"/>
		<ellipse cx="88" cy="55" rx="9" ry="7" fill="#ee856b"/>
		<path d="M30 79L49 85L64 76L67 94L50 90L33 97Z" fill="${red}"/>
		<circle cx="49" cy="88" r="5" fill="${red}"/>
	`,
	frog: `
		<path d="M4 103L12 87L33 74H68L90 86L98 103"/>
		<path d="M25 80L36 102H65L77 77Z" fill="${paper}"/>
		<path d="M42 84L58 84L54 92L59 102H41L46 92Z" fill="${red}"/>
		<path d="M27 78L16 88L25 90L20 95L33 103M76 78L86 88L78 90L83 95L69 103" fill="none" stroke="${paper}" stroke-width="2"/>
		<path d="M9 53Q13 46 14 43Q9 18 29 20Q43 20 46 35L56 34Q61 12 78 18Q94 23 86 45C113 72 70 85 49 84Q2 82 6 60Z" fill="#8ab957"/>
		<path d="M12 62Q42 72 88 57Q80 82 49 83Q21 82 12 62Z" fill="#f8d96a" stroke="none"/>
		<path d="M12 59Q40 72 87 56M12 55L10 62M86 52L89 59M44 51L45 53M55 52L56 50" fill="none"/>
		<circle cx="30" cy="36" r="12" fill="${paper}"/><circle cx="72" cy="34" r="12" fill="${paper}"/>
		<ellipse cx="26" cy="37" rx="5" ry="6"/><ellipse cx="68" cy="35" rx="5" ry="6"/>
		<path d="M23 16L34 15L39 2L66 6L66 18L77 24Q45 23 23 16Z"/>
		<path d="M36 13L65 17" stroke="${red}" stroke-width="4"/>
	`,
	cat: `
		<path d="M3 103Q9 85 37 79L63 78Q90 83 98 103"/>
		<path d="M33 72Q31 96 51 96Q69 94 66 72Z" fill="#ed963e"/>
		<path d="M14 38L14 7L39 24L59 22L83 4L84 40L94 60L85 59L90 65L62 81L39 80L12 69L17 65L6 62Z" fill="#ed963e"/>
		<path d="M20 19L31 28L20 34ZM77 16L68 26L78 31Z" fill="#f57961" stroke-width="2"/>
		<path d="M35 23L45 37L43 23L52 35L55 22L61 33L66 17ZM12 52L28 58L10 57ZM89 48L74 56L91 53Z" stroke="none"/>
		<path d="M29 65Q37 55 49 60Q61 52 72 62L61 78L40 79Z" fill="${paper}" stroke="none"/>
		<path d="M12 38L44 42L47 47L52 46L55 41L88 32L81 52Q55 65 52 51H47Q44 65 20 55Z" fill="${red}"/>
		<path d="M22 44L42 46Q36 63 22 44ZM58 45L77 40Q68 59 58 45Z" fill="${paper}" stroke="none"/>
		<path d="M34 47V50M67 44V48" stroke-width="5"/>
		<path d="M44 59L55 58L50 64Z"/>
		<path d="M50 64Q44 71 39 65M50 64Q57 71 62 63M31 63L4 60M31 67L8 73M70 61L96 56M70 65L97 69" fill="none" stroke-width="2"/>
		<g fill="${paper}" stroke-width="2"><circle cx="31" cy="84" r="5"/><circle cx="39" cy="90" r="5"/><circle cx="49" cy="93" r="5"/><circle cx="59" cy="90" r="5"/><circle cx="67" cy="83" r="5"/></g>
	`,
	pigeon: `
		<path d="M19 93Q39 66 28 49Q13 13 49 14Q81 15 77 49L67 60Q64 66 86 89L62 101Z" fill="#849995"/>
		<path d="M31 56L44 64L43 59L56 63L67 55L68 65L78 82L31 90Z" fill="${teal}" stroke="none"/>
		<path d="M32 60L46 69L43 63L55 68L65 61L63 69L70 66L69 74L55 79L42 74L43 79L31 72Z" fill="#504657" stroke="none"/>
		<path d="M65 44Q75 39 81 45L97 52L71 57L62 51Z" fill="#ef9a36"/>
		<path d="M70 50L92 52" fill="none" stroke-width="2"/>
		<circle cx="51" cy="40" r="15" fill="#ef9a36"/><circle cx="51" cy="40" r="11" fill="${paper}" stroke-width="1.8"/><circle cx="55" cy="40" r="4"/>
		<path d="M24 38Q5 35 8 20Q19 4 48 7Q66 7 73 21Z" fill="#417976"/>
		<path d="M19 29L69 13L75 21L24 38Z"/>
		<path d="M56 27Q81 27 87 18L75 20Z"/>
		<path d="M26 24L36 19L42 28L30 32Z" fill="#ffdb55" stroke-width="2"/>
		<path d="M4 103L10 90L30 77L53 89L77 76L98 103Z" fill="#5c938b"/>
		<path d="M28 74L54 87L75 73L84 83L64 98L54 88L42 99L20 82Z" fill="${paper}"/>
		<path d="M46 94L54 87L61 94L58 103H48Z"/>
	`,
};

export function animalPortrait(kind: Animal): string {
	return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
		<path d="${dots}" stroke="${ink}" stroke-width="1.7" stroke-dasharray=".1 3.9" stroke-linecap="round"/>
		<g fill="${ink}" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">${portraits[kind]}</g>
	</svg>`;
}
