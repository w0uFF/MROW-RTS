# Competitive references for MROW RTS

## Official rules vs. captain decisions

- **Objective:** Overwatch [Escort](https://overwatch.blizzard.com/en-us/news/20119626/) is payload attack/defend; Hybrid adds an initial capture. Blizzard's [historical competitive overview](https://overwatch.blizzard.com/en-us/news/20167051/welcome-to-competitive-play/) describes checkpoint scoring and comparing partial payload progress. Marvel Rivals [Ignite Stage 1 rules](https://www.marvelrivals.com/Marvel_Rivals_Ignite_2026_Rules_Stage1_2026.5.9_V2.0.pdf) list Convoy, Convergence and Domination as distinct. For MROW: prioritize Convoy, swap sides and compare progress; treat checkpoints, time bank and overtime as explicit design choices, not assumed copies.
- **Draft:** Rivals' [Tournament Room Guide](https://www.marvelrivals.com/news/20250701/42745_1229373.html) describes distinct ban/pick presets for different formats, and Blizzard's [Competitive Hero Bans overview](https://overwatch.blizzard.com/en-us/news/24197272/directors-take-introducing-hero-bans-for-competitive-play/) explains team-based voting. Do not copy season-specific counts or equate ranked with tournament play. MROW needs choices that affect compositions and counterpicks, not a voting simulation for one captain.
- **Ult economy:** NetEase's [March 2026 balance note](https://www.marvelrivals.com/m/balancepost/20260316/41667_1291227.html) describes ultimate gain from combat and passive generation, and how cadence changes engagements. Blizzard's [historical swap notes](https://overwatch.blizzard.com/en-us/news/patch-notes/live/2023/12/) explain why some charge carries over when changing heroes. For MROW: saving, trading and staggering ults should matter; do not adopt either game's percentages. The first conditional-call drill gives each relevant hero one use so it tests the call rather than charge rates.
- **Observability:** Blizzard's [February 2026 notes](https://overwatch.blizzard.com/en-us/news/patch-notes/live/2026/02/) describe contextual calls for defensive setup and an unnoticed payload push. A hero reports observable events; the captain decides what to do. Do not expose hidden opponent ult percentages or invisible positions in the captain view. The bot uses the same legal order and trigger interface.
- **Comms references for follow-up review:** [Rivals Ignite comms from 100 Thieves](https://www.youtube.com/watch?v=kWNH6reXuNM) and [Overwatch League Inside the Comms](https://www.youtube.com/watch?v=v7MKVNmhrAg). These are examples of team communication, not official rules or claims about a current meta.

## Calls as actions, not coordinates

The following are proposed MROW behaviors and playtest criteria, not assertions about either game's controls.

| Captain's call | What the heroes decide | What the captain reads |
| --- | --- | --- |
| Hold high ground / contest their high ground | Pick a reachable angle; hold it, or deny the enemy's angle without blindly crossing into fire | Which lane the position covers; whether it is held, contested or blocked |
| Peel for our support | Move to break contact, draw pressure or interrupt the threat | Who is threatened; whether the support can disengage |
| Pressure an off-angle / flank their backline | Find a separate lane or a deeper route; wait for an agreed engage | Is the route viable and does the team still have sight of the flanker? |
| Poke, then commit / dive together | Apply pressure from cover, then collapse after the specified trigger | Are the key heroes in position and the enemy counter cooldown spent? |
| Back out and regroup | Retreat toward safety together instead of re-entering one by one (staggering) | Who is safe and who is still cut off |
| Answer their DPS ult with Support 1; Support 2 holds | Trigger the assigned response only on the observable cast; do not burn the backup silently | Armed, fired, blocked or cancelled; what resources remain |
| Escort / touch cart | Maintain presence or contest briefly without dragging the entire team to the objective | Whether time or cargo position actually changes |

The target is a full Convoy round with no mandatory unit placement. Test several distinct decisions against the same bot setup before expanding the roster or building PvP.
