# Does it really work
% Testing AI agents: evals, costs and working together
> It worked when you showed it. But does it work on a rainy Tuesday with a strange question? You only know that if you measure it.

## Twenty questions
An ordinary program gives the same answer to the same question. An agent does not. One good result says little, and one bad result as well.

So collect twenty real tasks, with what should come out. Take easy ones, difficult ones, and two in which the right answer is: I cannot do that. Such a set is called an eval. Run it after every change.

```python
passed = 0
for task in tasks:
    result = agent(task.question)
    passed += task.check(result)
print(f"{passed} of {len(tasks)}")
```

Start today with five. A small set that you use is better than a big one that you are still planning.

## Judge the result
Check with code where you can: does the file exist, do the tests pass, is the amount right? For taste, such as the tone of a letter, you can let a second model judge with a list of questions. But check that judge now and then yourself.

Look at the result, not at the road. An agent that takes another way than you, and arrives, has done well.

## Read the diary
Keep every step: what did it ask, which tool, what came back. Something goes wrong? Then read it from the beginning. Nearly always you find the moment where it went off the road, and often the cause is a vague description or a result that was cut off.

## What it costs
You pay for what goes in and what comes out, counted in tokens, pieces of words. Because the whole conversation goes along with every step, the last steps are the most expensive. Three things help.

- Keep the beginning of the conversation the same, so that the provider can reuse it. That is called caching.
- Let tools give back less.
- Use a small model for simple work, and measure whether it is good enough.

Count per finished task, not per question. A cheap model that has to start three times is not cheap.

## Several agents
Sometimes one agent hands out work: three helpers each read a part, and give back a short report. The desk of the first one stays clean, and it goes faster. But they do not know what the others do. So it suits reading and searching, and much less writing one thing together.

## Is this true?
**Q.** The demonstration went well, so it is ready. True?

No. A demonstration is one task. Try twenty, and try them more than once.

**Q.** More agents are always better. True?

No. Start with one. Add another only when you can measure that it helps.

```quiz
? What is an eval?
+ A fixed set of tasks with a way to judge the result
- A bigger model
- The bill at the end of the month
! Run it after every change.
? Why are the last steps of a long task the most expensive?
+ The whole conversation goes along again
- The model gets tired
- The tools become slower
! That is why a clean desk also saves money.
? For which work do several agents help most?
+ Reading many sources at the same time
- Writing one short sentence
- Adding two numbers
! Each reads a part, and one puts it together.
```
