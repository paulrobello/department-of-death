import { expect, test } from "bun:test";
import { installInstructions } from "../src/install";

function instructions(
	userAgent: string,
	platform = "",
	maxTouchPoints = 0,
): string {
	return installInstructions({ userAgent, platform, maxTouchPoints });
}

test("iPadOS desktop mode uses Share while Safari on Mac uses the Dock", () => {
	const safari = "Macintosh Version/17.0 Safari/605.1.15";
	expect(instructions(safari, "MacIntel", 5)).toContain("Add to Home Screen");
	expect(instructions(safari, "MacIntel")).toContain("Add to Dock");
	expect(instructions("iPhone Safari/604.1")).toContain("Tap Share");
	expect(instructions("iPhone CriOS/141 Safari/604.1")).toContain(
		"open this page in Safari",
	);
});

test("Quest and Samsung instructions take priority over Android Chrome", () => {
	expect(
		instructions("Android Chrome/143 OculusBrowser/39 Safari/537"),
	).toContain("Add shortcut to Library");
	expect(instructions("Android SamsungBrowser/28 Chrome/143")).toContain(
		"Add page to",
	);
	expect(instructions("Android Chrome/141 Safari/537")).toContain(
		"Install app",
	);
});

test("desktop browser instructions distinguish Chromium variants and Firefox support", () => {
	expect(instructions("Macintosh Chrome/141 Safari/537")).toContain(
		"install icon",
	);
	expect(instructions("Windows Chrome/141 Safari/537 Edg/141")).toContain(
		"Edge menu",
	);
	const firefox = instructions("Windows NT 10.0 Firefox/150.0");
	expect(firefox).toContain("web apps button");
	expect(firefox).toContain("150 or later from the Microsoft Store");
	expect(instructions("Linux Firefox/144.0")).toContain("Chrome or Edge");
	expect(instructions("Unknown")).toContain("browser menu");
});
