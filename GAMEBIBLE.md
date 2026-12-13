# MROW RTS — Game Bible

Status: living design. The decisions below describe the game we want to make. Prototype settings are tests, not promises.

## The pitch

Two captains, two teams. Play a hero-shooter team fight as the esports captain rather than as one of its heroes. You draft, ban, swap, and call the plays. Your team handles aiming, firing, basic healing, and finding positions and moving to carry out your calls. The match is one captain versus one captain, with a target of six original heroes per side. If there's one human player, the other captain is a bot.

## What winning should feel like

- You spotted a weak sightline, called for a peel, or punished a cooldown. You didn't win by issuing the same orders faster.
- Your tank draws attention, your support keeps the push alive, and your flanker arrives when the opposition is vulnerable. You can make that combination happen through coordination, not twitch inputs.
- A player can say why a fight was won or lost: who was isolated, what the enemy committed, and what the team could have done instead.
- Heroes carry out clear orders consistently. A bad call should matter; a good call shouldn't require fighting the controls.

## Before the fight

The captain drafts a team from an original roster with recognizable roles and distinct strengths. Picks and bans should change the opposing options, not produce a single solved draft. A first balance target is that several coherent compositions can win the same objective in different ways. Recognize why the opposing team picked a hero and decide how to answer, not just who ranks highest.

## During the match

**Give tactical orders, not coordinates.** The captain decides what each hero should do, not where every step goes. Examples: tell the damage hero to take high ground, the tank to escort the cargo, or the support to cover a teammate. Heroes choose reachable positions, navigate to them, and adapt as the fight moves while keeping their assignment. A complete round should be playable without dragging units or clicking destinations. Exact-position orders are a prototype tool, not a required input; keep or remove them after testing the new loop.

**Call plays as if speaking to players.** “Take high ground” means claim a useful elevated angle. “Contest their high ground” means pressure or dislodge the enemy controlling that position; the unit can deny their angle from cover rather than automatically running onto the platform. “Cover our tank” means keep useful sightlines to the tank and adapt as they move. The captain can name the relevant position, enemy, or teammate. Heroes decide how to execute and report when they are blocked or need support. A good order should not guarantee success against a stronger position.

**Make assignments readable.** Show what a hero is trying to do, when they reach a useful position, and why an order is blocked. High ground must change the fight through sightlines and exposure, not just label a waypoint. When terrain has several relevant positions, the player should be able to pick a named position without micromanaging the route. Team calls such as advance, disengage, and focus should coordinate the heroes without asking the captain to steer them individually.

**Prepare conditional calls.** The captain can name who acts, on what observable trigger, and in what order. Example: “When the enemy DPS uses their ultimate, Support 1 uses their ultimate first; Support 2 holds theirs.” Show the plan as armed, fired, or blocked. Never use hidden enemy information or silently burn the backup ultimate when the first one cannot fire. The exact fallback and order expiry rules are playtest questions.

**The tactical game stays intact.** Control space, exploit cover and sightlines, read an opponent's composition, count cooldowns, protect vulnerable teammates, line up abilities, and choose whether a fight is worth taking. Timing is still a skill: the aim is decisive timing windows and clear commitments, not rapidly clicking six portraits.

**Swap heroes during a match.** Swapping is a captain's way to answer a composition or match situation. The working proposal is to allow a swap while out of the fight at spawn, not as an instant escape mid-fight. Exact eligibility, how charge carries over, and whether a ban stays in force after the draft are open. Make those effects clear before a player commits.

**Objectives give fights a purpose.** Convoy is the first mode we are building. One team escorts moving cargo and the other contests it. The competitive target has attack/defend side swaps. Domination can coexist later; the fixed-point scrim is retained as a drill, not the primary mode. Use recognizable hero-shooter match structures where they make sense; when reference games differ, pick one rule and explain why it works for captain-versus-captain. Do not copy their characters, abilities verbatim, maps, assets, branding, or UI.

## Opponents and fairness

Every playable milestone works solo versus a bot, with instant rematches. The bot uses the same command interface, cooldowns and information as a human captain. An opening may be scripted for a repeatable exercise; after it, the opponent still responds to the match. Add human PvP only after repeated solo playtests show that the fights and orders are fun and readable.

## First playable slice

- One arena, one contested objective, two repeatable bot openings.
- Three heroes per side solely to test readability: tank, damage and support. This is not a reduction of the 6v6 design target.
- Automatic attacks and healing, free stance calls, focus and free single-hero repositioning. One manually called ability per hero to expose timing and cooldown decisions.
- No draft, bans, player-authored roster, swaps, ultimates, fog of war, full convoy round or networking in this first playtest.
- Test question: can you beat the same opening with a better plan, and can you tell what caused the difference?

## Competitive references

See [competitive references and call vocabulary](docs/COMPETITIVE-REFERENCE.md) for official sources and the MROW decisions they inform. The first conditional-call drill only connects Vesper’s Pulse and Mender’s Shelter; the playbook’s trigger, actor and ordered-action contract is not tied to those heroes.

## Open questions for the playtests

1. Can the captain finish a Convoy round using tactical orders alone, and tell how a call like taking high ground changed the fight?
2. Which information lets a captain read six heroes without needing six simultaneous mouse targets?
3. Which swap and ultimate-charge rules reward adaptation without turning every lost fight into a mandatory swap?
4. Which draft restrictions preserve counterplay without forcing composition mirrors?
5. Does live tempo need a short command queue or a separate practice-speed option?

## How to maintain this file

Update this file with agreed product decisions and agreed changes after playtests; keep experiments labelled as such. Exact values and test expectations belong with the prototype data and tests. Do not treat an untested starting value in the old starter pack as a settled balance decision.
