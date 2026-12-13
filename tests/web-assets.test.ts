import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
const root = "https://death.pardev.net/";
const text = (path: string) => readFileSync(path, "utf8");
const head = text("index.html");
function png(path: string, w: number, h = w): void {
	const bytes = readFileSync(`public/${path}`);
	expect(bytes.toString("ascii", 1, 4)).toBe("PNG");
	expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([w, h]);
}
test("crawler links and sharing metadata use the public game origin", () => {
	expect(`https://${text("public/CNAME").trim()}/`).toBe(root);
	expect(head).toContain(`rel="canonical" href="${root}"`);
	expect(head).toContain(`property="og:url" content="${root}"`);
	expect(head).toContain(`name="twitter:image" content="${root}og-image.png"`);
	expect(head).toContain(`property="og:image" content="${root}og-image.png"`);
	expect(text("public/robots.txt")).toContain(`Sitemap: ${root}sitemap.xml`);
	expect(text("public/sitemap.xml")).toContain(`<loc>${root}</loc>`);
	const data = JSON.parse(
		head.split('<script type="application/ld+json">')[1].split("</script>")[0],
	);
	expect(data.url).toBe(root);
	expect(data["@type"]).toContain("VideoGame");
	expect(data.image).toEqual([
		`${root}og-image.png`,
		`${root}share-square.png`,
	]);
	png("og-image.png", 1200, 630);
	png("share-square.png", 1080);
	expect(readFileSync("public/og-image.png").length).toBeLessThan(600000);
});
test("manifest and browser icons cover all install sizes", () => {
	const manifest = JSON.parse(text("public/manifest.webmanifest"));
	expect(manifest.display).toBe("fullscreen");
	expect([manifest.scope, manifest.start_url, manifest.id]).toEqual([
		"/",
		"/",
		"/",
	]);
	expect(manifest.icons.map((i: { purpose: string }) => i.purpose)).toEqual([
		"any",
		"any",
		"maskable",
	]);
	for (const icon of manifest.icons)
		png(icon.src.slice(1), Number.parseInt(icon.sizes, 10));
	const ico = readFileSync("public/favicon.ico");
	expect(ico.readUInt16LE(4)).toBe(3);
	expect([ico[6], ico[22], ico[38]]).toEqual([16, 32, 48]);
	png("icons/apple-touch-icon.png", 180);
	png("favicon-96x96.png", 96);
});
