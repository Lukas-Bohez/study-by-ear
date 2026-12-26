# Commits, branches, and clean history
% Git commits and branches explained: snapshots and clean history
> Most developers learn five Git commands by heart and pray nothing breaks. Once you picture how Git actually stores snapshots, every command stops feeling like magic.

## Snapshots, not lists of changes
People often imagine Git saving tiny patch files of changed lines. Under the hood, every commit is a complete snapshot of your project at one moment in time—sharing unchanged files automatically so it stays small—plus a pointer back to its parent commit.

That linked chain of snapshots is your history. Every commit gets a unique cryptographic hash derived from its contents and its parent, which means nobody can quietly alter history without changing the hash.

## Branches are just sticky notes
A branch sounds heavy, as if Git copied your whole folder. In reality, a branch is a tiny forty-byte file holding the hash of one commit—like a sticky note moved forward whenever you commit.

That is why creating a branch takes a millisecond. You stick a new note called `fix-login` onto the current commit, experiment freely, and leave `main` completely untouched until your work is tested and ready.

## Why small, focused commits matter
A commit message saying "stuff" or "wip fixes" helps nobody six months later—especially future you at midnight trying to find out why checkout broke.

Good commits do one logical thing and explain why in plain English: "Retry expired OAuth tokens once before signing the user out."

When commits stay small and focused, two superpowers unlock automatically. First, `git revert` can undo one bad change cleanly without tearing out a week of unrelated work. Second, `git bisect` can binary-search a thousand commits in ten steps to pinpoint the exact commit that introduced a bug.

## Is this true?
**Q.** Does creating a new Git branch duplicate all the files on your hard drive?

No. A branch is just a lightweight pointer to a commit hash. Git already shares unchanged files across commits automatically.

**Q.** Why is it risky to mix a big code-formatting pass with a subtle bug fix in the same commit?

Because reviewers—and future readers using `git blame`—cannot tell which three lines actually fixed the bug inside a thousand-line diff.

```quiz
? What is a Git branch under the hood?
+ A lightweight pointer to a single commit hash
- A full compressed copy of every file in the repository
- A separate server running in the cloud
! Because branches are tiny pointers, creating and switching them is instant.
? What superpower works best when each commit represents one clean, working change?
+ Pinpointing a bug's exact commit with git bisect or undoing it cleanly with git revert
- Skipping all automated tests forever
- Compressing PNG images automatically
! Atomic commits turn history into a reliable debugging tool.
? What should a good commit message focus on most?
+ Why the change was made, in one clear summary line
- Listing every single line number edited
- Writing "update" so it stays short
! The diff already shows what changed; your message explains the reason.
```
