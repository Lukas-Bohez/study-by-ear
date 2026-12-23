# Contributing

Corrections are welcome, also small ones. A wrong statement in a lesson is the most useful thing to report.

## Change a lesson

1. Edit the file in `content/`, and its Dutch twin in `content/nl/`. Both need the same blocks in the same order, because the player keeps its place when somebody changes the language. A test checks this.
2. `npm run voice` records only the sentences that changed.
3. `npm run check` has to pass.

You cannot record? Send the text anyway. A lesson without an up-to-date recording is read by the voice of the browser until somebody records it.

## How a lesson is written

- Start with what the reader will recognise, then explain it. Short sentences: people hear this while walking.
- `**Q.**` starts a question. The answer is the next paragraph.
- Give a piece of code its own pronunciation when the voice gets it wrong: `` `$lt`{dollar L T} ``.
- Practice questions are our own. Do not add questions, slides or texts from a school or an exam.

```text
? A question for the quiz
+ The right answer
- A wrong answer
- Another wrong answer
! Why the right answer is right
```

## Add a language

Add it to `LANGUAGES` in `scripts/lessons.mjs`, translate `content/strings.json`, and make a folder in `content/` with the lessons, `courses.json` and `home.html`. Its pronunciation goes in a file next to `scripts/speech-nl.mjs`.
