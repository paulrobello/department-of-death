import { strict as assert } from "node:assert";
import { chromium } from "playwright";

// A real loopback origin and a non-incognito profile are required by Chromium's installability checker.
const server = Bun.serve({
	port: 0,
	hostname: "127.0.0.1",
	fetch(request) {
		const path = new URL(request.url).pathname;
		return new Response(
			Bun.file(path === "/" ? "dist/index.html" : `dist${path}`),
		);
	},
});
try {
	const context = await chromium.launchPersistentContext("", {
		channel: "chromium",
		headless: true,
		args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
	});
	try {
		const page = await context.newPage();
		const cdp = await context.newCDPSession(page);
		await cdp.send("Page.enable");
		await page.goto(server.url.href);
		const manifest = await cdp.send("Page.getAppManifest");
		assert.deepEqual(manifest.errors, []);
		const { installabilityErrors } = await cdp.send(
			"Page.getInstallabilityErrors",
		);
		assert.deepEqual(installabilityErrors, []);
		const paths = await page.evaluate(async () => {
			const cards = Array.from(
				document.querySelectorAll<HTMLMetaElement>('meta[property="og:image"]'),
				(e) => e.content,
			);
			const icons = Array.from(
				document.querySelectorAll<HTMLLinkElement>(
					"link[rel*=icon],link[rel=manifest]",
				),
				(e) => e.href,
			);
			const { icons: appIcons } = await (
				await fetch("/manifest.webmanifest")
			).json();
			return [
				...cards,
				...icons,
				...appIcons.map((icon: { src: string }) => icon.src),
				"/robots.txt",
				"/sitemap.xml",
				"/version.json",
			];
		});
		for (const path of paths) {
			const response = await fetch(
				new URL(new URL(path, server.url).pathname, server.url),
			);
			assert.equal(response.status, 200, path);
			assert.ok((await response.arrayBuffer()).byteLength > 0, path);
		}
		console.log(
			"Chromium installability and",
			paths.length,
			"production asset responses passed",
		);
	} finally {
		await context.close();
	}
} finally {
	server.stop(true);
}
