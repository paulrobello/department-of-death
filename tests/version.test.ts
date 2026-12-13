import { expect, test } from "bun:test";
import { versionPoll } from "../src/version";
test("update checks ignore missing IDs, duplicates, concurrent calls and network failures", async () => {
	let time = 0,
		calls = 0,
		notices = 0;
	const replies = ["abc", "def", "def", "invalid!", null, "fed"];
	const request = async () => {
		calls++;
		const id = replies.shift();
		if (id === null) throw Error("offline");
		return Response.json({ id });
	};
	const notice = () => {
		notices++;
	};
	const poll = versionPoll("abc", notice, request, () => time);
	await versionPoll("", notice, request)();
	await poll(false, false);
	expect(calls).toBe(0);
	await Promise.all([poll(true), poll()]);
	await poll(true);
	expect(calls).toBe(1);
	expect(notices).toBe(0);
	time = 15000;
	await poll(true);
	expect(notices).toBe(1);
	await poll();
	await poll();
	await poll();
	expect(notices).toBe(1);
	await poll();
	expect(notices).toBe(2);
});
