# Beakers & Beasts!

Tabletop-style dungeon crawl that reviews all of CHEM 3A. Original world, heroes, beasts, spells and art. Live at https://itsdrdan.github.io/beakersbeasts/ and on the Study Hub (approved by Dr. Dan 2026-12-24).

Current version: 1.9

- **Chemistry decides, dice decorate.** A right answer always hits, blocks or opens. The die only adds bonus damage, coins or better loot after a right answer. A wrong answer always says why.
- **Two lengths:** ⚡ Quick (the default, about 10 minutes, 11 to 21 questions in bot runs: 6 rooms, 1 seal, a shorter boss) and Full (12 rooms, 3 seals, 32 to 48 questions). The Daily Dungeon is always quick.
- **A full delve:** 12 random rooms. Collect 3 seals (beasts, sealed door, chasm, mirror) to open the boss door. Camp, treasure and Fitch's stall are optional.
- **Moves:** Strike (question bank), Block (match the bolt to a shield), and Spells that cost 2 charge: Shatter, Chain Spark, True Aim, Leap Strike, Forge Bolt, Balance Blast. Bosses hide behind a rune shield that must be broken twice.
- **Modes:** 🕯️ Apprentice Hall (8 lessons) → 🏰 Delve (5 floors or any chapters), 📅 Daily Dungeon (same for everyone), 🪞 Mirror Room (missed ideas, shared `ddReplay`) → 📜 The Trial (final exam prep: one question per chapter, one try, no hints; or only Chapters 1 to N, 10 questions or more).
- **🔎 Why it worked:** after a beast is tamed, one question asks why its trick works (`WHY` in `assets/world.js`, two per beast). No hearts at risk. A beast stops asking once both were right on the first try. Review key `w:beast:n`.
- **📽️ Class Boss (card at the bottom of the home page):** open `class/` on the projector; students join at `join/` with a QR code or a 5-letter code. Six colossal bosses, any mix of chapters, 4 to 12 questions. Each question takes away as many points as the percent of the class that is right; the boss starts with 60 × the number of questions. When the first vote is under 80%, the answer stays hidden and the teacher can choose "Talk, then vote again" (only the second vote counts). The end screen lists chapters under 70% with a practice QR code, and every question with its most picked wrong answer. A clicker or the right arrow presses the main button. Not graded, tracked or reported; closing the room deletes it with the nicknames. It uses the Final Boss phone link (`finalexam/assets/cgnet.js`) and its Firebase rules, unchanged. Phones get only question ids, never text. Code: `assets/classboss.js`, `assets/classboss.css`; test: `node tools/check-class.js [screenshot folder]`; try it in one browser with `?net=local`.
- **🛡️ My hero (v1.9, home page):** the student's pixel hero, the same one that stands in the Class Boss army. Eight pieces of gear are earned in the solo game: Red Cape (tame a beast), Slime Pal, Golden Tools, Star Sparkles, Crown, Ember Wings (bosses of Floors 1 to 5), Owl Pal (3 beasts at Bronze) and Golden Glow (12 of 14 on the Trial). Looks only: gear never changes damage. A 4-character hero code carries the hero and gear to another device or out of Canvas; it holds no name or score. Code: `assets/hero.js` and `assets/pixels.js`; phones send worn gear as `tv`, a number the Firebase rules already allow.
- **Class Boss questions (v1.9):** about half come from the bank and half are made up fresh by `assets/classq.js`, which turns the solo game's calculations, orders, formulas and balancing into four choices, each wrong one a named student mistake. The id holds the maker and seed, so host and phones build the same question. Setup has Calculations: Yes / No; a calculation question gets 30 more seconds.
- **🐾 Rematches (spaced review):** a tamed beast comes back after 2 days for three questions from its chapter (Strike, Block, Spell). Two first-try answers raise its rank and lengthen the gap: 🥉 5 days, 🥈 14, 🥇 30. Fewer than two: it returns tomorrow and keeps its rank. Taming a due beast in a dungeon with two thirds of its chapter questions right on the first try counts too, and new dungeons (not the Daily) pick due beasts first. Saved in `J.back[beast] = [rank, day due]`; code: `backs()`, `backDue()`, `backDone()`, `rematch()`.
- **🎯 My weakest:** builds a dungeon from up to three chapters under 80% on at least 3 recent first tries.
- **Heroes** change play, not the chemistry: Tamsin (+2 hearts), Osric (still rolls after a hint), Pippa (starts with a Spell), Sol (heals after fights). The companion helps once a fight.
- **No clock** unless a student turns on Swift Block in Settings.
- **Files:** `assets/chem.js` (generated questions and grading), `assets/world.js` (floors, beasts, gear, map maker), `assets/bank.js` (offline bank questions, written by `tools/build-bank.js`; the live bank in `questionbank` is used when it loads), `assets/game.js`, `assets/game.css`, `assets/art/`.
- **Deep links:** `?mode=learn|delve|daily|mirror|trial`, `?floor=1..5`, `?len=quick|full`, `?try=why:1..28`, `?ch=4,5`, `?level=story|hero|legend`, `?try=<move>:<chapter>` (moves: mc, guard, taps, order, dial, bridge, forge, balance), `&beast=1..28` puts that beast in every beast room (with `ch`), `&go` starts at once, `&mute=1&preview=1` for tests, `&fast` shortens animations, `&snap` uses only the offline bank.
- **Shared pieces:** chemparse, tour.v2, calc.v2, track, present (Class Game), project (`?project`), embed (ddView), party, replay.
- **Vetting:** `vet.html` (rebuild with `node tools/make-vet.js`). The Study Hub entry is in `games/data/hub.js`.

