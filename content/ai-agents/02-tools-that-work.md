# Tools that work
% Tool use for AI agents: names, descriptions and errors
> A model chooses its tools by reading your description. So the best improvement is often not a better model, but a better sentence.

## What a tool looks like
A tool has three parts: a name, a description, and a list of what goes in.

```json
{
  "name": "search_orders",
  "description": "Find orders of one customer. Use this before you answer any question about a delivery. Returns at most 20 orders, newest first.",
  "input_schema": {
    "type": "object",
    "properties": {
      "customer_id": { "type": "string", "description": "Such as C-1042" },
      "status": { "type": "string", "enum": ["open", "sent", "returned"] }
    },
    "required": ["customer_id"]
  }
}
```

Read the description as if you were new at this company. What does it do? When do you use it? What do you get back? If a new colleague needs to ask you something, the model will guess instead.

The part with the fixed choices is worth gold. The model can only choose open, sent or returned. A mistake that cannot be written down cannot be made.

## Few and clear
Do not give an agent a tool for every button in your program. Five tools that are clearly different work better than thirty that look alike. If you cannot say in one sentence when to use which one, the model cannot either.

Think in tasks, not in steps. Not: open the calendar, read a day, read the next day. But: find a free hour for these two people.

## Give back little
Everything a tool returns, the model has to read, and you pay for it. A list of ten thousand lines hides the one that matters. So return what is needed for the next decision, and say when there is more.

## Errors are advice

```text
Bad:   Error 400
Good:  No customer "1042". An id starts with C-, such as C-1042.
```

An agent reads its errors, and most of the time it repairs them. But only if the error tells how. Error four hundred is a wall. The second one is a signpost.

## Is this true?
**Q.** The description is only for the programmer. True?

No. The model chooses by it. It is a part of your program, so test it like one.

**Q.** When a tool fails, you should hide that. True?

No. Send the error back, in words that help. Otherwise the model thinks that it worked.

```quiz
? The agent keeps choosing the wrong tool. What do you look at first?
+ The names and the descriptions
- The colour of the screen
- The size of the hard disk
! It has nothing else to choose by.
? Why use a fixed list of choices for a value?
+ Impossible values can then not be asked for
- It looks tidy
- Models like lists
! Still check the input in your own code.
? What is a good error for an agent?
+ One that says how to do it right
- One that is as short as possible
- None at all
! It is the only thing it can learn from at that moment.
```
