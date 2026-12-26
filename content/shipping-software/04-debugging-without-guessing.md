# Debugging without guessing
% Systematic debugging: reproduce, isolate, inspect, and lock it down
> Random edits and hopeful refreshes are the slowest way to fix a bug. Good debuggers act like detectives: they narrow the crime scene in half until only one culprit can possibly remain.

## Step one: reproduce it reliably
Never touch the code until you can make the bug happen on command. If you cannot trigger it reliably, you will never know whether your fix actually worked or whether you just got lucky once.

Shrink the reproduction down to the smallest possible input: one URL, one button click, or one failing unit test. Often, simply isolating the trigger reveals the bug immediately.

## Read the actual error message
It sounds obvious, yet half of all wasted debugging hours happen because someone glanced at a red screen and assumed what went wrong instead of reading the exact message and line number.

Read the stack trace from the point where your own code called the failing function. Check the real network response in browser DevTools and the real server log in `journalctl`, not what you assume the server sent.

## Binary search your assumptions
Every bug lives where your mental model disagrees with reality. Instead of guessing wildly, test the midpoint of the journey.

Suppose a form click never saves to the database. Check the midpoint: did the HTTP request arrive at the server with the right payload? If no, the bug is strictly in the browser—ignore the database completely. If yes, the bug is strictly on the server—ignore the browser completely. One check just eliminated half the codebase.

## Rubber-ducking and locking the fix
Explaining the problem out loud step by step—to a teammate, a notebook, or a rubber duck on your desk—forces you to state every hidden assumption. Half the time you will stop mid-sentence and shout "wait, that variable is still null!"

Once you find the root cause and fix it, write a small automated test that fails before your fix and passes after it. That guarantees the exact same bug never sneaks back in next month.

## Is this true?
**Q.** Should you change three suspicious things at once when chasing a tricky bug?

No. Change one variable or hypothesis at a time. Otherwise you will not know which change fixed it—or which two broke something else.

**Q.** Why is writing a regression test after fixing a bug so valuable?

Because bugs love repeating in edge cases. A regression test turns a painful hour of debugging into a permanent guardrail that runs in milliseconds forever.

```quiz
? What is the very first step of systematic debugging?
+ Reproduce the bug reliably with the smallest possible trigger
- Rewrite the whole file from scratch
- Restart the production database blindly
! Without a reliable reproduction, you cannot prove your fix actually solved the cause.
? How does checking the midpoint of a request flow speed up debugging?
+ One observation immediately rules out either the front end or the back end
- It skips reading error logs forever
- It doubles the speed of the CPU
! Cutting the search space in half each step finds root causes fast.
? What should you do right after fixing a real bug?
+ Add a regression test that reproduces the bug so it cannot return unnoticed
- Delete the test suite to save time
- Remove all log statements from the app
! A regression test locks the lesson into your codebase permanently.
```
