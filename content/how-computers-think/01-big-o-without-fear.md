# Big O without the fear
% Big O notation explained simply: O(1), O(log n), O(n), O(n^2)
> Big O sounds like scary university maths, yet it asks only one practical question: when my list grows ten times larger, does my program stay fast or fall off a cliff?

## Counting steps, not milliseconds
If you time a function on your laptop, the number changes on a phone, a Raspberry Pi, or a busy server.

Instead of measuring milliseconds, Big O counts how the number of steps grows as the input size `n` grows. We ignore minor multipliers and focus on the dominant shape of the curve, because at a million items the shape swamps everything else.

## The four curves you meet every week
Imagine looking up a name in a notebook.

Constant time, written `O(1)`{Big O of one}, takes the same single step whether you have ten items or ten million. Reaching straight into slot forty-two of an array or checking a hash map key is constant time.

Logarithmic time, written `O(log n)`{Big O of log N}, cuts the remaining work in half on every step—like opening a paper dictionary to the middle and throwing away half the pages each time. Searching a million sorted entries takes at most twenty steps.

Linear time, written `O(n)`{Big O of N}, touches every item once—like scanning an unsorted shopping receipt from top to bottom. Ten times more items means ten times more work.

Quadratic time, written `O(n^2)`{Big O of N squared}, compares every item with every other item using a loop inside a loop. On a hundred items that is ten thousand steps—instant. On a hundred thousand items that is ten billion steps—your server freezes.

```python
# O(n^2): checking every pair for duplicates
for i in range(len(items)):
    for j in range(i + 1, len(items)):
        if items[i] == items[j]:
            return True
```

Switching that nested loop to a `set` checks each item once in `O(n)`{Big O of N} total time—turning a ten-second stall into two milliseconds.

## When Big O is not the whole story
Big O shines when `n` gets large. When a list only ever holds eight items, a simple loop through a tiny array often beats a clever data structure because modern CPUs love reading neighbouring bytes in cache. Measure first, and fix the curves that actually hurt.

## Is this true?
**Q.** Is an `O(n)`{Big O of N} algorithm always faster than an `O(n^2)`{Big O of N squared} algorithm for five items?

No. Big O describes growth as `n` becomes large. For tiny inputs, a simpler loop with less setup overhead can easily finish first.

**Q.** If you double the size of a sorted list, how many extra steps does binary search need?

Just one extra step. Cutting the list in half once brings you right back to the original size—that is the magic of `O(log n)`{Big O of log N}.

```quiz
? You write a loop inside a loop that compares every user in a list against every other user. What is its time complexity?
+ O(n^2)
- O(1)
- O(log n)
! Nested loops over the same input grow quadratically and freeze at large scales.
? Roughly how many steps does O(log n) take on one million sorted items?
+ About twenty steps
- About five hundred thousand steps
- One million steps
! Doubling the input only adds one more halving step.
? Checking duplicates with a hash set instead of a nested loop improves time complexity from O(n^2) to what?
+ O(n)
- O(1)
- O(n^3)
! Each item is inserted and checked once in constant average time.
```
