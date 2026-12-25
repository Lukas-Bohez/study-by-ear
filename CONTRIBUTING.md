# Contributing

Corrections are welcome, also small ones. A wrong statement in a lesson is the most useful thing to report.

## Change a lesson

1. Edit the file in `content/`, and its Dutch twin in `content/nl/`. Both need the same blocks in the same order, because the player keeps its place when somebody changes the language. A test checks this.
2. `npm run voice` records only the sentences that changed.
3. `npm run check` has to pass.

You cannot record? Send the text anyway. A lesson without an up-to-date recording is read by the voice of the browser until somebody records it.

## How a lesson is written

- `# Title`, then `% Title for search engines` (not read aloud, at most 70 signs), then `> Summary`.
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

## Exam questions

The questions under the heading `## If the teacher asks` (`## Als de leerkracht het vraagt` in Dutch) also become cards on the page `questions/` of the course. The answer is what somebody could say out loud: what it is, why you use it, and when you do not. `questionList` in `courses.json` gives that page its title, and names the lessons of which every question counts. With `"whole": "all"` that is every question in the course, so write each one so that it makes sense without the lesson around it.

## French in a lesson

- `{Bonjour, madame.|fr}` is French, and the French voice says it. Write `?` and `!` without a space in front. The page adds the narrow one.
- `@ {À demain!|fr} See you tomorrow!` is a phrase to repeat, just as in Japanese.
- Avoid loose words of one syllable. The voice needs a few words to sound right.

## Japanese in a lesson

- `{食(た)べます|tabemasu}` is Japanese, with the reading behind the kanji and the sound in Latin letters. The page shows the reading above the kanji, and the Japanese voice says it.
- `{は|wa|わ}` has a third part for a word that is not said the way it is written.
- `@ {水(みず)|mizu} Water.` is a phrase to repeat. The voice gives the meaning, then the phrase slowly and at normal speed, with a silence after each.

A test compares the Latin letters with the reading, in every lesson.

## Add a language

Add it to `LANGUAGES` in `scripts/lessons.mjs`, translate `content/strings.json`, and make a folder in `content/` with the lessons, `courses.json` and `home.html`. `courses.json` also holds what the page of a course says: what you learn and the questions people ask. Its pronunciation goes in a file next to `scripts/speech-nl.mjs`.
