# Doing it again
% Python loops explained: for, while and range
> Computers do not get bored. With two words you let them do something ten times, or a million times, or until it works.

## For everything in a row

```python
for fruit in ["apple", "pear", "plum"]:
    print("I like", fruit)
```

Read it aloud: for each fruit in this row, print that I like it. The word fruit gets another value in each round. After the last one, the program goes on below.

## Counting

```python
for number in range(5):
    print(number)
```

Which numbers do you see? Zero, one, two, three, four. Five of them, but five itself is not there. Programmers start counting at zero, and the end does not take part. It feels strange for a week, and after that it is handy: five rounds, the numbers below five.

## Collecting on the way

```python
total = 0
for price in [3, 5, 2]:
    total = total + price
print(total)
```

This pattern comes back everywhere. Before the loop you put down an empty jar. In every round you add something. After the loop you look what is in it. Ten.

Look at the space at the beginning again. If the last line stood inside the loop, you would see three, eight and ten.

## Until it works

```python
answer = ""
while answer != "stop":
    answer = input("Another? ")
```

Use for when you know what you go through. Use while when you only know when it is over. But be careful: if nothing in the loop changes, it never ends. Then you press control and C.

## What comes out
**Q.** How often does a loop over range three run?

Three times, with zero, one and two.

**Q.** You put total is zero inside the loop. What goes wrong?

The jar is emptied in every round. At the end only the last price is in it.

```quiz
? What is the last number of `range(10)`?
+ 9
- 10
- 11
! The end does not take part.
? When do you choose while?
+ When you do not know beforehand how many rounds it takes
- When you go through a list
- When it has to be fast
! Such as asking until somebody types a good answer.
? Where does the empty jar belong?
+ Before the loop
- In the loop
- After the loop
! In the loop it would be emptied every time.
```
