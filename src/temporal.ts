export type TemporalAction =
	| { type: "inspect" }
	| { type: "select"; seconds: 10 | 30 | 60 }
	| { type: "arm" }
	| { type: "disarm" };

export interface Temporal {
	active: boolean;
	seconds: number[];
	cursor: number;
	bucketMs: number;
	bucketAmount: number;
	selected: 10 | 30 | 60;
	locked: number | null;
	armed: boolean;
	used: boolean;
	ever?: boolean;
}

export const temporalSkills: {
	id: string;
	name: string;
	effect: string;
	price: number;
	requires: string[];
}[] = [
	{
		id: "Z1",
		name: "Yesterday’s Deadline",
		effect: "Expand the free temporal window from 10 to 30 focused seconds.",
		price: 450,
		requires: [],
	},
	{
		id: "Z2",
		name: "Minute Hand",
		effect: "Expand the temporal window to the full 60 focused seconds.",
		price: 900,
		requires: ["Z1"],
	},
	{
		id: "Z3",
		name: "Freeze Frame",
		effect:
			"Lock the current value on arming so a quiet minute cannot reduce it.",
		price: 1800,
		requires: ["Z1"],
	},
];

const BUCKET_MS = 1000;
const BUCKETS = 60;

export function newTemporal(): Temporal {
	return {
		active: false,
		seconds: Array.from({ length: BUCKETS }, () => 0),
		cursor: BUCKETS - 1,
		bucketMs: 0,
		bucketAmount: 0,
		selected: 10,
		locked: null,
		armed: false,
		used: false,
	};
}

function advanceBucket(t: Temporal): void {
	t.cursor = (t.cursor + 1) % BUCKETS;
	t.seconds[t.cursor] = t.bucketAmount;
	t.bucketAmount = 0;
}

/** Record only focused, currently observed passive output. */
export function recordTime(t: Temporal, ms: number, rate: number): void {
	if (!t.active || ms <= 0 || !Number.isFinite(ms) || !Number.isFinite(rate))
		return;
	if (t.used) return;
	if (ms >= 61000) {
		t.seconds.fill(rate);
		t.bucketMs = (t.bucketMs + ms) % 1000;
		t.bucketAmount = (rate * t.bucketMs) / 1000;
		return;
	}
	let remaining = ms;
	while (remaining > 0) {
		const slice = Math.min(remaining, BUCKET_MS - t.bucketMs);
		t.bucketAmount += (Math.max(0, rate) * slice) / 1000;
		t.bucketMs += slice;
		remaining -= slice;
		if (t.bucketMs >= BUCKET_MS) {
			t.bucketMs = 0;
			advanceBucket(t);
		}
	}
}

function allowedSeconds(owned: string[]): 10 | 30 | 60 {
	return owned.includes("Z2") ? 60 : owned.includes("Z1") ? 30 : 10;
}

export function editTime(
	t: Temporal,
	action: TemporalAction,
	owned: string[],
): void {
	if (action.type === "inspect") {
		t.active = true;
		return;
	}
	if (!t.active || t.used) return;
	if (action.type === "select" && !t.armed) {
		const limit = allowedSeconds(owned);
		t.selected = Math.min(action.seconds, limit) as Temporal["selected"];
	} else if (action.type === "arm") {
		if (!t.armed && timeBonus(t) >= 1) {
			t.locked = owned.includes("Z3") ? timeBonus(t) : null;
			t.armed = true;
		}
	} else if (action.type === "disarm") {
		t.armed = false;
		t.locked = null;
	}
}

export function recent(t: Temporal, count: number): number[] {
	const result: number[] = [];
	for (let i = count - 1; i >= 0; i--) {
		const index = (t.cursor - i + BUCKETS) % BUCKETS;
		result.push(t.seconds[index]);
	}
	return result;
}

export function timeBonus(t: Temporal): number {
	if (!t.active || t.used) return 0;
	return (
		t.locked ?? Math.floor(recent(t, t.selected).reduce((sum, n) => sum + n, 0))
	);
}
export function collectTime(t: Temporal): number {
	if (!t.armed) return 0;
	const n = timeBonus(t);
	if (!n) return 0;
	t.armed = false;
	t.used = true;
	t.ever = true;
	t.locked = null;
	return n;
}
export function resetTime(t: Temporal): void {
	Object.assign(t, newTemporal(), { active: t.active, ever: t.ever || t.used });
}
