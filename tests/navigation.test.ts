import { expect, test } from "bun:test";
import { navigation, roomEntries } from "../src/navigation";

function setup(initial = 0) {
	let scroll = initial;
	const nav = navigation(() => scroll);
	return {
		nav,
		scrollTo(value: number) {
			scroll = value;
		},
	};
}

test("a room's scroll position is saved on leaving and restored on return", () => {
	const { nav, scrollTo } = setup();
	nav.arrive("records", "S");
	scrollTo(240);
	nav.arrive("chart", "S");
	expect(nav.scrollFor("records")).toBe(240);
	expect(nav.scrollFor("shift")).toBe(0);
});

test("the chart does not save its own scroll position", () => {
	const { nav, scrollTo } = setup();
	nav.arrive("chart", "S");
	scrollTo(90);
	nav.arrive("shift", "S");
	expect(nav.scrollFor("chart")).toBe(0);
});

test("opening the chart from a room remembers the room and its entry skill", () => {
	const { nav } = setup();
	nav.arrive("legal", "S");
	const { entry } = nav.arrive("chart", "S");
	expect(entry).toBe(roomEntries.legal);
	expect(nav.chartOrigin).toBe("legal");
	expect(nav.arrive("legal", "S").returning).toBe(true);
});

test("a chart return target wins once and is then cleared", () => {
	const { nav } = setup();
	nav.arrive("shift", "S");
	nav.returnChartTo("P3");
	expect(nav.arrive("chart", "S").entry).toBe("P3");
	nav.arrive("shift", "S");
	expect(nav.arrive("chart", "S").entry).toBe("S");
	expect(nav.chartOrigin).toBe("");
});

test("leaving the chart releases its handlers exactly once", () => {
	const { nav } = setup();
	let released = 0;
	nav.arrive("chart", "S");
	nav.bindChart(() => () => released++);
	nav.arrive("shift", "S");
	nav.arrive("shift", "S");
	expect(released).toBe(1);
});

test("binding the chart again replaces the earlier handlers", () => {
	const { nav } = setup();
	let released = 0;
	nav.bindChart(() => () => released++);
	nav.bindChart(() => () => released++);
	expect(released).toBe(1);
});

test("closing the dialog on the chart releases handlers and clears the page", () => {
	const { nav } = setup();
	let released = 0;
	nav.arrive("chart", "S");
	nav.bindChart(() => () => released++);
	nav.leave(true);
	expect(released).toBe(1);
	expect(nav.page).toBe("");
});

test("closing on a room saves its position", () => {
	const { nav, scrollTo } = setup();
	nav.arrive("mailroom", "S");
	scrollTo(75);
	nav.leave(false);
	expect(nav.page).toBe("");
	expect(nav.scrollFor("mailroom")).toBe(75);
});

test("dismiss forgets the page without saving its position", () => {
	const { nav, scrollTo } = setup();
	nav.arrive("mailroom", "S");
	scrollTo(75);
	nav.dismiss();
	nav.leave(false);
	expect(nav.scrollFor("mailroom")).toBe(0);
});

test("reset clears positions, chart target, origin and handlers for a new game", () => {
	const { nav, scrollTo } = setup();
	let released = 0;
	nav.arrive("records", "S");
	scrollTo(50);
	nav.arrive("chart", "S");
	nav.bindChart(() => () => released++);
	nav.returnChartTo("P3");
	nav.reset();
	expect(released).toBe(1);
	expect(nav.page).toBe("");
	expect(nav.chartOrigin).toBe("");
	expect(nav.scrollFor("records")).toBe(0);
	expect(nav.arrive("chart", "S").entry).toBe("S");
});
