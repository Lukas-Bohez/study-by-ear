# Making choices
% Python if, elif and else explained with audio
> If it rains, take an umbrella. Programs decide in exactly the same way, and the space at the start of the line tells what belongs together.

## If, else if, else

```python
degrees = 31

if degrees > 30:
    print("Swim")
elif degrees > 15:
    print("Walk")
else:
    print("Tea")
```

Python tries them from top to bottom, and stops at the first one that is true. Above thirty degrees: swim. If not, above fifteen: walk. In all other cases: tea. Only one of the three happens.

So the order matters. Would you ask for fifteen first, then thirty-one degrees is also more than fifteen, and nobody ever swims.

## The space is part of the language
Four spaces at the start say: this line belongs to the question above it. Other languages use brackets for that. In Python the shape of the page is the meaning. One space too few, and the program does something else, or it refuses.

## Comparing
Two equals signs ask: are these the same? An exclamation mark with an equals sign asks: are they different? And you can link questions with and, or, and not.

```python
if age >= 6 and age < 12:
    price = 4
if not tickets:
    print("Sold out")
```

The first question is true for children from six to eleven. The second is a nice habit in Python: an empty list, an empty text and zero all count as no. So if not tickets means: if there are none left.

## The edges
Most mistakes with choices are at the edge. Is somebody of exactly twelve a child? Always try three values: just below, exactly on, and just above.

## What comes out
**Q.** In the first example it is exactly thirty degrees. What does the program say?

Walk. Thirty is not more than thirty.

**Q.** You write if, and under it three lines with four spaces. How many belong to it?

All three, until the first line that starts further to the left.

```quiz
? How do you ask whether x is seven?
+ `if x == 7:`
- `if x = 7:`
- `if x is equal 7:`
! One equals sign gives a name, two compare.
? How many branches of one if, elif, else are carried out?
+ At most one
- All that are true
- Always two
! Python stops at the first one that is true.
? What does an empty list count as in an if?
+ As no
- As yes
- As an error
! That is why if not tickets reads so well.
```
