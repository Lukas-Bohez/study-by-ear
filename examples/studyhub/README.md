# StudyHub

StudyHub is a dashboard for students who follow courses from different years. It shows which lessons and deadlines need attention, how each course is going, and what is new or urgent. The student and all data are invented.

It is the worked example of the Interaction Design course in [Study by Ear](../../README.md): the lessons explain an idea, this code shows it in a real interface. It is an English edition of a [Dutch school project](https://github.com/Lukas-Bohez/studyhub).

## Start

```sh
npm ci
npm run dev
```

`npm run lint` checks the code. `npm run build:pages` builds a version that works in any folder of a static host.

## Where to look

| You want to see | Open |
|---|---|
| Container queries, `:has()`, `@starting-style`, view transitions, grid | [`src/styles/features.css`](src/styles/features.css) |
| Design tokens in two layers, light and dark in one line | [`src/styles/tokens.css`](src/styles/tokens.css) |
| Routes, links and view transitions in React | [`src/router.js`](src/router.js) |
| Forms with labels, hints and useful errors | [`src/components/forms`](src/components/forms) |
| A chart in SVG that a screen reader can explain | [`src/components/charts/ScoreChart`](src/components/charts/ScoreChart) |
| A timer with a pure function for its rules | [`src/components/dashboard/PomodoroCard`](src/components/dashboard/PomodoroCard) |

## Try it

1. Click the moon. The new theme grows out of the button in a circle.
2. Open a course card. The card grows into the detail page.
3. On Results, switch between Week and Semester. The bars and the description for screen readers change together.
4. Check off a goal on Study plan. `:has()` styles the whole row.
5. Make the Today card narrow. The label moves, because the card measures itself.
6. Add an assignment without a title. The error says how to fix it, and the field gets the focus.
7. Use only Tab, Space and Enter. Everything still works.

In Settings, “Slow down animations” makes them last 65% longer, which is handy when you explain them. “Reduce animations” turns them nearly off.

## Licence

[MIT](LICENSE)
