import type { Staff } from "./personnel";
export type Tool = "belt" | "splitter" | "tube" | "station";
export type Tile = { tool: Tool; dir: number };
export type Edit = Tool | "erase" | "rotate" | "undo" | "restore";
export type Grid = (Tile | null)[];
type Stock = Record<Tool, number>;
export type Mailroom = {
	draft: Grid;
	live: Grid | null;
	undo: Grid[];
	stock?: Stock;
};
export const partPrices: Stock = {
	belt: 25,
	splitter: 250,
	tube: 100,
	station: 150,
};
const parts = Object.keys(partPrices) as Tool[];
function counts(grid: Grid | null): Stock {
	const result = { belt: 0, splitter: 0, tube: 0, station: 0 };
	for (const tile of grid ?? []) if (tile) result[tile.tool]++;
	return result;
}
export function quoteParts(mail: Mailroom) {
	// Older saves already own every component in the live route.
	const stock = mail.stock ?? counts(mail.live);
	const needed = counts(mail.draft);
	const purchased = { ...stock };
	const extras: { tool: Tool; count: number }[] = [];
	let cost = 0;
	for (const tool of parts) {
		const owned = Math.max(stock[tool], tool === "belt" ? 4 : 0);
		const count = Math.max(0, needed[tool] - owned);
		purchased[tool] = owned + count;
		if (count) extras.push({ tool, count });
		cost += count * partPrices[tool];
	}
	return { cost, purchased, extras };
}

const WIDTH = 6;
const HEIGHT = 4;
const SOURCE = 6;
const GOLD = 11;
const TEAL = 23;
const MAX_UNDO = 20;
const DIRECTIONS: [number, number][] = [
	[1, 0],
	[0, 1],
	[-1, 0],
	[0, -1],
];

function copyGrid(grid: Grid): Grid {
	return grid.map((tile) => (tile ? { ...tile } : null));
}

function starter(): Grid {
	const grid: Grid = Array.from({ length: WIDTH * HEIGHT }, () => null);
	for (const index of [7, 9, 10]) grid[index] = { tool: "belt", dir: 0 };
	return grid;
}

export function newMailroom(): Mailroom {
	return { draft: starter(), live: null, undo: [] };
}

function nextIndex(
	index: number,
	dir: number,
	distance: number,
): number | null {
	const row = Math.floor(index / WIDTH);
	const col = index % WIDTH;
	const [dc, dr] = DIRECTIONS[dir];
	const nextCol = col + dc * distance;
	const nextRow = row + dr * distance;
	if (nextCol < 0 || nextCol >= WIDTH || nextRow < 0 || nextRow >= HEIGHT)
		return null;
	return nextRow * WIDTH + nextCol;
}

export function dispatch(
	grid: Grid,
	owned: string[],
	posts: Staff["posts"],
	onAssignment = false,
) {
	const route = inspect(grid, owned);
	const cover =
		route.valid &&
		route.paths.length === 2 &&
		owned.includes("L3") &&
		!onAssignment &&
		!Object.values(posts).includes("mabel");
	return { ...route, cover, rate: route.rate + (cover ? 10 : 0) };
}
function outgoing(tile: Tile): number[] {
	if (tile.tool === "splitter") return [tile.dir, (tile.dir + 1) % 4];
	return [tile.dir];
}

function step(tile: Tile, index: number, dir: number): number | null {
	return nextIndex(index, dir, tile.tool === "tube" ? 2 : 1);
}

export function inspect(
	grid: Grid,
	owned: string[],
): {
	valid: boolean;
	rate: number;
	message: string;
	paths: number[][];
	fault: number | null;
} {
	const paths: number[][] = [];
	let fault: number | null = null;
	let message = "";
	const splitterCount = grid.filter((tile) => tile?.tool === "splitter").length;
	if (splitterCount > 1) {
		return {
			valid: false,
			rate: 0,
			message: "Only one splitter can be installed.",
			paths,
			fault: grid.findIndex((tile) => tile?.tool === "splitter"),
		};
	}

	const visit = (index: number, path: number[], seen: Set<number>): void => {
		if (fault !== null) return;
		if (index === GOLD || index === TEAL) {
			paths.push([...path, index]);
			return;
		}
		if (index < 0 || index >= grid.length || seen.has(index)) {
			fault =
				index >= 0 && index < grid.length ? index : (path.at(-1) ?? SOURCE);
			message = seen.has(index)
				? "The route loops back on itself."
				: "The route leaves the mailroom.";
			return;
		}
		const tile = grid[index];
		if (!tile) {
			fault = index;
			message = "A letter reaches an empty square.";
			return;
		}
		const nextSeen = new Set(seen).add(index);
		for (const dir of outgoing(tile)) {
			const next = step(tile, index, dir);
			if (next === null) {
				fault = index;
				message = "The route leaves the mailroom.";
				return;
			}
			visit(next, [...path, index], nextSeen);
		}
	};

	const sourceNext = nextIndex(SOURCE, 0, 1);
	if (sourceNext === null) {
		fault = SOURCE;
		message = "The source has no outgoing route.";
	} else {
		visit(sourceNext, [SOURCE], new Set([SOURCE]));
	}
	const destinations = new Set(paths.map((path) => path.at(-1)));
	const splitter = grid.findIndex((tile) => tile?.tool === "splitter");
	const splitterValid =
		splitter < 0 ||
		(paths.length === 2 &&
			paths[0].at(-1) === GOLD &&
			paths[1].at(-1) === TEAL);
	const valid =
		fault === null &&
		destinations.size > 0 &&
		paths.length === destinations.size &&
		splitterValid;
	if (!valid && !message)
		message =
			destinations.size === 0
				? "No destination is reachable."
				: splitter >= 0
					? "The splitter must send straight to gold and clockwise to teal."
					: "A destination is disconnected.";
	if (!valid)
		return { valid, rate: 0, message, paths, fault: fault ?? splitter };

	const stationCount = paths.filter((path) =>
		path.some((i) => grid[i]?.tool === "station"),
	).length;
	const routeBase = owned.includes("L2") ? 20 : 10;
	const stationBonus = owned.includes("L1") ? 10 : 5;
	const rate = destinations.size * routeBase + stationCount * stationBonus;
	return {
		valid: true,
		rate,
		message:
			destinations.size === 2
				? "Both bins connected."
				: destinations.has(GOLD)
					? "Gold connected."
					: "Teal connected.",
		paths,
		fault: null,
	};
}

export function editMail(mail: Mailroom, index: number, tool: Edit): boolean {
	if (tool === "undo") {
		const previous = mail.undo.pop();
		if (!previous) return false;
		mail.draft = copyGrid(previous);
		return true;
	}
	if (tool === "restore") {
		if (!mail.live) return false;
		mail.undo.push(mail.draft);
		if (mail.undo.length > MAX_UNDO) mail.undo.shift();
		mail.draft = copyGrid(mail.live);
		return true;
	}
	if (
		index < 0 ||
		index >= WIDTH * HEIGHT ||
		[SOURCE, GOLD, TEAL].includes(index)
	)
		return false;
	const next = copyGrid(mail.draft);
	if ((tool === "erase" && !next[index]) || next[index]?.tool === tool)
		return false;
	if (tool === "erase") next[index] = null;
	else if (tool === "rotate") {
		if (!next[index]) return false;
		next[index] = { ...next[index], dir: (next[index].dir + 1) % 4 };
	} else next[index] = { tool, dir: next[index]?.dir ?? 0 };
	mail.undo.push(copyGrid(mail.draft));
	if (mail.undo.length > MAX_UNDO) mail.undo.shift();
	mail.draft = next;
	return true;
}
