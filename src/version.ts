declare const __APP_BUILD__: string;

function navigate(id: string): void {
	const url = new URL(location.href);
	url.searchParams.set("v", id);
	try {
		sessionStorage.setItem("department-of-death.reloaded", id);
	} catch {}
	location.replace(url);
}

function showNotice(id: string, beforeReload: () => boolean): void {
	const existing = document.getElementById("update");
	if (existing) {
		existing.dataset.build = id;
		return;
	}
	const notice = document.createElement("div");
	notice.id = "update";
	notice.dataset.build = id;
	notice.popover = "manual";
	notice.setAttribute("role", "status");
	notice.innerHTML =
		"<span>New version available</span><button>Reload</button><button>Later</button>";
	const [reload, later] = notice.querySelectorAll("button");
	const message = notice.querySelector("span");
	let warned = false;
	reload.onclick = () => {
		if (!beforeReload() && !warned) {
			warned = true;
			if (message) message.textContent = "Progress could not be saved.";
			reload.textContent = "Reload anyway";
			return;
		}
		navigate(notice.dataset.build ?? id);
	};
	const present = () => {
		// Controls outside an open modal are inert, even in the top layer.
		const parent =
			document.querySelector("#install-dialog[open]") ??
			document.querySelector("#file[open]") ??
			document.body;
		if (parent !== notice.parentElement) parent.append(notice);
		if (!notice.matches(":popover-open")) notice.showPopover();
	};
	const observer = new MutationObserver(present);
	for (const dialog of document.querySelectorAll("dialog"))
		observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
	later.onclick = () => {
		observer.disconnect();
		notice.remove();
	};
	notice.addEventListener("keydown", (event) => event.stopPropagation());
	present();
}
export function versionPoll(
	current: string,
	report: (id: string) => void,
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
				signal: AbortSignal.timeout(8000),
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
			report(id);
		} catch {
			// Offline and transient failures should never interrupt a shift.
		} finally {
			busy = false;
		}
	};
}

export function startVersionCheck(beforeReload: () => boolean): void {
	if (!__APP_BUILD__) return;
	Object.assign(window, { __APP_BUILD: __APP_BUILD__ });
	const url = new URL(location.href);
	const requested = url.searchParams.get("v");
	if (requested && /^[0-9a-f]+$/i.test(requested)) {
		url.searchParams.delete("v");
		history.replaceState(history.state, "", url);
	}
	let startup = true;
	const stopStartup = () => {
		startup = false;
	};
	const events = new AbortController();
	for (const type of ["pointerdown", "keydown", "touchstart"])
		window.addEventListener(type, stopStartup, {
			capture: true,
			signal: events.signal,
		});
	const started = performance.now();
	const check = versionPoll(__APP_BUILD__, (id) => {
		if (
			startup &&
			performance.now() - started < 2000 &&
			id !== requested &&
			!document.querySelector("dialog[open]")
		) {
			try {
				if (
					sessionStorage.getItem("department-of-death.reloaded") !== id &&
					beforeReload()
				) {
					navigate(id);
					return;
				}
			} catch {}
		}
		showNotice(id, beforeReload);
	});
	void check(false, navigator.onLine).finally(() => {
		stopStartup();
		events.abort();
	});
	const seconds = Number(url.searchParams.get("version-poll"));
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
