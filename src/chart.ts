export function bindChart(
	pane: HTMLElement,
	get: (id: string) => HTMLElement,
): void {
	pane.innerHTML = `<div id="review"></div><p id="chart-route" class="route-list" hidden></p>
		<div id="chart-tools" class="chart-tools">
			<span>Drag to pan<span class="wheel-hint"> · Scroll to zoom</span></span>
			<div class="buttons">
				<button data-zoom="out" aria-label="Zoom out">−</button>
				<button id="chart-scale" data-zoom="reset" title="Reset view" aria-label="Reset view to 100%">100%</button>
				<button data-zoom="in" aria-label="Zoom in">+</button>
				<button data-zoom="fit" aria-label="Fit entire chart">Fit</button>
			</div>
		</div>
		<div id="chart-frame" class="scroll"><div id="chart-map" class="map"></div></div>`;
	const frame = get("chart-frame");
	const map = get("chart-map");
	const controls = get("chart-tools");
	const percent = get("chart-scale");
	let x = 0,
		y = 0,
		scale = 1;
	const clamp = (n: number, min: number, max: number): number =>
		Math.min(max, Math.max(min, n));
	function paint(): void {
		const w = frame.clientWidth,
			h = frame.clientHeight;
		if (!w || !h) return;
		x = clamp(
			x,
			Math.min(w, map.offsetWidth * scale) / 3 - map.offsetWidth * scale,
			(w * 2) / 3,
		);
		y = clamp(
			y,
			Math.min(h, map.offsetHeight * scale) / 3 - map.offsetHeight * scale,
			(h * 2) / 3,
		);
		map.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
		frame.style.backgroundPosition = `${x}px ${y}px`;
		frame.style.backgroundSize = `${112 * scale}px ${112 * scale}px`;
		percent.textContent = `${Math.round(scale * 100)}%`;
	}
	function fitScale(): number {
		return Math.min(
			1,
			frame.clientWidth / map.offsetWidth,
			frame.clientHeight / map.offsetHeight,
		);
	}
	function zoom(factor: number, px: number, py: number): void {
		const next = clamp(scale * factor, Math.min(0.5, fitScale()), 2.5);
		x = px - ((px - x) * next) / scale;
		y = py - ((py - y) * next) / scale;
		scale = next;
		paint();
	}
	frame.addEventListener(
		"wheel",
		(event) => {
			event.preventDefault();
			const bounds = frame.getBoundingClientRect();
			const unit =
				event.deltaMode === 1
					? 16
					: event.deltaMode === 2
						? frame.clientHeight
						: 1;
			zoom(
				Math.exp(-event.deltaY * unit * 0.0016),
				event.clientX - bounds.left,
				event.clientY - bounds.top,
			);
		},
		{ passive: false },
	);
	controls.onclick = (event) => {
		const action =
			event.target instanceof HTMLElement && event.target.dataset.zoom;
		if (!action) return;
		const w = frame.clientWidth,
			h = frame.clientHeight;
		if (action === "in" || action === "out") {
			zoom(action === "in" ? 1.25 : 0.8, w / 2, h / 2);
			return;
		}
		scale = action === "fit" ? fitScale() : 1;
		x = action === "fit" ? (w - map.offsetWidth * scale) / 2 : 0;
		y = (h - map.offsetHeight * scale) / 2;
		paint();
	};
	let drag: { id: number; left: number; top: number } | null = null;
	let moved = false;
	frame.onpointerdown = (event) => {
		if (event.button !== 0 || !event.isPrimary) return;
		drag = {
			id: event.pointerId,
			left: event.clientX - x,
			top: event.clientY - y,
		};
		moved = false;
		// Capture on the original button so a stationary release still buys it.
		(event.target instanceof Element ? event.target : frame).setPointerCapture(
			event.pointerId,
		);
	};
	frame.onpointermove = (event) => {
		if (drag?.id !== event.pointerId) return;
		const nextX = event.clientX - drag.left,
			nextY = event.clientY - drag.top;
		if (!moved && Math.hypot(nextX - x, nextY - y) < 5) return;
		if (!moved) {
			moved = true;
			frame.setPointerCapture(event.pointerId);
			frame.classList.add("dragging");
		}
		x = nextX;
		y = nextY;
		paint();
	};
	frame.onpointerup = frame.onpointercancel = (event) => {
		if (event.pointerId !== drag?.id) return;
		drag = null;
		frame.classList.remove("dragging");
	};
	frame.onclick = (event) => {
		if (moved && event.detail) event.stopPropagation();
	};
	frame.addEventListener("focusin", (event) => {
		if (
			!(event.target instanceof HTMLElement) ||
			!event.target.matches(":focus-visible, [data-chart-entry]")
		)
			return;
		const node = event.target.getBoundingClientRect(),
			area = frame.getBoundingClientRect();
		if (node.left < area.left || node.right > area.right)
			x += area.left + (area.width - node.width) / 2 - node.left;
		if (node.top < area.top || node.bottom > area.bottom)
			y += area.top + (area.height - node.height) / 2 - node.top;
		paint();
	});
	const resize = new ResizeObserver(() => {
		if (frame.clientWidth && !map.style.transform) {
			y = (frame.clientHeight - map.offsetHeight) / 2;
		}
		paint();
	});
	resize.observe(frame);
	pane
		.closest("dialog")
		?.addEventListener("close", () => resize.disconnect(), { once: true });
}
