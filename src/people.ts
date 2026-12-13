const ink = "#191716";
const paper = "#fff0c3";
const red = "#d63724";
const teal = "#207770";

function shape(d: string, fill = ink, width = 2.4): string {
	return `<path d="${d}" fill="${fill}" stroke-width="${width}"/>`;
}

function print(d: string, fill = ink): string {
	return shape(d, fill, 0);
}

function stroke(d: string, width = 2): string {
	return shape(d, "none", width);
}

// Short dashes with round ends keep the halftone local to each SVG.
const dots = `<path stroke-dasharray=".1 4.4" stroke-linecap="round" stroke-width="1.5" opacity=".72" transform="rotate(32 50 50)" d="${Array.from({ length: 34 }, (_, i) => `M-22 ${i * 4.5 - 24}h146`).join("")}"/>`;

interface Hair {
	back?: string;
	front: string;
	highlight: string;
	trim?: string;
}

const women: Hair[] = [
	{
		// Flipped bob
		back: "M25 78Q9 79 6 61Q22 69 15 39Q11 8 49 8Q84 6 84 42Q81 68 95 60Q92 82 69 77Z",
		front: "M19 51Q5 9 46 7Q83 3 84 43Q75 39 70 24Q57 37 30 35L26 51Z",
		highlight: "M22 32Q23 13 46 12Q30 17 22 32M27 32Q32 19 47 16Z",
	},
	{
		// Bouffant and ribbon
		back: "M19 61C2 50 7 28 19 26C9 4 41-1 57 7C78-1 97 22 80 35L75 63Z",
		front: "M23 53Q7 23 39 15Q83 8 81 42Q64 38 52 22Q46 37 30 39Z",
		highlight: "M27 15Q34 6 49 11Q39 10 27 15M62 11Q73 9 78 17Z",
		trim: "M14 33Q20 16 44 13Q24 19 19 36ZM15 30L4 24L6 39L16 35L20 46L27 31Z",
	},
	{
		// Curly halo
		back: "M23 77Q6 78 11 60Q-2 48 10 36Q3 20 20 19Q22 3 39 9Q49-2 62 8Q78 3 80 17Q97 17 90 34Q103 43 91 57Q97 74 78 77Q70 88 59 79L37 80Q29 87 23 77Z",
		front:
			"M18 47Q11 17 32 15Q56 2 70 16Q91 23 81 42Q71 41 72 31Q59 36 56 26Q49 35 39 29Q40 38 29 37L26 50Z",
		highlight:
			"M16 30Q12 21 24 23Q18 24 16 30M27 18Q28 10 37 13Q30 13 27 18M44 11Q52 3 58 13Q51 8 44 11",
	},
	{
		// Side chignon
		back: "M35 54C19 77-5 60 9 40Q2 22 22 18Q39-3 68 14L77 34Z",
		front: "M24 52Q9 22 41 12Q76 1 82 40Q71 32 61 20Q52 31 30 36Z",
		highlight: "M17 39Q14 25 31 21Q19 28 17 39M25 31Q36 16 53 16Q40 19 25 31",
		trim: "M13 40L17 33L23 39L19 46Z",
	},
	{
		// Wide brim
		back: "M23 74Q5 65 18 39L30 30L78 28Q92 58 81 78Z",
		front:
			"M6 39Q8 32 25 27L29 10L64 5L73 19Q92 18 94 24Q91 29 55 32Q16 42 6 39Z",
		highlight: "M11 37L47 28L27 35ZM34 13L46 10L33 18Z",
		trim: "M25 27L27 20L69 13L73 19Z",
	},
	{
		// Loose waves
		back: "M32 79Q4 84 12 65Q1 54 14 41Q7 23 29 13Q54-2 76 19Q94 29 85 48Q99 65 88 73Q92 88 63 81Z",
		front: "M23 52C6 23 25 9 47 11C65-1 88 17 80 38Q68 39 56 21Q53 32 30 37Z",
		highlight:
			"M17 43Q13 25 36 18Q21 25 17 43M57 14Q72 13 76 29Q70 18 57 14M16 60Q9 50 18 47Z",
	},
	{
		// Ponytail
		back: "M26 26Q4 13 6 46Q8 70 0 68Q24 74 21 42L34 38Z",
		front: "M24 49Q4 29 30 12Q63-4 81 28L71 21Q67 34 49 31L54 22Q44 32 31 34Z",
		highlight: "M24 28Q27 15 49 13Q32 17 24 28M9 46Q7 28 15 32Z",
		trim: "M15 25L20 18L27 23L22 35Z",
	},
	{
		// Pageboy
		back: "M10 70L16 30Q20 7 51 6Q81 7 84 29L91 72L68 73L26 72Z",
		front: "M17 48L17 30Q19 7 49 7Q81 7 83 33L61 32L57 24L56 32L30 33L26 50Z",
		highlight: "M24 29Q24 15 39 13L30 22L28 29ZM32 28L37 18L35 28Z",
	},
];

