import { expect, test } from "bun:test";
import type { accountingView } from "../src/accounting-view";
import type { auditView } from "../src/audit-view";
import type { entropyView } from "../src/entropy-view";
import type { executiveView } from "../src/executive-view";
import type { fieldView } from "../src/field-view";
import type { heavenView } from "../src/heaven-view";
import type { hellView } from "../src/hell-view";
import type { legalView } from "../src/legal-view";
import type { livesView } from "../src/lives-view";
import type { mailView } from "../src/mail-view";
import type { maintenanceView } from "../src/maintenance-view";
import type { parallelView } from "../src/parallel-view";
import type { peopleView } from "../src/people-view";
import type { pressView } from "../src/press-view";
import type { switchboardView } from "../src/switchboard-view";
import type { temporalView } from "../src/temporal-view";

const unused = (..._args: unknown[]): never => {
	throw new Error("type-only action stub");
};

const roomActions = [
	{ buy: unused, budget: unused } satisfies Parameters<
		typeof accountingView
	>[0],
	{ buy: unused, audit: unused } satisfies Parameters<typeof auditView>[0],
	{ buy: unused, entropy: unused } satisfies Parameters<typeof entropyView>[0],
	{ buy: unused, govern: unused } satisfies Parameters<typeof executiveView>[0],
	{ buy: unused, field: unused } satisfies Parameters<typeof fieldView>[0],
	{ buy: unused, heaven: unused } satisfies Parameters<typeof heavenView>[0],
	{ buy: unused, routeHell: unused } satisfies Parameters<typeof hellView>[0],
	{ buy: unused, litigate: unused } satisfies Parameters<typeof legalView>[0],
	{ buy: unused, life: unused } satisfies Parameters<typeof livesView>[0],
	{
		buy: unused,
		mailApply: unused,
		mailEdit: unused,
	} satisfies Parameters<typeof mailView>[0],
	{ buy: unused, repair: unused } satisfies Parameters<
		typeof maintenanceView
	>[0],
	{ buy: unused, parallel: unused } satisfies Parameters<
		typeof parallelView
	>[0],
	{
		buy: unused,
		assign: unused,
		decorate: unused,
		display: unused,
		hire: unused,
	} satisfies Parameters<typeof peopleView>[0],
	{ buy: unused, publish: unused } satisfies Parameters<typeof pressView>[0],
	{ buy: unused, configure: unused } satisfies Parameters<
		typeof switchboardView
	>[0],
	{ buy: unused, temporal: unused } satisfies Parameters<
		typeof temporalView
	>[0],
];

test("each room view compiles with only the actions it uses", () => {
	expect(roomActions).toHaveLength(16);
});
