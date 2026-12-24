# What the model sees
% Context for AI agents: memory, notes and long tasks
> A model only knows what is in front of it at this moment. Choosing what lies on that desk is the real craft.

## A desk, not a memory
With every step, the whole conversation is sent again: the instructions, the tools, all messages, all results. That together is called the context. What is not in it, does not exist for the model.

The desk is big, often hundreds of pages. But a full desk is not a good desk. The more lies on it, the easier the important thing is overlooked. And you pay for every page, at every step.

## Look it up when you need it
You could put the whole manual in the instructions. It is better to give a table of contents, and a tool to open a chapter. That is how people work as well: you do not learn the phone book by heart, you know where it lies.

## When the desk is full
A long task produces more than fits. There are three ways out, and good agents use them together.

- Throw away old results that nobody needs any more.
- Make a summary: what was the goal, what is done, what did we decide, what is open.
- Keep notes in a file, outside the conversation, and read them again later.

A summary always loses something. So write down the exact things: file names, numbers, and the words of the user.

## Good instructions

```text
You sort the mail of a bicycle shop.
Goal: every message gets one label and, if needed, a draft reply.
Never send anything yourself. A person does that.
If you are not sure, choose the label "ask" and say why.
```

Say who it is for, what done looks like, what is never allowed, and what to do in case of doubt. And give the reason as well. Somebody who knows why a rule exists, also handles the case that you forgot.

## Is this true?
**Q.** The model remembers yesterday's conversation by itself. True?

No. Something has to store it, and put it back on the desk today.

**Q.** More information is always better. True?

No. The right page beats a hundred pages.

```quiz
? What is the context?
+ Everything the model gets to read at this step
- What the model learned during its training
- The computer it runs on
! So you decide what is in it.
? What must certainly be in a summary of a long task?
+ The goal, the decisions and what is still open
- Every word that was said
- Only the last message
! With those three, somebody else could carry on.
? Why give the reason with a rule?
+ Then the model also gets the cases right that you did not think of
- To make the text longer
- Because it is polite
! A reason covers more than a rule.
```
