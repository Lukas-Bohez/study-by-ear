# Git without fear
% Git for beginners: commit, push and branches explained
> Git is a photo album of your project. Once a photo is in it, you can always go back, and that is exactly why you dare to try things.

## Why not just copies
Everybody once had a folder with final, final two and really final. Nobody remembers what the difference was. Git solves that. You keep one folder, and Git remembers every version, with a date and a sentence about what changed.

## Taking a photo
```bash
git status
git add index.html
git commit -m "Add the opening hours"
```

Think of a group photo. With add you ask people to stand in front of the camera. With commit you press the button. Only what stands in front of the camera is in the photo.

The first command shows what changed and what is ready. When you do not know what to do, type that one. It changes nothing, and it often tells you the next step.

Make small photos. One change, one sentence. If you need the word and in that sentence, you probably needed two.

## Sharing
Until now everything is on your own computer. A copy on another computer, for example at GitHub, is called a remote.
```bash
git pull
git push
```

With pull you fetch what others did. With push you send what you did. Pull before you start, push when you stop. That simple habit prevents most trouble.

Git and GitHub are not the same. Git is the program with the album. GitHub is one place where you can keep a copy of it.

## Trying something
```bash
git switch -c new-menu
git switch main
git merge new-menu
```

A branch is a side road. You try your new menu there, while the main road keeps working. Does it fail, then you leave the side road for what it is. Does it work, then you bring it back to the main road with merge.

## A conflict
Two people changed the same line. Git does not guess which one is right, and asks you. In the file you see both versions, with marks around them. Choose one, or make something new from both. Remove the marks, add the file and commit. It is not an error. It is a question.

## Going back

- You changed a file and want the last photo back? `git restore`{git restore} with the name of the file. Careful, because your changes are really gone then.
- You pushed something wrong? `git revert`{git revert} makes a new photo that does the opposite. The mistake stays in the album, and that is honest.
- You want to know who changed what? `git log`{git log} walks back through the album.

## Is this true?
**Q.** You committed a password by accident. In the next commit you remove it. Is it safe now?

No. The old photo still shows it. Change the password itself, right now. After that you put such files in the list of the file called gitignore.

**Q.** You close your laptop without pushing. Is your work gone?

No, it is on your laptop. But only there. If the laptop falls into the water, so does your album.

```quiz
? What is the difference between commit and push?
+ Commit saves on your computer, push sends it away
- Push saves, commit sends
- They are the same
! First the photo, then the mail.
? You do not know what state your project is in. What do you type?
+ `git status`
- `git push`
- `git merge`
! It never changes anything.
? Why do you make a branch?
+ To try something while the main version keeps working
- To save space
- To delete old photos
! If it fails, nobody noticed.
? A password was pushed. What is the first thing you do?
+ Change the password
- Delete the file
- Write a better message
! The history still holds the old one.
```
