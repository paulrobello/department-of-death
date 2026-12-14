import { execFileSync } from "node:child_process";
import { defineConfig, type Plugin } from "vite";

function buildId(): string {
	const fromEnvironment = process.env.GITHUB_SHA?.trim();
	if (fromEnvironment) return fromEnvironment;
	try {
		return execFileSync("git", ["rev-parse", "HEAD"], {
			encoding: "utf8",
		}).trim();
	} catch {
		return Date.now().toString(16);
	}
}

function versionManifest(id: string): Plugin {
	return {
		name: "department-of-death-version-manifest",
		generateBundle() {
			this.emitFile({
				type: "asset",
				fileName: "version.json",
				source: `${JSON.stringify({ id })}\n`,
			});
		},
	};
}

export default defineConfig(({ command }) => {
	const id = command === "build" ? buildId() : "";
	return {
		build: { rolldownOptions: { input: ["index.html", "gallery/index.html"] } },
		define: { __APP_BUILD__: JSON.stringify(id) },
		plugins: [versionManifest(id)],
	};
});
