# MROW RTS

A prototype of a hero-shooter team fight played as an esports captain. One captain versus one captain, solo against a bot first. The current build is a 3v3 test arena, not the final 6v6 format.

- Open the [Game Bible](GAMEBIBLE.md) for the current design and what remains open.
- Start locally with Node 24, `npm ci`, and `npm run dev`.
- Check a change with `npm test` and `npm run build`.
- No accounts, networking, data collection, or third-party game assets.

## Browser playtest on GitHub Pages

In the repo's **Settings → Pages**, choose **GitHub Actions** as the source. Push this project to `main` or run **Test and deploy playtest** manually. Pull requests run the tests and build, but do not deploy. The live URL appears on the workflow's deploy job.

## What to try

Play **Hold the line**, then rematch with the same opening. Use **Push** to contest, right-click open ground to reposition a selected hero, click an enemy to focus them, and call the selected hero's ability with **Q**. In the **Flank pressure** opening, check whether you can read and answer the bot's side route without rushing your inputs.

The prototype uses knockout and an objective clock. It doesn't yet implement respawns, a full convoy match, selection and bans, hero swapping, ultimate charge, or PvP. All tuning values are provisional.
