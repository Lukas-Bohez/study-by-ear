# Pull requests and kind code reviews
% How to write great pull requests and give helpful code reviews
> Code is written once and read fifty times. Good pull requests and kind reviews catch bugs early, spread knowledge across a team, and make everyone a stronger engineer.

## Making your pull request easy to review
If you drop a two-thousand-line pull request on a teammate on Friday afternoon, they will either rubber-stamp it with "looks good" or avoid it all weekend.

Keep pull requests small and focused on one clear goal. Before asking anyone else to read it, review your own diff line by line first—you will catch half your own typos, leftover debug logs, and dead code in two minutes.

Write a short description covering three things: what changed, why it changed, and how you tested it. If the change touches the user interface, attach a before-and-after screenshot so the reviewer sees the result immediately.

## Reviewing code with clarity and kindness
A code review is not a test of who knows the most trivia. Its job is to spot real bugs, unclear logic, missing edge cases, and security slips—and to share context across the team.

Talk about the code, never the author. "What happens here if the list is empty?" invites collaboration; "Why didn't you handle empty lists?" puts people on the defensive.

Separate blockers from small suggestions. Marking a tiny naming preference as a non-blocking nit lets the author merge without five unnecessary rounds of waiting, while real bugs or missing auth checks clearly hold the gate until fixed.

## Automated checks beat style arguments
Never waste human review energy arguing about semicolons, indentation, or import order. Let a formatter and linter enforce style automatically on every commit so human reviewers can spend their attention on architecture, clarity, and edge cases.

## Is this true?
**Q.** Should code reviews focus mainly on formatting and whitespace?

No. Computers should enforce formatting automatically so human reviewers focus on correctness, clarity, edge cases, and maintainability.

**Q.** Is it helpful to call out clever or unusually clean solutions during a code review?

Yes. Positive feedback reinforces good patterns across the team and makes code review a place people actually enjoy learning from.

```quiz
? Why are small, focused pull requests reviewed much more thoroughly than giant ones?
+ Reviewers can hold the whole change in their head and spot subtle bugs instead of skimming
- Git refuses pull requests larger than one hundred lines
- Small pull requests skip automated tests
! Keeping changes focused speeds up feedback and lowers deployment risk.
? What belongs in a great pull request description?
+ What changed, why it was needed, how it was verified, and screenshots for UI changes
- A copy-pasted dump of the entire terminal log
- Nothing at all so the reviewer guesses the intent
! Giving context up front saves ten back-and-forth comments.
? How should a team handle formatting rules like spaces versus tabs?
+ Automate them with a formatter and linter in CI instead of debating them in reviews
- Argue about each line manually during code review
- Let every file use a different style
! Automated formatting frees human attention for real design and correctness issues.
```
