import { expect, test } from "bun:test";
import { officeArt } from "../src/office-art";
import { trophies } from "../src/personnel";

test("the collection includes the three progression shelf rewards", () => {
	expect(trophies.pet).toEqual([
		"Halo cat",
		"Discover three Reincarnation outcomes",
	]);
	expect(trophies.relic).toEqual([
		"Cursed hourglass",
		"Collect a Temporal Affairs bonus",
	]);
	expect(trophies.painting).toEqual([
		"Executive goose portrait",
		"Publish three editions",
	]);
});

test("new shelf rewards have distinct detailed art and animate only the pet", () => {
	const art = officeArt(["pet", "relic", "painting"]);
	expect(art).toContain('class="reward reward-pet"');
	expect(art).toContain('class="reward reward-relic"');
	expect(art).toContain('class="reward reward-painting"');
	expect(art).toContain("@media (prefers-reduced-motion:reduce)");
	expect(art).toContain(".reward-pet-halo");
});
