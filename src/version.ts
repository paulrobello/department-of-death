declare const __APP_BUILD__: string;

function showNotice(): void {
	if (document.getElementById("update")) return;
	const notice = document.createElement("div");
	notice.id = "update";
	notice.popover = "manual";
	notice.setAttribute("role", "status");
	notice.style.cssText =
		"inset:1rem 0 auto;margin:0 auto;max-width:95vw;background:#151512;color:#ffebbe;border:3px solid #ffdf60;padding:.6rem;gap:1rem;align-items:center;font-size:1.15rem";
	notice.innerHTML =
		"<span>A new shift is available.</span><button>Reload</button><button>Later</button>";
	const [reload, later] = notice.querySelectorAll("button");
	reload.onclick = () => location.reload();
	const dialog = document.querySelector("dialog");
	function present(): void {
		// Outside a modal, even a top-layer popover is inert.
		const parent = dialog?.open ? dialog : document.body;
		parent.append(notice);
		notice.showPopover();
	}
	const observer = new MutationObserver(present);
	if (dialog)
		observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
	later.onclick = () => {
		observer.disconnect();
		notice.remove();
	};
	notice.addEventListener("keydown", (event) => event.stopPropagation());
	present();
	notice.style.display = "flex";
}

export function versionPoll(
	current: string,
	report: () => void,
	request: (url: string, init: RequestInit) => Promise<Response> = fetch,
	now = Date.now,
) {
	let busy = false;
	let last = -Infinity;
	const reported = new Set([current]);
	return async (eventDriven = false, online = true): Promise<void> => {
		if (!current || !online || busy || (eventDriven && now() - last < 15000))
			return;
		last = now();
		busy = true;
		try {
			const response = await request(`/version.json?t=${last}`, {
				cache: "no-store",
			});
			if (!response.ok) return;
			const { id } = await response.json();
			if (
				typeof id !== "string" ||
				!/^[0-9a-f]+$/i.test(id) ||
				reported.has(id)
			)
				return;
			reported.add(id);
			report();
		} catch {
			// Offline and transient failures should never interrupt a shift.
		} finally {
			busy = false;
		}
	};
}

export function startVersionCheck(): void {
	if (!__APP_BUILD__) return;
	Object.assign(window, { __APP_BUILD: __APP_BUILD__ });
	const check = versionPoll(__APP_BUILD__, showNotice);
	const seconds = Number(
		new URLSearchParams(location.search).get("version-poll"),
	);
	setInterval(
		() => void check(false, navigator.onLine),
		seconds >= 1 && seconds <= 180 ? seconds * 1000 : 180000,
	);
	const onEvent = () => {
		if (!document.hidden) void check(true, navigator.onLine);
	};
	window.addEventListener("focus", onEvent);
	window.addEventListener("online", onEvent);
	document.addEventListener("visibilitychange", onEvent);
}
