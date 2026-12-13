// bun scripts/icons.ts requires librsvg and ImageMagick 7.
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const master = await readFile("public/favicon.svg", "utf8");
const opaque = master
	.replace(/ rx="\d+"/g, "")
	.replace(
		'x="14" y="14" width="484" height="484"',
		'width="512" height="512"',
	);
// Keep the complete mark inside the 80% safe circle, including the red rays.
const masked = opaque.replace(
	'<g id="mark">',
	'<g id="mark" transform="translate(71.68 71.68) scale(.72)">',
);
if (master === opaque || opaque === masked)
	throw new Error("Icon master geometry changed");

function render(name: string, size: number, svg = master): void {
	// librsvg doesn't evaluate the viewport query when rendering at an output size.
	const input =
		size <= 32 ? svg.replaceAll('class="detail"', 'display="none"') : svg;
	execFileSync(
		"rsvg-convert",
		["-w", String(size), "-h", String(size), "-o", name],
		{ input },
	);
}

await mkdir("public/icons", { recursive: true });
render("public/favicon-96x96.png", 96);
render("public/icons/icon-192.png", 192);
render("public/icons/icon-512.png", 512);
render("public/icons/apple-touch-icon.png", 180, opaque);
render("public/icons/icon-maskable-512.png", 512, masked);

const scratch = await mkdtemp(join(tmpdir(), "department-icons-"));
try {
	const frames = [16, 32, 48].map((size) => {
		const path = join(scratch, `${size}.png`);
		render(path, size);
		return path;
	});
	execFileSync("magick", [...frames, "-strip", "public/favicon.ico"]);
} finally {
	await rm(scratch, { recursive: true });
}
