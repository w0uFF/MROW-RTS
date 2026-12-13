# MROW RTS

A real-time strategy game about calling the shots in a hero-shooter team fight. You play as the esports captain: position your heroes, call focus targets, and decide when to push or retreat. Your team handles the aiming and shooting.

**[Play Captain’s Scrim in your browser](https://w0uff.github.io/MROW-RTS/)**

## Playtest 01: Captain’s Scrim

Command three heroes against a bot in a short arena match. Try **Hold the line** or **Flank pressure**, then rematch to see how a different call changes the fight. Win by holding the objective for 18 seconds or knocking out the opposing team.

- **1–3:** Select a hero.
- **Right-click:** Reposition or call focus on an enemy.
- **Q:** Call the selected hero’s ability.
- **Z / X / C / V:** Push, Hold, Dive, or Retreat.
- **Esc:** Pause.

The current playtest is solo against a bot, with no account required. The long-term target is two captains commanding 6v6 teams, with picks, bans, and mid-match hero swaps. Those features and online PvP aren’t in this build.

## Project

- [Game Bible](GAMEBIBLE.md): design goals, rules, and open questions.
- Run locally with Node.js 24: `npm ci`, then `npm run dev`.
- Run checks with `npm test` and `npm run build`.
