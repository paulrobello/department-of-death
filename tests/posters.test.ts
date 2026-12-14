import { expect, test } from "bun:test";
import {
	fresh,
	choosePoster,
	reset,
	rates,
	model,
	issueRuling,
	gross,
} from "../src/game";
test("posters spend once, swap one bonus at a time, persist and leave gross intact", () => {
	const s = fresh(0);
	expect(choosePoster(s, "deadline")).toBe(false);
	s.manualEarned = 250000;
	s.highest = 3;
	s.wallet = 2499;
	expect(choosePoster(s, "deadline")).toBe(false);
	expect(s.wallet).toBe(2499);
	s.wallet = 25000;
	s.owned = ["A1"];
	expect(choosePoster(s, "deadline")).toBe(true);
	expect(s.wallet).toBe(22500);
	expect(rates(s).manual).toBe(1.25);
	choosePoster(s, "spirit");
	expect(rates(s).auto).toBe(1.25);
	expect(rates(s).manual).toBe(1);
	choosePoster(s, "break");
	expect(rates(s).fifth).toBe(3);
	expect(rates(s).auto).toBe(1);
	choosePoster(s, "appeal");
	expect(rates(s).fifth).toBe(1);
	expect(s.wallet).toBe(0);
	expect(gross(s)).toBe(250000);
	expect(model(s).appeals.active.outcomes[0].award).toBe(75);
	expect(issueRuling(s, "resurrect")).toBe(true);
	expect(s.wallet).toBe(75);
	expect(reset(s)).toBe(true);
	expect(choosePoster(s, "deadline")).toBe(true);
	expect(rates(s).manual).toBe(1.25);
	expect(choosePoster(s, "team")).toBe(true);
	expect(s.wallet).toBe(0);
	expect(s.posters.owned).toHaveLength(5);
});
