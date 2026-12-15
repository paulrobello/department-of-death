/** Entry skill focused when each room opens from the org chart. */
export const roomEntries: Readonly<Record<string, string>> = {
	personnel: "P1",
	records: "R1",
	appeals: "C1",
	mailroom: "L1",
	reincarnation: "N1",
	"field-operations": "X1",
	maintenance: "T1",
	hell: "Q1",
	entropy: "G1",
	temporal: "Z1",
	parallel: "O1",
	press: "V1",
	heaven: "W1",
	it: "I1",
	legal: "Y1",
	accounting: "K1",
	"divine-audit": "D1",
	"executive-suite": "E1",
};

const chartReturnPages = new Set(["private-office", "unlisted", "leads"]);
const restoredPages = new Set(["private-office", "elevator"]);

/**
 * Owns which dialog page is open, the saved scroll position of each room, the
 * chart's return target and the chart's event handlers. Every page change goes
 * through arrive, leave, dismiss or reset so no handler or position outlives
 * the page that created it.
 */
export function navigation(readScroll: () => number) {
	let page = "";
	let chartReturn = "";
	let chartOrigin = "";
	let stopChart: (() => void) | undefined;
	const positions = new Map<string, number>();

	function releaseChart(): void {
		stopChart?.();
		stopChart = undefined;
	}

	return {
		get page(): string {
			return page;
		},
		get chartOrigin(): string {
			return chartOrigin;
		},
		/** Remember where the chart should focus when it opens next. */
		returnChartTo(skill: string): void {
			chartReturn = skill;
		},
		/** Attach chart handlers once per chart pane, replacing any earlier set. */
		bindChart(bind: () => () => void): void {
			releaseChart();
			stopChart = bind();
		},
		/**
		 * Switch to a page. Saves the outgoing scroll position, releases chart
		 * handlers when leaving the chart and reports the chart entry skill to
		 * focus and whether this is a return to the room the chart opened from.
		 */
		arrive(
			name: string,
			fallbackEntry: string,
		): { entry: string; returning: boolean } {
			if (page && page !== "chart") positions.set(page, readScroll());
			if (page === "chart" && name !== "chart") releaseChart();
			if (name === "chart" && page !== "chart")
				chartOrigin =
					roomEntries[page] || chartReturnPages.has(page) ? page : "";
			const entry =
				name === "chart"
					? chartReturn || roomEntries[page] || fallbackEntry
					: "";
			if (name === "chart") chartReturn = "";
			const returning = page === "chart" && name === chartOrigin;
			page = name;
			return { entry, returning };
		},
		/** Scroll offset to restore for a page, zero for pages that start at the top. */
		scrollFor(name: string): number {
			return roomEntries[name] || restoredPages.has(name)
				? (positions.get(name) ?? 0)
				: 0;
		},
		/** The dialog closed. Chart handlers are released, other pages save their scroll. */
		leave(wasChart: boolean): void {
			if (wasChart) releaseChart();
			else if (page) positions.set(page, readScroll());
			page = "";
		},
		/** Forget the current page without saving its scroll, before an explicit close. */
		dismiss(): void {
			page = "";
		},
		/** Drop every saved position, chart handler and chart target for a fresh game. */
		reset(): void {
			releaseChart();
			page = "";
			positions.clear();
			chartReturn = chartOrigin = "";
		},
	};
}
