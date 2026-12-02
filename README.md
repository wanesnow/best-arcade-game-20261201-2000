# Stormloom — weave the wild

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/wanesnow/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/wanesnow/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

An original arcade game for the [make.fun arcade bounty](https://make.fun/bounty/best-arcade-game-20261201-2000). It runs in a desktop browser from static files with no network request, played with keyboard and mouse.

You are a little shuttle in an untamed sky. Hold to lay a gold thread, loop around mint storm seeds, and return to your anchor to harvest. Coral thorns cut live thread — but trapping one pays extra. A big catch earns a group bonus; consecutive catches build a timed chain up to ×5.

## Play

Run `node serve.ts --port 8080` and open `http://localhost:8080`, or serve `game/` with any static HTTP server. No install, build, remote assets, or network calls are required. The game uses original procedural Canvas art and synthesized audio.

- Mouse or WASD/arrows: steer the shuttle.
- Hold Space or left mouse: weave. Return to the gold anchor to close the loop.
- Enter/click: start; Enter/R: restart instantly.
- Escape/P: pause; M: mute. Best score and mute preference save locally when storage is available.

Three lives, endless escalating storms. Wave 2 introduces telegraphed scissor storms; wave 3 awakens pursuing hunter thorns; from wave 4, scissor fronts alternate across and down the field. A two-second marked corridor, directional arrows and countdown show where each blade will travel. Each life lost has an explicit cause and a 2.5-second grace period. Thread has a visible length budget; releasing an open loop safely cancels it.

Seeds inside your live loop light up gold. The live catch preview shows exactly what closing now would earn, including the next chain multiplier and any trapped thorns. A cut flashes the old thread coral and bursts at the cutting threat, so mistakes are readable rather than mysterious.

A mature thorn approaching an exposed piece of thread lights that segment coral before it cuts. The thread panel asks you to close or release; releasing safely abandons the open loop. The alert honors the protected shuttle tip and post-hit immunity, and changes neither the collision rules nor the score.

Either weave button can stay held when you release the other. Self-crossing loops use the same even-odd regions for their visual fill, preview, and harvest; two opposite-winding lobes still catch their seeds. Storm-clear bonuses are shown separately from the catch reward, and the corner counts lives numerically as well as with gems.

Mouse weaving follows the physical button even if the browser hands off pointer capture. Releasing outside the canvas still ends the press, and re-entering after a missed release clears it; a separately held Space key stays independent.

From storm 5, the seeds gather into petal drifts, braided lanes and twin orbits. Later cycles rotate the arrangements. The same one-rule loop catches them all: take a quick precision catch, or risk a larger weave across several groups. The first four storms keep their familiar learning layouts; scores, enemy caps and collision rules do not change.

Successful catches briefly bloom into stitched mint rosettes; tamed thorns make gold flowers. These earned flourishes stay behind the live seeds and hazards and fade with the harvest flash. They never collide, cost thread, change scores or consume randomness.

The title screen teaches the same rule with three moving thread diagrams: hold and weave, loop the seeds, then return to the gold anchor. The lesson is a drawing, not a forced tutorial; Enter or click starts immediately.

Filled mint seedpods and faceted coral cutting thorns keep targets distinct at a glance. Enclosing a pod turns it gold; enclosing a thorn marks its spindle with a gold ring. Hunter thorns retain a directional eye, and newly arriving hazards retain their visible spawn warning.

## Scoring

A seed is worth 100, a captured thorn 350, and a catch of `n` objects adds `15 × n²`. The entire catch is multiplied by your chain (up to ×5); the next catch must arrive within 11 seconds. Clearing a storm pays a bonus and raises the next harvest target. Touching a thorn, or letting a thorn/scissor storm cut your live thread, costs one life and resets the chain.

## Hand-in

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies the static game and four real browser screenshots, then writes the canonical dossier using the unchanged required library. The hand-in is deterministic and uses only Node's standard library. Original game source is split by job: controls, simulation, geometry, seed formations, audio, renderer, storm sprites, harvest stitches, and the title lesson.
