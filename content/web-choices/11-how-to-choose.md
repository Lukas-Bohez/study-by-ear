# How to choose without regret
% How to choose a tech stack: a calm way to decide
> There is no best language and no best framework. There is only what fits this problem, these people and this amount of time.

## The question behind the question
Somebody asks: should I learn React or Vue? Should this be in Go or in Python? It sounds like a question about tools. It is a question about a situation. Who builds it, who repairs it in two years, and what happens when it fails?

So start with the problem, not with the list of candidates. Write down in one sentence what the program has to do, and in one sentence what would make it a failure. Slow is a failure for a game. Losing one order is a failure for a shop. Being finished a month late may be the failure for a start-up.

## Four things that decide
- What does the team already know? A tool you know well beats a better tool you have never used, almost every time.
- What does the problem demand? Think of speed, memory, working offline, or a library that only exists in one language.
- What surrounds it? You also choose the documentation, the packages, the people you can hire, and the company or group that keeps it alive.
- What does it cost to leave? Every choice ends one day.

## Doors that turn, and doors that lock
Some choices are easy to undo. A date library, an icon set, a testing tool: you replace it in an afternoon. Decide those quickly and move on.

Other choices lock behind you. The database that holds all your data. The language of a program with a hundred thousand lines. The address of an interface that other companies use. Spend your thinking time there.

It helps to turn a locking door into a turning one. If only one small part of your program knows which payment company you use, you can change companies by changing that part.

## New and shiny
A new tool shows its best side first. The problems come later, when somebody is the first to hit them. An older tool has problems too, but they are known, and the answer is one search away.

A good habit is to allow yourself one new thing per project. One. If the framework, the language and the database are all new, you will not know which of the three is hurting you.

## Popular is not the same as right
Download numbers tell you that many people use something. They do not tell you that those people have your problem. Popular does have a value: more answers, more packages, more colleagues who know it. Count that as one advantage, not as the verdict.

And a speed test on somebody's blog measured their program, not yours. If speed decides, build the slowest part twice, small, and measure it yourself.

## If the teacher asks
**Q.** How do you choose a technology for a project?

I start from the problem and what would make it fail. Then I look at what the team knows, what the problem demands, the packages and people around the tool, and how hard it is to leave. Choices that are hard to undo get the most time.

**Q.** Why would you not simply take the fastest option?

Because speed is rarely what fails first. Most web applications wait for a database or a network. A faster language then changes little, while an unknown one costs the team weeks. I measure first, and only pay for speed where it is needed.

**Q.** What is the risk of a very new framework?

You find its problems yourself. There are fewer packages and answers, it may still change a lot, and it may be abandoned. I would use it for something small first, and never together with other new things in one project.

```quiz
? What do you write down before you compare tools?
+ What the program must do and what would make it a failure
- Which tool has the most downloads
- Which tool your favourite company uses
! Without the problem, every comparison is a matter of taste.
? Which choice deserves the most thought?
+ The one that is hard to undo
- The one with the most options
- The one people argue about online
! A choice you can undo in an afternoon may be wrong for an afternoon.
? Why only one new thing per project?
+ Then you know where a problem comes from
- New things are always worse
- It makes the program smaller
! Three unknowns at once hide behind each other.
```
