# Space, time, and caching
% Memoization, dynamic programming, and LRU caches explained
> Almost every speed breakthrough in software boils down to one quiet trade: spend a little extra memory now so you do not have to repeat the same work later.

## Memoization: write down the answer once
Suppose someone asks you to add up a long column of numbers, and five seconds later asks you the exact same question. You do not add them again—you remember the answer.

In code, that trick is called memoization. Before computing an expensive pure function, you check a tiny dictionary keyed by its inputs. If the answer is already there, return it immediately. If not, compute it once and store it.

The classic Fibonacci recursion computes the exact same sub-problems millions of times and crawls to a halt around input forty. Adding a three-line cache turns exponential chaos into instant linear time.

```python
cache = {}
def fib(n):
    if n <= 1:
        return n
    if n not in cache:
        cache[n] = fib(n - 1) + fib(n - 2)
    return cache[n]
```

## Dynamic programming without the mystique
Dynamic programming has an intimidating name, yet it is just memoization's tidy cousin: solving small sub-problems first, storing their answers in a table, and combining them to solve bigger ones without repeating yourself.

Spell-checkers measuring edit distance, video encoders, route planners, and diff tools comparing two versions of a file all run on this exact principle.

## Bounded caches and LRU eviction
Memory is never infinite. An unbounded cache is just a polite name for a memory leak that crashes your server at three in the morning.

So real caches pick a fixed maximum size and an eviction policy to decide what to throw out when full.

The most famous policy is LRU, short for Least Recently Used: when a fresh item arrives and the shelf is full, toss out the item nobody has touched for the longest time. Combining a hash map for `O(1)`{Big O of one} lookup with a doubly linked list to move touched items to the front makes an LRU cache run in constant time for every read and write.

## The two hard things in caching
Putting things into a cache is easy. Knowing when an entry has gone stale and must be invalidated—or picking a short time-to-live so stale data expires naturally—is where subtle bugs hide. Cache only what is expensive to compute, and always know where the true copy lives.

## Is this true?
**Q.** Should you memoize a function that returns the current time or reads changing database rows without an expiry rule?

No. Memoization assumes the same inputs always produce the same output. Caching changing data without invalidation serves stale, wrong results.

**Q.** What happens if a cache grows forever without a size limit or expiry?

It slowly consumes all available RAM until the operating system kills the server process.

```quiz
? What is the core trade-off behind memoization and caching?
+ Spending extra memory to save repeated computation time
- Using more CPU to shrink file sizes
- Removing all error handling to run faster
! Remembering past answers avoids recomputing the same work over and over.
? When an LRU cache is full and a new item arrives, which existing item gets evicted?
+ The item that has not been accessed for the longest time
- The item that was accessed most recently
- The largest string alphabetically
! Least Recently Used keeps hot working data in memory while dropping cold entries.
? Why is a hash map paired with a doubly linked list the classic way to build an LRU cache?
+ The hash map finds entries in O(1) while the linked list moves touched items to the front in O(1)
- Linked lists encrypt the cached bytes
- Hash maps cannot store numbers
! Together they make get, put, and eviction all run in constant time.
```
