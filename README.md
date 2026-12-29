# GRE, revisited

GRE practice for the fun of it: maths, English and the essay, whenever you feel like it. No account, no schedule, no streak to protect.

![The map: what the GRE is made of, and why each part is there](docs/map.png)

## Start

Open `index.html` in a browser. There is nothing to install or build, and it works offline.

To play from any device, turn on GitHub Pages for this repository (Settings, Pages, deploy from the branch root).

## What's inside

- **Map.** A graph of what the test is made of and why each part is there. Trunks are as thick as their share of the clock. Every topic has a bubble that fills in with the right answers among your last ten, so the graph is also your progress map.
- **Practice.** Pick a topic, a length and a level, or press *Surprise me*. Each answer comes with an explanation, and common wrong answers get a note on what probably went wrong. Missed questions wait in a pile for another go.
- **Test style.** Two timed sections with the real counts: 12 questions, then 15. The second adjusts to the first. The cut-offs here are a guess, since ETS does not publish its own.
- **Words.** 172 cards. Words you miss come back soon; words you know come back less and less often.
- **Essay.** Original *Analyze an Issue* prompts, an optional 30-minute clock and a checklist for reading your work back.
- **Progress.** Days you came by, results and pace by topic, and recent rounds.

Keys: letters or numbers choose an answer, and Enter checks it and moves on.

## The questions

| | Where they come from |
|---|---|
| Maths | 74 generators across 15 topics, with fresh numbers every time |
| English | 80 sentence questions and 11 passages with 34 questions, written for this project |

All are original and imitate the test's formats and level. They are not real GRE questions, and this project is not connected to ETS. For official practice tests, go to [ets.org/gre](https://www.ets.org/gre). The format follows the [published test structure](https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html). ETS does not publish an exact split by maths topic, so the map does not show one.

## Your progress

It is stored in your browser, on your device, and sent nowhere. Use *Progress, Save a copy* to back it up or move it to another device.

## Adding questions

- **English:** add an entry to `js/verbal-completion.js`, `js/verbal-equivalence.js` or `js/verbal-reading.js`. Put the right answer first; the app shuffles the choices.
- **Maths:** add a `gen(...)` to one of the `js/quant-*.js` files. Return the answer, some tempting wrong ones, an explanation, and a `check` that reaches the answer by a different route.
- **Words:** add a line to `js/words.js`.

Then run the tests, which need only Node:

```
node test/run.js
```

They generate tens of thousands of maths questions and solve each one a second way. For quantitative comparisons, they try hundreds of values that satisfy the condition and see which answer holds.

Fonts: Archivo and STIX Two Text, both under the SIL Open Font License (see `fonts/`).
