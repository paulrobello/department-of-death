# What Fun Under Five looks for in incremental games

I reviewed nine videos from [Fun Under Five](https://www.youtube.com/@fununderfive/videos) using YouTube’s original English caption tracks. The links start near each comment. These are paraphrases of the reviewer’s reactions, with our design decisions in a separate column. Automatic captions can mishear words. The reviewer was playing other games and has not evaluated these changes.

| ID | What the reviewer liked, disliked or wanted | Department of Death response |
| --- | --- | --- |
| F1 | In [Dealer’s Dice at 37:34](https://www.youtube.com/watch?v=-z7EFAOKH6A&t=2254s), he wants to build around one strategy and dislikes being pushed into buying everything. | Make each poster favor a different activity. Allow free swaps. Late-game funding can go entirely into stamping or automation. |
| F2 | In [The Incremental YoYo Game at 49:06](https://www.youtube.com/watch?v=LX9bhIVdGGc&t=2946s), he wants a shop between stages and criticizes a level selector that lacks explanatory text. | Show unspent packages on the Shift button after restructuring. Keep prices and effects visible where the packages are spent. Leave the desk playable without a forced shop visit. |
| F3 | In [the fruit game at 2:18:34](https://www.youtube.com/watch?v=hn67jOCUh54&t=8314s), he likes finding more useful upgrades even after skipping many branches. | The Mailroom adds a separate branch with optional cross-training. The basic route needs no prior purchases. |
| F4 | In [The Fastest I’ve Ever Broken an Incremental Game at 38:41](https://www.youtube.com/watch?v=ukp2p5QbyZA&t=2321s), he contrasts a slow opening with a rapid acceleration after one especially strong purchase. | Keep a cheap active-play option. Rest in Pieces grants a triple fifth stamp even without Cause of Death by Committee. Owning both makes the fifth stamp five times the base. |
| F5 | In [the fishing segment at 2:23:37](https://www.youtube.com/watch?v=hXNEDyBHVjc&t=8617s), he wants automation for a repetitive task. At [2:31:41](https://www.youtube.com/watch?v=hXNEDyBHVjc&t=9101s) he also sees value in background play. | Automate a filed mail route while the player visits other rooms. Keep the owner’s focus rule. All production stops when the page loses focus. |
| F6 | In [A worthy incremental game at 2:33:07](https://www.youtube.com/watch?v=zanQOwQXj2Q&t=9187s), he questions upgrade limits and describes a late stretch where income barely moves a very expensive goal. | Add repeatable investments after the two package unlocks. Offer a single purchase for a pinned path so a player can rebuild earlier branches quickly. |
| F7 | In [Alice’s Gaze at 1:00:22](https://www.youtube.com/watch?v=DIDPGwTQSLs&t=3622s), he likes several mechanics but finds the uniformly mellow music sleepy. | Keep distinct activity themes and the player’s music selector. The Mailroom uses the faster conveyor theme. No new recordings were needed. |
| F8 | In [Click the Button at 1:13:47](https://www.youtube.com/watch?v=Qfp0YmXPc1w&t=4427s), he singles out upgrades that start interacting and merging later in play. | Union Break links the Personnel and Mailroom trees. Staffing Mabel elsewhere costs the coverage bonus, shown in the assignment preview. |
| F9 | In [Don’t You Dare Stop Cutting the Trees at 1:21:29](https://www.youtube.com/watch?v=qweFAypGLP0&t=4889s), he wants a continuing use for surplus field points, for example reducing cooldowns. | Give surplus Severance Packages a permanent use without adding a new currency. Unspent packages can still be banked. |

## How to check the changes

Use the [progression guide](progression.md) for prices and the [acceptance matrix](../PRD.md#regression-coverage) for automated checks. For a player session, start with a fresh browser profile, then revisit the same save after restructuring. Record the player’s next goal and what made them choose it.

## What to check during play

- Does the first poster change the next purchase a player chooses?
- Can players find the package choices after a reset without a tutorial?
- Do players recognize why a routing change or staff move affected earnings?
- Track time to the next useful purchase before and after restructuring. The features above address the reported friction. Whether they improve pacing here remains a playtest question.