const men: Hair[] = [
	{
		// Pompadour
		front: "M22 51C8 40 9 11 31 15C48 18 74-13 86 14Q94 35 59 29L34 25L28 49Z",
		highlight: "M29 20Q39 25 63 12Q51 24 29 20M47 22Q80 3 80 17Q76 11 47 22",
	},
	{
		// Receding
		front: "M24 52L11 40L22 24L32 28L29 49Z",
		highlight: "M17 39L22 30L22 35Z",
	},
	{
		// Flattop
		front: "M21 50L12 11L79 7L83 25L34 23L29 49Z",
		highlight: "M20 32L17 15L64 11L23 18Z",
	},
	{
		// Trilby
		front:
			"M9 37L19 28L23 7L44 11L69 5L78 22L95 28L93 32L28 36L27 49L20 44L19 37Z",
		highlight: "M26 17L27 11L43 14ZM13 34L38 29L31 33Z",
		trim: "M19 28L21 20L75 16L78 23Z",
	},
	{
		// Flyaways
		front:
			"M22 51L7 34L16 35L8 21L24 23L18 6L38 13L47 3L54 11L74 5L72 14L90 13L76 29L65 23L52 31L48 22L32 30L27 48Z",
		highlight: "M24 29L15 26L26 26ZM31 21L25 13L36 18Z",
	},
	{
		// Newsboy cap
		front:
			"M23 47L11 33Q4 18 35 11L48 7Q75 6 83 22L96 27L90 32L68 30L32 31L27 48Z",
		highlight: "M15 28Q14 19 34 15L21 22ZM42 24L51 10L47 23Z",
		trim: "M12 32L81 21L96 27L70 29L17 37Z",
	},
	{
		// Curls
		front:
			"M23 50Q7 43 15 32Q4 17 23 14Q26 3 42 9Q53-2 65 10Q83 4 85 20Q87 34 71 30Q66 35 57 27Q46 34 40 26Q40 36 30 36L28 49Z",
		highlight:
			"M19 28Q12 19 27 18Q19 20 19 28M30 16Q36 8 43 15Q36 12 30 16M47 12Q54 4 61 13Z",
	},
	{
		// Slick side part
		front:
			"M24 51L13 26L22 14L32 17Q56-3 82 14L84 23L65 21L77 28Q50 28 36 22L30 47Z",
		highlight: "M33 20L52 10L40 20ZM18 27L27 20L21 29L24 40Z",
	},
];

const faces = [
	"M24 47C15 4 77 1 78 39L82 65Q80 78 56 78L38 73L28 60",
	"M23 47Q16 12 49 12Q80 11 79 42Q94 76 57 79Q32 79 26 59",
	"M24 47L22 27Q28 9 54 12Q78 11 78 35L74 62L57 81L46 78L28 60",
	"M25 47Q15 12 52 12Q81 10 79 41L86 69L79 79L43 79L28 60",
	"M23 47C17 1 79 2 78 43L80 54L69 72Q52 88 35 69L28 59",
];
const noses = [
	"M54 43L62 56L52 57",
	"M54 43L55 52Q66 58 53 58",
	"M54 48L64 55L54 55",
	"M55 48L51 56L58 57",
];
const expressions = [
	print("M40 61Q54 67 72 59Q65 82 40 61Z") +
		print("M46 64Q58 67 69 62L66 66Q55 70 46 64", paper),
	stroke("M44 64Q57 74 69 63M67 61L71 64"),
	print("M45 69Q54 61 66 66L64 69Q54 66 45 69"),
	shape("M50 67Q55 58 61 66Q63 74 55 73Q49 73 50 67Z", ink, 1),
	stroke("M46 66L66 64M52 70L59 70"),
	print("M42 62L66 65Q48 81 42 62Z") + print("M45 64L61 66L48 67Z", paper),
];
const frames = [
	stroke(
		"M30 39L52 40L50 54L32 53ZM58 40L79 37L79 52L60 54ZM52 44H58M31 43L22 40",
		3,
	),
	stroke(
		"M51 46A10 10 0 1 1 31 46A10 10 0 1 1 51 46M78 45A10 10 0 1 1 58 45A10 10 0 1 1 78 45M51 44H58M31 44L21 41",
		2.5,
	),
	stroke(
		"M26 36L51 41Q54 54 41 54Q32 54 26 36ZM58 41L84 34Q78 53 68 53Q57 53 58 41ZM51 44H58",
		3,
	),
];

