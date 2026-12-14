const ink = "#181817",
	paper = "#ffeab7",
	gold = "#ffcf45",
	red = "#ca4025";
const scenes: Record<string, string> = {
	cemetery: `
 <path fill="#f6ad51" d="M0 0h300v150H0Z"/><circle cx="209" cy="58" r="44" fill="${paper}"/>
 <path fill="#266661" d="M0 48Q85 98 164 68T300 72V150H0Z"/>
 <path fill="${ink}" d="M0 14l20 61 9-54 21 75 8-39 20 66L0 148ZM274 6l-11 70-7-49-14 72 58 10V33l-16 42Z"/>
 <path fill="#155149" stroke="${ink}" stroke-width="4" d="M-5 131Q173 42 305 103V155H0Z"/>
 <g transform="rotate(-7 100 82)" stroke="${ink}" stroke-width="5"><path fill="${paper}" d="M64 122V75a28 28 0 0 1 56 0v47Z"/><path fill="none" d="M76 79h32M81 89h22"/><path fill="${ink}" d="M138 108V79h-10V68h10V55h12v13h10v11h-10v29Z"/></g>
 <path fill="${paper}" stroke="${ink}" stroke-width="3" d="M174 81q-1-44 23-41t19 38l-7-3-6 7-11-6-7 8Z"/><path stroke="${ink}" stroke-width="5" d="M185 53v9m12-9v9"/>
 <path fill="${ink}" d="M0 132q65-32 139-19t161-19v56H0Z"/>
 <path stroke="${ink}" stroke-width="3" fill="none" d="M131 25q11-3 15 5 4-8 14-8m-58-4q6-2 11 4 3-7 10-5"/>
 `,
	hotel: `
 <rect width="300" height="150" fill="#368e89"/><circle cx="62" cy="54" r="39" fill="${gold}"/>
 <path fill="#125050" d="M0 100l46-22 45 27 145-52 64 35v65H0Z"/>
 <g stroke="${ink}" stroke-width="4"><path d="M78 150V41l135-19v128" fill="${paper}"/><path fill="${red}" d="M213 22l36 19v109h-36Z"/><path fill="${ink}" d="M72 45l3-9 139-20 41 20-5 7-39-16Z"/>
 ${[0, 1, 2].map((row) => [0, 1, 2, 3, 4].map((col) => `<rect x="${90 + col * 23}" y="${51 + row * 23 - col * 3}" width="13" height="14" fill="${row === 1 && col === 2 ? red : ink}"/>`).join("")).join("")}
 <path fill="${red}" d="M80 110h135l-17-16H98Z"/><path fill="${ink}" d="M130 111h38v39h-38Z"/>
 <path d="M68 53v94" stroke-width="6"/><path fill="${red}" d="M30 36h48v77H30Z"/></g>
 <text x="54" y="66" fill="${paper}" font-family="Anton" font-size="20" text-anchor="middle">ROOM</text><text x="54" y="102" text-anchor="middle" font-size="39" fill="${gold}" font-family="Anton">13</text>
 <path fill="${ink}" d="M6 150l14-75 10 57 53-15 1 33Zm219 0 36-34 11-64 9 40 12-13 7 71Z"/>
 `,
	station: `
 <rect width="300" height="150" fill="#204a52"/>
 <circle cx="222" cy="64" r="52" fill="${red}"/><circle cx="222" cy="64" r="42" fill="${gold}"/>
 <path fill="${ink}" d="M0 92h181l36 58H0ZM0 0h124l65 28H0Z"/>
 <g stroke="${ink}" stroke-width="6"><path d="M13 12v100M133 25v68M8 70l58-56M90 23l42 41"/>
 <path fill="${paper}" d="M305 40L187 84v32l118 28Z"/><path fill="${red}" d="M295 60L188 91v12l107-6Z"/>
 <path fill="${ink}" d="M230 78l40-12v20l-40 4ZM201 88l16-5v10l-16 2Z"/>
 <circle cx="89" cy="53" r="30" fill="${paper}"/><path d="M89 31v22l-14 12" fill="none" stroke-width="4"/></g>
 <path stroke="${paper}" stroke-width="4" d="M-10 151l177-63M63 151l113-62M98 152l82-60M0 111h113"/><path stroke="${gold}" stroke-width="4" d="M200 122l26 28M180 122l-8 27"/>
 `,
};
export function postcard(id: string): string {
	return `<svg viewBox="0 0 300 150" aria-hidden="true">${scenes[id] ?? ""}</svg>`;
}
