import { describe, expect, test } from "bun:test";
import { decorate, newDecor } from "../src/decor";

describe("office decor", () => {
	test("starts with original free defaults", () => {
		expect(newDecor()).toEqual({
			furniture: "filing-cabinet",
			lighting: "fluorescent",
			window: "afterlife",
			owned: ["filing-cabinet", "fluorescent", "afterlife"],
		});
	});
	test("charges once for a paid equip and does not mutate without funds", () => {
		const d = newDecor();
		expect(decorate(d, { kind: "furniture", id: "velvet-sofa" }, 1800)).toBe(
			1800,
		);
		expect(d.furniture).toBe("velvet-sofa");
		expect(decorate(d, { kind: "furniture", id: "filing-cabinet" }, 0)).toBe(0);
		expect(decorate(d, { kind: "furniture", id: "velvet-sofa" }, 0)).toBe(0);
		expect(decorate(d, { kind: "furniture", id: "bone-desk" }, 100)).toBe(0);
		expect(d.furniture).toBe("velvet-sofa");
	});
	test("free equips and invalid actions cost nothing", () => {
		const d = newDecor();
		expect(decorate(d, { kind: "window", id: "storm" }, 1400)).toBe(1400);
		expect(decorate(d, { kind: "window", id: "afterlife" }, 0)).toBe(0);
		expect(decorate(d, { kind: "window", id: "not-real" }, 99999)).toBe(0);
		expect(d.window).toBe("afterlife");
	});
});
