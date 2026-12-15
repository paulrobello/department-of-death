import type { Actions, Model } from "./contract";
import {
	type Clerk,
	type Post,
	type Shelf,
	type Trophy,
	candidates,
	posts,
	postIds,
	bonuses,
	stationed,
	move,
	trophies,
} from "./personnel";
import { busy } from "./field";
import { staffPortrait } from "./staff-art";
import { dispatch } from "./mailroom";
import { officeArt } from "./office-art";
import { decorChoices, type DecorAction } from "./decor";
import "./people.css";

const number = (amount: number) =>
	amount.toLocaleString("en-US", { maximumFractionDigits: 3 });
const clerks = Object.keys(candidates) as Clerk[];
const collection = Object.keys(trophies) as Trophy[];
const lift = '<button data-floor="elevator">↑ Elevator</button>';
export function peopleView(
	actions: Pick<Actions, "buy" | "assign" | "decorate" | "display" | "hire">,
) {
	let clerk: Clerk = "mabel";
	let post: Post | null | undefined;
	let shelf: Shelf = [];
	let item: Trophy | null = null;
	let saved = false;
	let preview: DecorAction | null = null;
	let category: DecorAction["kind"] | null = null;

	function begin(model: Model): void {
		post = undefined;
		shelf = [...model.staff.shelf];
		item = null;
		saved = false;
		preview = null;
		category = null;
	}
	function roster(model: Model): string {
		const staff = model.staff;
		const person = candidates[clerk];
		const hired = staff.hired.includes(clerk);
		const current = stationed(staff, clerk);
		const owned = model.skills.filter((s) => s.owned).map((s) => s.id);
		const before = bonuses(staff.posts, owned, staff.remembered);
		const proposed =
			post === undefined ? staff.posts : move(staff, clerk, post);
		const after = bonuses(proposed, owned, staff.remembered);
		const change = model.mail.live
			? dispatch(model.mail.live, owned, proposed, busy(model.field, "mabel"))
					.rate - model.mailRate
			: 0;
		const replaced = post && staff.posts[post];
		const figures = (value: number, delta: number) =>
			`${number(value)}${delta ? ` → ${number(value + delta)}` : ""}`;
		const profiles = clerks
			.filter((id) => id !== "scout" || staff.hired.includes(id))
			.map((id) => {
				const position = stationed(staff, id);
				const tag = busy(model.field, id)
					? "In field"
					: position
						? posts[position]
						: staff.hired.includes(id)
							? "On call"
							: `${number(candidates[id].price)} souls`;
				return `<button data-clerk="${id}" aria-pressed="${id === clerk}">${staffPortrait(id)}<strong>${candidates[id].name}</strong><small>${tag}</small></button>`;
			})
			.join("");
		const locations = postIds
			.map(
				(id) =>
					`<button data-post="${id}" aria-pressed="${post === id}" ${current === id ? "disabled" : ""}>${posts[id]}<small>+${person[id]} base · ${staff.posts[id] ? candidates[staff.posts[id]].name : "Vacant"}</small></button>`,
			)
			.join("");
		const courses = model.skills
			.filter((s) => s.id.startsWith("P") || s.id === "L3")
			.map(
				(s) => `<article><strong>${s.name}</strong><p>${s.effect}</p>
 ${s.requires.length ? `<small>Requires ${s.requires.map((id) => model.skills.find((n) => n.id === id)?.name).join(" + ")}</small>` : ""}
 <div class="buttons"><button data-course="${s.id}" ${s.affordable ? "" : "disabled"}>${s.owned ? "Filed" : `${s.affordable ? "Buy · " : ""}${number(s.price)} souls`}</button></div></article>`,
			)
			.join("");
		return `<section class="people"><div class="floor-banner">${lift}<span>Duty roster</span><button data-floor="private-office">My office ↗</button></div>
 ${staff.remembered ? `<p class="callback">${candidates[staff.remembered].name} remembers the last shift. Their stamp bonus is doubled, even without On the Job.</p>` : ""}
 ${staff.trainee ? `<p class="callback">${candidates[staff.trainee].name} will keep counter training next shift.</p>` : ""}
 <div class="badges">${profiles}</div>
 <section class="folder"><h3>${person.name} · ${person.title}</h3><p>${person.bio}</p>
 <p class="wish">${staff.fulfilled.includes(clerk) ? person.story : `“${person.wish}”`}</p>
 ${
		busy(model.field, clerk)
			? '<p>On assignment. Collect the field report to release this clerk.</p><div class="buttons"><button data-floor="field-operations">Field Operations</button></div>'
			: hired
				? `<p>${staff.active ? "Choose a post to preview the move." : "Give Mabel her first assignment to open Personnel skills. It’s free."}</p>
 <div class="postings">${locations}</div>
 <div class="forecast" aria-live="polite"><div>Per stamp<strong>${figures(model.manual, after.stamp - before.stamp)}</strong></div><div>Per second<strong>${figures(model.auto, after.auto - before.auto + change)}</strong></div><div>Ruling bonus<strong>${figures(before.appeal, after.appeal - before.appeal)}</strong></div></div>
 ${change ? `<p>Union Break coverage ${change > 0 ? "starts" : "ends"} with this move.</p>` : ""}
 ${replaced ? `<p>${candidates[replaced].name} will return to the relief pool.</p>` : ""}
 <div class="buttons">${current ? `<button data-post="bench">Take off duty</button>` : ""}${post !== undefined ? `<button id="confirm-post">${post ? `Assign to ${posts[post]}` : "Confirm removal"}</button>` : ""}</div>`
				: `<p>Stamp +${person.stamp} · Sorting +${person.auto}/sec · Appeals +${person.appeal}</p>
 <div class="buttons"><button id="hire-clerk" ${!staff.active || model.wallet < person.price ? "disabled" : ""}>Hire permanently · ${person.price} souls</button></div>
 ${staff.active ? "" : "Assign Mabel first."}`
 }
 </section>
 <div class="floor-banner"><span>Training · This shift</span><button data-floor="chart">Org chart ↗</button></div>
 <section class="appeal-skills">${courses}</section></section>`;
	}
	function office(model: Model): string {
		const dirty = shelf.some((id, i) => id !== model.staff.shelf[i]);
		const positions = shelf
			.map(
				(id, i) =>
					`<button data-slot="${i}" ${!item && !id ? "disabled" : ""}>${["Left", "Centre", "Right"][i]}<small>${id ? trophies[id][0] : "Empty"}</small></button>`,
			)
			.join("");
		const inventory = collection
			.map(
				(id) =>
					`<button data-item="${id}" aria-pressed="${id === item}" ${model.trophies.includes(id) ? "" : "disabled"}>${trophies[id][0]}<small>${!model.trophies.includes(id) ? trophies[id][1] : shelf.includes(id) ? "On display" : "In storage"}</small></button>`,
			)
			.join("");
		const decor = preview
			? { ...model.decor, [preview.kind]: preview.id }
			: model.decor;
		const offer = preview
			? decorChoices[preview.kind].find(([id]) => id === preview?.id)
			: null;
		const cost = offer && !model.decor.owned.includes(offer[0]) ? offer[2] : 0;
		const decorSection = (kind: DecorAction["kind"], title: string) =>
			`<fieldset class="decor-group"><legend>${title}</legend><div class="decor-choices">${decorChoices[
				kind
			]
				.map(([id, name, cost]) => {
					const owned = decor.owned.includes(id);
					return `<button data-decor-kind="${kind}" data-decor-id="${id}" aria-pressed="${decor[kind] === id}" >${name}<small>${owned && cost ? "Owned · equip free" : cost ? `${cost} souls` : "Free"}</small></button>`;
				})
				.join("")}</div></fieldset>`;
		return `<section class="people office-room"><div class="floor-banner">${lift}<span>Personal effects</span><button data-floor="personnel" ${model.departments.includes("Personnel") ? "" : "disabled"}>Personnel ↗</button></div>
 <div class="office-scene">${officeArt(shelf, decor)}</div>
 <div class="buttons decor-tabs">${(["furniture", "lighting", "window"] as const).map((kind) => `<button data-decor-tab="${kind}" aria-pressed="${category === kind}">${kind}</button>`).join("")}</div>
 ${category ? `<section class="decor-panel" aria-label="Office decoration">${decorSection(category, `Preview · ${category}`)}${offer ? `<div class="buttons"><button data-cost="${cost}" id="equip" ${model.wallet < cost ? "disabled" : ""}>${cost ? `Buy · ${cost} souls` : "Equip free"} · ${offer[1]}</button><button id="undo-preview">Cancel</button></div>` : ""}</section>` : ""}
 <div class="postings">${positions}</div>
 <p class="shelf-message" aria-live="polite">${saved ? "Display saved." : item ? `Choose a spot for the ${trophies[item][0].toLowerCase()}. Any item there returns to storage.` : "Select a trophy, then a spot. Select an occupied spot alone to store it."}</p>
 <div class="collection">${inventory}</div><div class="buttons"><button id="save-office" ${dirty ? "" : "disabled"}>Save display</button>
 <button id="cancel-office" ${dirty || item ? "" : "disabled"}>Undo changes</button></div></section>`;
	}
	function click(button: HTMLButtonElement, model: Model): boolean {
		const { dataset: d, id } = button;
		if (d.clerk) {
			clerk = d.clerk as Clerk;
			post = undefined;
		} else if (d.post) post = d.post === "bench" ? null : (d.post as Post);
		else if (id === "confirm-post" && post !== undefined) {
			const target = post;
			post = undefined;
			actions.assign(clerk, target);
		} else if (id === "hire-clerk") actions.hire(clerk);
		else if (d.course) actions.buy(d.course);
		else if (
			d.decorTab === "furniture" ||
			d.decorTab === "lighting" ||
			d.decorTab === "window"
		) {
			category = category === d.decorTab ? null : d.decorTab;
			preview = null;
		} else if (category && d.decorKind === category && d.decorId) {
			preview =
				model.decor[category] === d.decorId
					? null
					: { kind: category, id: d.decorId };
		} else if (id === "undo-preview") preview = null;
		else if (id === "equip" && preview) {
			const choice = preview;
			preview = null;
			actions.decorate(choice);
		} else if (d.item) {
			saved = false;
			item = item === d.item ? null : (d.item as Trophy);
		} else if (d.slot !== undefined) {
			saved = false;
			const slot = Number(d.slot);
			if (item) shelf = shelf.map((t) => (t === item ? null : t));
			shelf[slot] = item;
			item = null;
		} else if (id === "cancel-office") begin(model);
		else if (id === "save-office") {
			item = null;
			actions.display(shelf);
			saved = true;
		} else return false;
		return true;
	}
	return { begin, roster, office, click };
}
