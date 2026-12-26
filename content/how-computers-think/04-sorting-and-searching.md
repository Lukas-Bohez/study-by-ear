# Sorting and binary search
% Binary search, merge sort, and quicksort explained by ear
> Sorting looks simple until you have a million items. Understanding why divide-and-conquer beats swapping neighbours unlocks one of the deepest ideas in computer science.

## Binary search: halving the haystack
Suppose I pick a secret number between one and a thousand, and after each guess I tell you "higher" or "lower".

If you guess one, two, three in order, you might need a thousand guesses. If you start at five hundred, one answer immediately eliminates half the numbers. At two hundred fifty, half again. Within ten guesses you are guaranteed to find any number out of a thousand.

```python
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
```

Binary search is not only for arrays. Any time you can ask a yes-or-no question whose answer flips from "no" to "yes" at one point—like `git bisect` hunting down which commit out of four thousand introduced a bug—binary search finds the exact culprit in twelve checks.

## Why naive sorting melts
Bubble sort and insertion sort compare nearby items and nudge them into place. On small or nearly sorted lists, insertion sort is surprisingly quick.

On a random list of a hundred thousand items, though, those quadratic `O(n^2)`{Big O of N squared} sorts perform billions of swaps.

## Divide and conquer: merge sort and quicksort
Fast general-purpose sorts run in `O(n log n)`{Big O of N log N} time by splitting the work recursively.

Merge sort splits the list in half until every piece has one item—which is already sorted—and then zips pairs of sorted halves back together smoothly like merging two decks of ordered cards. It is guaranteed `O(n log n)`{Big O of N log N} even in the worst case and preserves the original order of equal items.

Quicksort picks a pivot item, throws everything smaller to the left and everything larger to the right, and repeats on both sides in place with almost no extra memory. Modern languages like Python and JavaScript use Timsort, a clever hybrid that spots already-sorted runs in real-world data and blends merge sort with insertion sort.

## Is this true?
**Q.** Can you run binary search on an unsorted array?

No. Binary search only works because checking the middle tells you with certainty which half can be thrown away.

**Q.** Is it worth sorting a list once if you only need to search it one single time?

No. Sorting costs `O(n log n)`{Big O of N log N}, whereas scanning the unsorted list once only costs `O(n)`{Big O of N}. Sorting pays off when you search the same data repeatedly.

```quiz
? What must be true about a list before binary search can work on it?
+ It must be sorted, or follow a monotonic yes-to-no condition
- Every value must be a positive integer
- Its length must be a power of two
! Without order, checking the middle tells you nothing about the two halves.
? How does merge sort achieve O(n log n) speed?
+ It recursively halves the list and merges sorted halves together in linear passes
- It hashes every item into a separate file
- It compares every item against every other item in nested loops
! Log N levels of splitting with N merging work per level gives N log N total.
? You have an unsorted list and only need to find the largest number once. What is faster?
+ One single linear scan in O(n)
- Sorting the entire list first in O(n log n)
- Building a balanced tree first
! Do not pay to sort if a single pass answers your question directly.
```