## Checks

- `node tools/check.js`: 168,000 generated questions (one right answer, no repeats, planks and charges and atoms re-worked, slips never graded right), every bank question, 4,000 maps (no dead ends).
- `node tools/check-play.js [moves|delve|quick|modes] [phone,sideways,desktop,small,projector,tablet] [1/3]`: a bot plays with real taps, sometimes answers wrong, and checks sizes, buttons and the Next button.

## Which chapter a bank question belongs to

`MOVE` in `assets/chem.js` follows the live CHEM 3A textbook, because the shared bank files some items elsewhere: matter questions are in Ch 2, 4, 7 and 8 (never Ch 1), temperature conversions in Ch 1, and all gas, solution and heat stoichiometry in Ch 11. `tools/check.js` fails if the bank gains a matter question with no chapter here.

## Versions

- v1.8 (2026-12-24): Dr. Dan's idea: every student in a Class Boss picks a tiny pixel hero (8 classes, short or long hair, 6 color sets, or 🎲 Surprise me). The hero stands by the nickname, in the class army in front of the boss, and on the student's phone. Drawn in code by `assets/pixels.js`; one number (0 to 95) in the player's `m`, which the Firebase rules already allow. Nobody is marked right or wrong on the big screen.
- v1.7.1 (2026-12-24): Class Boss worked in Dr. Dan's test with real phones, so the home page links to it (join or start), with a tour step and a tip.
- v1.7 (2026-12-24): 📽️ Class Boss, a test version for the projector and students' phones, with six colossal bosses (ChatGPT art). An equation inside a question now sits on its own line everywhere (it used to run into the next sentence).
- v1.6 (2026-12-24): 🐾 beasts come back for spaced rematches with Bronze, Silver and Gold ranks. Block questions on solubility, gas laws and oxidation lost their giveaway third choice, and the thinnest wrong-answer notes now give the reason.
- v1.5 (2026-12-24): ⚡ Quick start at the top of the page on phones and tablets (last choices, one tap; new students get lesson 1), and the start button stays in reach while choosing. Map finds: a hidden room after 5 first-try answers in a row (8 in a full delve) with one of three crystals (`W.BOONS`, kept in `run.boon`), one elite beast that can always be skipped (`W.elites`, `room.el`), and a fork with a safe Lantern path and a risky Thorn path. On big screens the map panel shows nearby beasts and their tricks, gear, and chapters to work on (`deskInfo()`). Older saved runs still open.
- v1.4 (2026-12-24): 🗺️ a real dungeon map: a painted cave floor for each area (`mapground-1..5`), rooms seen from above (`node-*`), winding tunnels, fog over unexplored rooms, and both heroes walk the tunnels. The random map maker (`W.makeMap`) did not change, so saved runs and the Daily Dungeon still work; `mapGeo()` places the rooms and `walk()` moves the party.
- v1.3 (2026-12-24): ⚡ Quick delves and a shorter Daily Dungeon, 🔎 Why it worked questions (56), 🎯 My weakest chapters, and the Mirror Room count now shows as soon as the page opens. After "So close!" the next number starts a fresh answer.
- v1.2 (2026-12-23): 14 new beasts, a second one for every chapter, each with its own trick; the Trial can stop at the chapter class has reached; 51 bank questions moved to the chapter that teaches them and 4 left out.
- v1.1 (2026-12-23): every beast has its own trick, boss last stands (linked three-step problems), combos, charged Spells, and fixes for projector and Class Game use.
- v1.0 (2026-12-23): first playable version.
