const seconds = 5;

// Keep recent payouts outside the save so reloads and offline time cannot replay them.
export class StampRate {
	private hits: { time: number; amount: number }[] = [];
	record(time: number, amount: number): void {
		this.hits.push({ time, amount });
	}
	get pending(): boolean {
		return this.hits.length > 0;
	}
	perSecond(now: number): number {
		while (this.hits.length && this.hits[0].time <= now - seconds * 1000)
			this.hits.shift();
		return this.hits.reduce((sum, hit) => sum + hit.amount, 0) / seconds;
	}
	clear(): void {
		this.hits.length = 0;
	}
}