function eyes(female: boolean, mood: number, glasses: number): string {
	const brow = [
		"M33 37Q40 29 48 36Q40 34 33 39ZM61 34Q72 27 77 36Q71 32 61 37Z",
		"M33 33L48 36L48 39L33 36ZM62 36L75 31L76 34L62 39Z",
		"M33 36L46 31L47 35L33 39ZM61 32L76 34L77 38L61 35Z",
	][mood % 3];
	const lids = female ? print("M31 41L41 43L36 45ZM75 40L66 43L71 45Z") : "";
	const pupils =
		mood === 5
			? stroke("M35 47Q41 39 47 47M62 46Q67 38 73 46", 2.6)
			: '<ellipse cx="42" cy="46" rx="2.3" ry="4" stroke="none"/><ellipse cx="68" cy="45" rx="2.3" ry="4" stroke="none"/>';
	return print(brow) + lids + pupils + (frames[glasses] ?? "");
}

function outfit(style: number, color: string, skin: string): string {
	const jacket = shape("M-2 105Q7 85 35 81L62 80Q90 85 101 104Z", color);
	const neck =
		shape("M35 65L33 84L51 98L63 84L62 66Z", skin) +
		print("M34 70L61 72L61 85Z");
	const collar = [
		shape("M31 80L50 92L65 80L71 104H30Z", paper) +
			print("M50 91L57 95L54 99L57 105H44L48 98L45 95Z"),
		shape("M29 80L49 93Q25 107 29 80ZM65 80L51 93Q74 103 65 80Z", paper),
		shape("M28 78L50 88L68 79L66 93L51 98L28 91Z", color) +
			print("M30 84L49 91L64 86L50 94Z", paper),
		shape("M29 81L49 90L68 80L58 104H39Z", paper) +
			shape("M36 87L49 92L62 87V99L49 95L36 99Z", red, 1.8),
	];
	return jacket + neck + collar[style];
}

export function humanPortrait(name: string, female: boolean): string {
	let seed = 2166136261;
	for (const letter of name)
		seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619);
	function pick(count: number): number {
		seed ^= seed << 13;
		seed ^= seed >>> 17;
		seed ^= seed << 5;
		return (seed >>> 0) % count;
	}
	const styles = female ? women : men;
	const style = styles[pick(styles.length)];
	const skin = [
		"#ffdfa4",
		"#ebac70",
		"#bc7448",
		"#ffd296",
		"#a96445",
		"#f4bf82",
	][pick(6)];
	const older = pick(5) === 0;
	const hair = older
		? "#b9b5a0"
		: [ink, ink, "#783629", "#a64624", "#623724", "#d98f33"][pick(6)];
	const accent = [red, teal, "#edaa31"][pick(3)];
	const clothes = outfit(
		female ? 1 + pick(2) : [0, 2, 3][pick(3)],
		[ink, teal, "#923528", ink][pick(4)],
		skin,
	);
	const face =
		shape(`${faces[pick(faces.length)]}C11 68 9 40 24 47Z`, skin) +
		stroke("M18 51Q21 48 24 55", 1.6);
	const mood = pick(expressions.length);
	const lipstick =
		female && (mood === 1 || mood === 4)
			? print("M44 64Q51 60 55 63Q59 60 67 64Q55 76 44 64Z", "#b72d20")
			: "";
	const specs = pick(8);
	const features =
		eyes(female, mood, specs) +
		stroke(noses[pick(noses.length)]) +
		lipstick +
		expressions[mood];
	const age = older
		? stroke("M32 53L36 56M75 52L72 55M41 58L37 64M69 57L73 62", 1.4)
		: pick(4) === 0
			? stroke("M33 56h2M36 59h2M39 55h2M66 55h2M70 58h2M73 54h2", 1.8)
			: "";
	const accessories = female
		? [
				shape("M20 61L24 57L28 61L24 72Z", accent, 1.6),
				'<circle cx="24" cy="61" r="4" stroke-width="2" fill="#fff0c3"/>',
				stroke("M23 60C14 76 36 73 25 60", 2.5),
			][pick(3)]
		: ([
				shape(
					"M55 60Q60 56 68 61Q74 64 78 58Q77 71 55 64Q35 73 31 60Q39 65 44 61Q50 57 55 60Z",
					hair,
					1.5,
				),
				shape("M30 55Q42 75 55 74Q73 74 76 59L77 74L58 87L40 80Z", hair, 2),
				shape("M47 72Q56 77 65 71L59 85L51 85Z", hair, 1.6),
			][pick(8)] ?? "");

	const front =
		shape(style.front, hair) +
		print(style.highlight, paper) +
		(style.trim ? shape(style.trim, accent, 1.6) : "");
	const flip = pick(2) ? "translate(100 0) scale(-1 1)" : "";
	const tilt = pick(19) - 9;
	const scale = [0.9, 0.96, 1, 1.06][pick(4)];
	const pose = `rotate(${tilt} 50 62) translate(50 0) scale(${scale} 1) translate(-50 0)`;
	const rear = style.back
		? `<g transform="${pose}">${shape(style.back, hair)}</g>`
		: "";
	return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" fill="${ink}" stroke="${ink}" stroke-linejoin="round">
    ${dots}<g transform="${flip}">${rear}${clothes}
    <g transform="${pose}">
    ${face}${front}${age}${features}${accessories}
    </g></g></svg>`;
}
