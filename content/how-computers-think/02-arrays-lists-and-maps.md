# Arrays, linked lists, and hash maps
% Arrays vs linked lists vs hash maps: how programs store data
> Most performance bugs are not clever maths problems. They happen because data was stored in a shape that makes your most common question slow.

## Arrays: a row of numbered lockers
An array stores elements side by side in one unbroken strip of memory, like a hallway of numbered lockers.

Because every locker has the same width, jumping straight to locker five hundred takes one tiny multiplication—`O(1)`{Big O of one} instant access. And because neighbouring items sit right next to each other, your CPU reads them in fast bursts.

The cost shows up when you insert or delete right at the front: every locker behind it has to shuffle over by one slot, taking `O(n)`{Big O of N} work. Appending at the end of a dynamic array, like a Python list or JavaScript array, is fast on average because the list doubles its reserved room whenever it fills up.

## Linked lists: a treasure hunt of clues
A linked list scatters nodes anywhere in memory. Each node holds its value plus a pointer telling you where to find the next node.

Inserting or removing a node right where you are standing takes `O(1)`{Big O of one} time—you just retie two pointers, with no shuffling.

The catch is that you cannot jump to item five hundred directly. You have to walk node by node from the start, and jumping randomly around memory defeats the CPU cache. That is why plain arrays beat linked lists in practice far more often than old textbooks suggest.

## Hash maps: instant lookup by name
A hash map—called a dictionary in Python, an object or Map in JavaScript—stores key-value pairs so you can look up `"lukas"` in `O(1)`{Big O of one} average time without scanning every entry.

Behind the scenes, a hash function turns the key `"lukas"` into an array slot number. If two different keys happen to land on the same slot—a collision—the map stores a tiny bucket or probes the next open slot.

Whenever you find yourself scanning a list inside a loop to match an ID, building a hash map once beforehand almost always melts the bottleneck away.

## Is this true?
**Q.** Does looking up a key in a hash map require the keys to be sorted?

No. Hashing jumps directly to a computed bucket, which is why hash maps give constant average lookup without keeping items in sorted order.

**Q.** Why do arrays often beat linked lists even when both scan all items in `O(n)`{Big O of N}?

Because array elements sit right next to each other in memory, letting the CPU pre-fetch whole cache lines instead of chasing scattered pointers across RAM.

```quiz
? Why is reading index 500 of an array O(1) constant time?
+ Elements sit in contiguous memory, so the exact address is one simple calculation
- The computer keeps a separate thread for every slot
- Arrays only allow five hundred elements
! Base address plus index times element size lands straight on the value.
? What happens when two different keys hash to the same bucket in a hash map?
+ A collision occurs and the map resolves it via a small bucket or probing nearby slots
- The older entry is silently overwritten
- The program crashes immediately
! Good hash functions keep collisions rare so lookups stay constant time on average.
? You need to match ten thousand orders to ten thousand customers by customer ID. What is the fastest approach?
+ Index the customers in a hash map by ID first, then look up each order in O(1)
- Scan the entire customer array for every single order
- Store customers in a singly linked list
! Indexing once turns ten million comparisons into twenty thousand fast steps.
```
