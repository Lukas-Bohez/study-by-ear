# What an agent is
% What is an AI agent? The loop explained in plain words
> A chatbot answers. An agent does something, looks at the result and decides what comes next. That small loop is the whole idea.

## From answering to doing
A language model reads text and writes text. That is all it can do by itself. It cannot open a file, it does not know what time it is, and after its answer it has forgotten you.

An agent is a program around such a model. The program gives the model a goal and a list of things it may use. The model answers: please use this one. The program does it, and gives back what came out. Then the model may choose again.

Think of a cook who cannot leave the table, and a helper who can. The cook says: open the fridge, what is in it? The helper looks and tells. The cook thinks again. Together they get a meal on the table.

## The loop in code

```python
messages = [goal]
for step in range(20):
    answer = ask_model(messages, tools)
    messages.append(answer)
    if not answer.tool_calls:
        break
    for call in answer.tool_calls:
        messages.append(run(call))
```

This is nearly everything. We start with the goal. We ask the model. If it does not want to use a tool, it is done. If it does, we run the tool, and we add the result to the conversation. Then we ask again.

Notice two things. The model never does anything itself: your program does it, so your program can also say no. And there is a limit of twenty steps, because a loop without a limit can go on all night and send you the bill.

## Do you need one
Often not. If you know the steps beforehand, write them down in ordinary code. That is cheaper, faster and always the same. An agent is worth it when the steps depend on what you find along the way: looking for a bug, comparing sources, sorting out a messy folder.

**Can one question answer it?** Then ask one question.

**Are the steps always the same?** Then write a program, and let the model do one step in it.

**Does the next step depend on the last result?** Then an agent makes sense.

## Is this true?
**Q.** The model opens the file itself. True?

No. It asks for it. Your program opens the file, and that is exactly where you keep control.

**Q.** More freedom always gives a better agent. True?

No. Every choice is also a chance to go wrong. Start with the simplest thing that works.

```quiz
? What makes something an agent?
+ It uses results to choose its next step
- It speaks with a voice
- It runs on a big computer
! The loop is the difference, not the size.
? Why is there a limit in the loop?
+ So that it cannot go on for ever
- Because models can only count to twenty
- To make it faster
! Every step costs time and money.
? You rename a hundred files by a fixed rule. What do you use?
+ An ordinary script
- An agent with ten tools
- Two agents that check each other
! Known steps belong in code.
```
