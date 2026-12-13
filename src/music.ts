export type MusicCue =
	| "desk"
	| "records"
	| "chart"
	| "elevator"
	| "appeals"
	| "personnel"
	| "private-office"
	| "mailroom"
	| "reincarnation"
	| "field-operations"
	| "maintenance"
	| "hell"
	| "unlisted"
	| "divine-audit"
	| "executive-suite"
	| "promotion"
	| "restructuring";

export const musicSources: Record<MusicCue, string> = {
	desk: "/music/01.mp3",
	records: "/music/04.mp3",
	chart: "/music/05.mp3",
	elevator: "/music/08.mp3",
	appeals: "/music/09.mp3",
	personnel: "/music/10.mp3",
	"private-office": "/music/11.mp3",
	mailroom: "/music/12.mp3",
	reincarnation: "/music/13.mp3",
	"field-operations": "/music/14.mp3",
	maintenance: "/music/15.mp3",
	hell: "/music/16.mp3",
	unlisted: "/music/17.mp3",
	"divine-audit": "/music/18.mp3",
	"executive-suite": "/music/19.mp3",
	promotion: "/music/06.mp3",
	restructuring: "/music/07.mp3",
};

export interface MusicAudio {
	src: string;
	loop: boolean;
	volume: number;
	currentTime: number;
	play(): Promise<void>;
	pause(): void;
	addEventListener(type: "ended", listener: () => void): void;
}

export type MusicAudioFactory = () => MusicAudio;

const deskTracks = ["/music/01.mp3", "/music/02.mp3", "/music/03.mp3"];

export class MusicPlayer {
	private readonly audio: MusicAudio;
	private enabled: boolean;
	private focused = true;
	private visible = true;
	private cue: MusicCue = "desk";
	private unlocked = false;
	private deskIndex = 0;
	private oneShot = false;

	constructor(
		enabled = true,
		factory: MusicAudioFactory = () => new Audio() as MusicAudio,
	) {
		this.enabled = enabled;
		this.audio = factory();
		this.audio.volume = 0.18;

		this.audio.addEventListener("ended", () => {
			if (!this.oneShot && this.cue === "desk")
				this.deskIndex = (this.deskIndex + 1) % deskTracks.length;
			this.oneShot = false;
			this.background();
		});
	}

	setEnabled(enabled: boolean): void {
		this.enabled = enabled;
		if (enabled) this.resume();
		else this.audio.pause();
	}

	setCue(cue: MusicCue): void {
		if (cue === "promotion" || cue === "restructuring") {
			if (!this.enabled || !this.unlocked || !this.focused || !this.visible)
				return;
			this.oneShot = true;
			this.load(musicSources[cue], false);
			this.resume();
			return;
		}
		if (this.cue === cue) return;
		this.cue = cue;
		if (!this.oneShot && this.unlocked) this.background();
	}
	private background(): void {
		this.load(
			this.cue === "desk" ? deskTracks[this.deskIndex] : musicSources[this.cue],
			this.cue !== "desk",
		);
		this.resume();
	}
	setFocused(focused: boolean): void {
		this.focused = focused;
		if (focused) this.resume();
		else this.audio.pause();
	}

	setVisible(visible: boolean): void {
		this.visible = visible;
		if (visible) this.resume();
		else this.audio.pause();
	}

	gesture(): void {
		if (!this.enabled) return;
		if (!this.unlocked) {
			this.unlocked = true;
			this.background();
		} else this.resume();
	}

	private load(src: string, loop: boolean): void {
		this.audio.pause();
		this.audio.src = src;
		this.audio.loop = loop;
	}

	private resume(): void {
		if (
			!this.unlocked ||
			!this.enabled ||
			!this.focused ||
			!this.visible ||
			!this.audio.src
		)
			return;
		void this.audio.play().catch(() => {
			// Browsers reject autoplay until a user gesture. The next gesture retries.
		});
	}
}
