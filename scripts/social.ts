// bun scripts/social.ts uses the game's pinned fonts, Playwright Chromium and ImageMagick 7.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

function dataUrl(path: string, type: string): string {
	return `data:${type};base64,${readFileSync(path).toString("base64")}`;
}

const scene = dataUrl("docs/department-of-death.png", "image/png");
const anton = dataUrl(
	"node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2",
	"font/woff2",
);
const barlow = dataUrl(
	"node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2",
	"font/woff2",
);
const html = `<!doctype html>
<style>
  @font-face {font-family: Anton; src: url(${anton})}
  @font-face {font-family: Barlow; src: url(${barlow})}
  body {margin:0; overflow:hidden; color:#171611; background:#ffedbd}
  img {position:absolute; top:-103px; left:0; width:1302px}
  main {position:absolute; inset:0 0 0 434px; background:#181612;
    clip-path:polygon(12% 0,100% 0,100% 100%,0 100%)}
  main::before {content:""; position:absolute; inset:0 0 0 9px; background:#ffedbd;
    clip-path:polygon(12% 0,100% 0,100% 100%,0 100%)}
  article {position:absolute; inset:0 64px 0 109px; display:flex; flex-direction:column;
    align-items:center; justify-content:center; transform:rotate(-3deg)}
  .rules, footer {display:flex; align-items:center; width:100%; gap:21px; white-space:nowrap}
  .rules::before, .rules::after, footer::before, footer::after {content:""; flex:1;
    height:28px; transform:skew(-20deg); background:repeating-linear-gradient(#d73524 0 7px,transparent 7px 10px)}
  .rules {width:91%; margin-bottom:25px}
  .star {height:47px; width:48px; background:#171611;
    clip-path:polygon(50% 0,62% 36%,100% 36%,69% 59%,81% 96%,50% 74%,19% 96%,31% 59%,0 36%,38% 36%)}
  .star:nth-child(2) {transform:scale(1.35)}
  header, strong {font:normal 125px/1.08 Anton; white-space:nowrap}
  strong {font-size:179px; color:#d73524; text-shadow:5px 6px #171611}
  footer {margin-top:34px; width:94%; padding:10px 15px 13px; color:#ffdf5d; background:#171611;
    font:46px/1 Barlow; letter-spacing:1px}
  footer::before, footer::after {height:5px; background:currentColor}
  body::after {content:""; position:absolute; inset:0; pointer-events:none;
    background:radial-gradient(#1716111a .8px,transparent 1.3px) 0 0/4px 4px; mix-blend-mode:multiply}
  @media (aspect-ratio:1/1) {
    img {width:1624px; top:-125px}
    main {inset:501px 0 0; clip-path:none; background:#ffedbd; border-top:10px solid #171611}
    main::before {display:none}
    article {inset:0 72px; transform:none}
    .rules {display:none}
    header {font-size:158px; letter-spacing:4px}
    strong {font-size:224px; letter-spacing:5px}
    footer {margin-top:26px; width:91%; font-size:53px}
    footer::before, footer::after {height:26px; background:repeating-linear-gradient(#ffdf5d 0 6px,transparent 6px 10px)}
  }
</style>
<img src="${scene}" alt="">
<main><article>
  <div class="rules"><i class="star"></i><i class="star"></i><i class="star"></i></div>
  <header>DEPARTMENT</header>
  <strong>OF DEATH</strong>
  <footer>THE AFTERLIFE IS HIRING.</footer>
</article></main>`;

const browser = await chromium.launch({ channel: "chromium", headless: true });
try {
	for (const [name, width, height] of [
		["og-image", 1200, 630],
		["share-square", 1080, 1080],
	] as const) {
		const page = await browser.newPage({ viewport: { width, height } });
		await page.setContent(html);
		await page.evaluate(async () => {
			await document.fonts.ready;
			await document.images[0].decode();
			if (
				!document.fonts.check("125px Anton") ||
				!document.fonts.check("46px Barlow")
			)
				throw new Error("Share card fonts failed to load");
		});
		const input = await page.screenshot();
		const output = `public/${name}.png`;
		execFileSync(
			"magick",
			[
				"png:-",
				"-strip",
				"+dither",
				"-colors",
				"256",
				"-define",
				"png:exclude-chunks=date,time",
				`PNG8:${output}`,
			],
			{ input },
		);
		if (name === "og-image" && Bun.file(output).size >= 600_000)
			throw new Error("OG image exceeds 600 KB");
		await page.close();
	}
} finally {
	await browser.close();
}
