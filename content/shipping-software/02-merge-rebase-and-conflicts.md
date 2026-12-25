# Merge, rebase, and resolving conflicts
% Git merge vs rebase and resolving merge conflicts calmly
> Every developer hits their first merge conflict and freezes in panic. Yet merging, rebasing, and resolving conflicts all follow one calm mechanical rule.

## Merge: preserving the fork
Suppose you branched off `main` on Monday, made three commits, and meanwhile a teammate pushed two commits to `main`.

When you run `git merge`, Git looks back to the common ancestor commit from Monday, compares both sides against it, and creates a new merge commit with two parents tying both histories together.

Merge never rewrites existing commit hashes. Your history shows the exact true timeline of when branches split and joined back up.

## Rebase: replaying your work on top
`git rebase` takes a different approach. It picks up your three commits, fast-forwards your branch to the newest tip of `main`, and replays your three commits one by one on top as brand-new commits.

The result is a straight, clean, linear history with no noisy merge bubbles—making `git log` and `git bisect` wonderfully easy to read.

Here is the golden rule of rebase: never rebase commits that you have already pushed to a shared branch other people are basing work on. Rewriting shared hashes forces every teammate's history out of sync.

## Staying calm in a merge conflict
A conflict simply means two people edited the exact same lines differently, so Git refuses to guess which version wins.

Git pauses, writes both versions into the file separated by clear markers, and asks a human to decide. You open the file, keep the right code—sometimes left, sometimes right, sometimes a blend of both—delete the markers, run your tests, and continue.

Nothing is destroyed while a conflict is open. If you ever get tangled mid-way, `git merge --abort` or `git rebase --abort` puts everything straight back to how it looked two minutes ago.

## Is this true?
**Q.** Is it safe to rebase your own private feature branch onto the latest `main` before opening a pull request?

Yes. Because nobody else has built commits on top of your private branch yet, replaying it onto fresh `main` keeps history clean and catches conflicts early.

**Q.** Does a merge conflict mean your repository is corrupted?

No. It just means two edits touched the same lines, and Git is politely asking you to combine them and run your tests.

```quiz
? What is the main difference between git merge and git rebase?
+ Merge ties two histories together with a merge commit; rebase replays your commits linearly onto a new base
- Rebase deletes your files while merge keeps them
- Merge only works offline
! Both bring two branches together; they differ in how history is shaped afterward.
? What is the golden rule of git rebase?
+ Never rebase commits that have already been shared on a branch others work from
- Never rebase more than one file
- Always force-push straight to main without testing
! Rewriting public commit hashes breaks everyone else's local copies.
? You get halfway through a messy rebase conflict and want to start over cleanly. What do you run?
+ git rebase --abort
- Delete the entire folder and clone again
- git commit --all
! Abort safely restores your branch to the exact state before the rebase began.
```
