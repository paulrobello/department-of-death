import { expect, test } from "bun:test";
import { MusicPlayer, musicSources } from "../src/music";

class FakeAudio {
	src = "";
	loop = false;
	volume = 1;
	currentTime = 0;
	plays = 0;
	pauses = 0;
	ended: (() => void) | undefined;
	play(): Promise<void> {
		this.plays++;
		return Promise.resolve();
	}
	pause(): void {
		this.pauses++;
	}
	addEventListener(_type: "ended", listener: () => void): void {
		this.ended = listener;
	}
}

test("music is quiet, gesture-unlocked, and never overlaps tracks", async () => {
	const audio = new FakeAudio();
	const music = new MusicPlayer(true, () => audio);
	expect(audio.volume).toBe(0.18);
	expect(audio.plays).toBe(0);
	music.gesture();
	await Promise.resolve();
	expect(audio.plays).toBe(1);
	music.setCue("records");
	expect(audio.src).toBe("/music/04.mp3");
	expect(audio.loop).toBe(true);
	expect(audio.pauses).toBeGreaterThan(0);
});

test("mute and visibility pause playback, then resume without throwing", async () => {
	const audio = new FakeAudio();
	const music = new MusicPlayer(true, () => audio);
	music.gesture();
	music.setEnabled(false);
	music.setVisible(false);
	music.setEnabled(true);
	music.setVisible(true);
	await Promise.resolve();
	expect(audio.plays).toBeGreaterThan(0);
});

test("one-shot promotion returns to the current loop", async () => {
	const audio = new FakeAudio();
	const music = new MusicPlayer(true, () => audio);
	music.gesture();
	music.setCue("desk");
	music.setCue("promotion");
	expect(audio.src).toBe("/music/06.mp3");
	expect(audio.loop).toBe(false);
	audio.ended?.();
	await Promise.resolve();
	expect(audio.loop).toBe(false);
	expect(audio.src).toBe("/music/01.mp3");
	audio.ended?.();
	expect(audio.src).toBe("/music/02.mp3");
	music.setCue("restructuring");
	music.setCue("appeals");
	expect(audio.src).toBe("/music/07.mp3");
	audio.ended?.();
	expect(audio.src).toBe("/music/09.mp3");
	expect(audio.loop).toBe(true);
});

test("future room selector cues map to tracks 10 through 19", () => {
	for (let track = 10; track <= 19; track++)
		expect(Object.values(musicSources)).toContain(`/music/${track}.mp3`);
});
