# Stacks, queues, and trees
% Stacks, queues, and binary trees explained with real examples
> Some structures restrict how you touch your data on purpose. Those rules turn out to match how real programs—and real databases—actually work.

## Stacks: last in, first out
Think of a stack of clean plates in a cafeteria. You place a fresh plate on top, and you always take the top plate off first.

That simple rule—last in, first out—powers three things you use every hour: your editor's undo button, your browser's back button, and the call stack that tracks which function called which inside every programming language.

When a recursive function forgets its stopping condition and calls itself forever, it piles frames on top until it runs out of room—literally a stack overflow.

## Queues: first in, first out
A queue is a fair line at a bakery. The first person in line is the first person served.

Operating systems use queues to schedule tasks, web servers use queues to smooth out sudden bursts of email or video jobs, and network cards use queues to send packets in the order they arrived.

Watch out for one classic mistake: using a plain array and deleting from index zero with `shift` forces every remaining item to move forward. Real queues use a circular buffer or double-ended deque so both pushing at the back and popping from the front stay `O(1)`{Big O of one}.

## Trees: hierarchies and fast sorted lookups
A tree starts from a single root and branches downward into children—just like folders on your disk or the HTML DOM inside your browser.

In a binary search tree, every node follows one neat rule: everything smaller goes to the left branch, and everything larger goes to the right branch. Searching behaves just like a dictionary, cutting the remaining nodes roughly in half at every step.

If you insert already-sorted numbers into a naive tree, though, it turns into a crooked stick with no left branches and slows back down to `O(n)`{Big O of N}. Real systems use self-balancing trees—and databases use wide, shallow B-trees—so finding any record among a hundred million rows takes only three or four disk reads.

## Is this true?
**Q.** Does a browser's undo history behave like a stack or a queue?

A stack. The most recent edit you made is the very first one you want to undo.

**Q.** Why do SQL databases use B-trees for indexes instead of plain hash maps for everything?

Because B-trees keep keys in sorted order, which lets the database answer range queries like "all orders from last week" or "top ten scores" effortlessly, not just exact single-key matches.

```quiz
? Which data structure follows Last In, First Out order?
+ A stack
- A queue
- A hash map
! Think of a stack of plates or your editor's undo history.
? Why is removing from the front of a huge plain array a poor way to build a queue?
+ Shifting every remaining element left takes O(n) time on every pop
- Arrays cannot hold strings
- Removing from index zero sorts the array
! Use a deque or ring buffer so enqueue and dequeue both stay O(1).
? What extra capability do balanced trees give a database index compared to a plain hash map?
+ Fast range queries and sorted scans, such as dates between Monday and Friday
- Infinite RAM compression
- Automatic encryption of every column
! Sorted order makes prefix searches, sorting, and ranges fast.
```
