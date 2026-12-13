import "./install.css";

const promptKey = "department-of-death.install.v1";

interface Choice {
	outcome: "accepted" | "dismissed";
}

interface InstallPrompt extends Event {
	prompt(): Promise<Choice | undefined>;
	userChoice?: Promise<Choice>;
}

let deferred: InstallPrompt | undefined;
let installed = false;

function rememberPrompt(): void {
	try {
		localStorage.setItem(promptKey, "seen");
	} catch {
		// Private browsing can block storage even when installation is available.
	}
}

function markInstalled(): void {
	installed = true;
	deferred = undefined;
	rememberPrompt();
	document.querySelector<HTMLDialogElement>("#install-dialog")?.close();
	const entry = document.querySelector<HTMLButtonElement>("#install-entry");
	if (entry) {
		entry.disabled = true;
		entry.removeAttribute("aria-haspopup");
		entry.textContent = "Installed ✓";
	}
}

if (typeof window !== "undefined") {
	// Sample once at boot so entering fullscreen during play isn't an install.
	installed =
		("standalone" in navigator && navigator.standalone === true) ||
		["standalone", "fullscreen", "minimal-ui", "window-controls-overlay"].some(
			(mode) => matchMedia(`(display-mode: ${mode})`).matches,
		);
	window.addEventListener("beforeinstallprompt", (event) => {
		event.preventDefault();
		deferred = event as InstallPrompt;
	});
	window.addEventListener("appinstalled", markInstalled);
}

export function installInstructions({
	userAgent: ua,
	platform,
	maxTouchPoints,
}: {
	userAgent: string;
	platform: string;
	maxTouchPoints: number;
}): string {
	if (/OculusBrowser|Quest Browser|MetaQuestBrowser/i.test(ua))
		return "Open the Quest Browser menu and choose “Add shortcut to Library”.";
	if (
		/iPhone|iPad|iPod/.test(ua) ||
		(platform === "MacIntel" && maxTouchPoints > 1)
	) {
		const steps = "Tap Share, choose “Add to Home Screen”, then tap Add.";
		return /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|GSA\//.test(ua)
			? `${steps} If the option is missing, open this page in Safari.`
			: steps;
	}
	if (/Android/.test(ua)) {
		if (/SamsungBrowser/.test(ua))
			return "Open the Samsung Internet menu, tap “Add page to”, then “Home screen”.";
		return "Open the browser menu and tap “Install app” or “Add to Home screen”.";
	}
	if (/Firefox\//.test(ua))
		return /Windows/.test(ua)
			? "Click the web apps button in the address bar. This requires Firefox 143 or later, or 150 or later from the Microsoft Store."
			: "Firefox can’t install the game on this device. Open this page in Chrome or Edge to install it.";
	if (/Edg\//.test(ua))
		return "Open the Edge menu, choose Apps, then “Install this site as an app”.";
	if (/Chrome\/|Chromium\//.test(ua))
		return "Click the install icon in the address bar, then choose Install.";
	if (/Macintosh/.test(ua) && /Safari\//.test(ua))
		return "In Safari, open the File menu and choose “Add to Dock”, then click Add.";
	return "Open your browser menu and look for “Install app” or “Add to Home Screen”.";
}

export function installEntry(): string {
	return `<div class="buttons"><button type="button" id="install-entry" ${installed ? "disabled" : 'aria-haspopup="dialog"'}>${installed ? "Installed ✓" : "Install app"}</button></div>`;
}

function firstVisit(): boolean {
	const query = new URLSearchParams(location.search);
	if (query.has("noinstall")) return false;
	if (query.has("installprompt")) return true;
	if (navigator.webdriver || query.has("debug")) return false;
	try {
		return localStorage.getItem(promptKey) === null;
	} catch {
		return false;
	}
}

export function setupInstall(): void {
	const dialog = document.createElement("dialog");
	dialog.id = "install-dialog";
	dialog.setAttribute("aria-labelledby", "install-title");
	dialog.setAttribute("aria-describedby", "install-help");
	dialog.innerHTML = `
		<header><h2 id="install-title">Install Department of Death?</h2></header>
		<div class="install-copy">
			<img src="/icons/icon-192.png" alt="" width="72" height="72">
			<p id="install-help" aria-live="polite"></p>
		</div>
		<div class="buttons">
			<button type="button" id="install-dismiss">Not now</button>
			<button type="button" id="install-accept">Install</button>
		</div>`;
	document.body.append(dialog);
	const [dismiss, accept] = dialog.querySelectorAll("button");
	const help = dialog.querySelector("p") as HTMLParagraphElement;
	function show(): void {
		if (installed || dialog.open) return;
		help.textContent =
			"Start your next shift from the app icon. You can also install later from your shift report.";
		dismiss.textContent = "Not now";
		accept.hidden = false;
		dialog.showModal();
		rememberPrompt();
	}
	dialog.addEventListener("keydown", (event) => event.stopPropagation());
	dismiss.onclick = () => dialog.close();
	accept.onclick = async () => {
		const prompt = deferred;
		if (prompt) {
			deferred = undefined;
			accept.disabled = true;
			try {
				const choice = (await prompt.prompt()) ?? (await prompt.userChoice);
				if (choice?.outcome === "accepted") markInstalled();
				else dialog.close();
				return;
			} catch {
				// An expired native prompt still allows manual installation.
			} finally {
				accept.disabled = false;
			}
		}
		help.textContent = installInstructions(navigator);
		accept.hidden = true;
		dismiss.textContent = "Got it";
		dismiss.focus();
	};
	document.addEventListener("click", (event) => {
		if (
			event.target instanceof Element &&
			event.target.closest("#install-entry")
		)
			show();
	});
	if (!document.querySelector("dialog[open]") && firstVisit()) show();
}
