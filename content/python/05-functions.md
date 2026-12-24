# Functions
% Python functions explained: input, return and names
> Give a piece of work a name, and you never have to think about how it goes again. That is how small programs become big ones.

## A machine with a name

```python
def price_with_tax(price, rate=0.21):
    return round(price * (1 + rate), 2)

print(price_with_tax(100))
print(price_with_tax(100, 0.06))
```

The word def says: I am going to explain something. Then follow the name, and what goes in. The word return says what comes out. The second value has a default. If you do not say anything, it is twenty-one percent.

The first call gives one hundred and twenty-one, the second one hundred and six.

## Showing is not giving
This is the mistake that everybody makes once. Print shows something on the screen, for people. Return gives something back, for the rest of the program. A function that only prints is a cook who describes the soup, but does not put it on the table.

## What happens inside stays inside
A name that you make in a function only exists there. That is good news. You can use the word total in ten functions, and they do not get in each other's way. What a function needs, you give to it. What it has made, it gives back.

## One thing, and a good name

```python
def is_weekend(day):
    return day in ("saturday", "sunday")

if is_weekend(today):
    sleep_late()
```

You can read the last two lines aloud, and everybody understands them. A good function does one thing, and its name says which one. If you need the word and in the name, make two.

## What comes out
**Q.** A function has no return. What do you get back?

None. That is how Python says: nothing.

**Q.** After return there are two more lines. When are they carried out?

Never. At return the function is finished.

```quiz
? What is the difference between print and return?
+ Print shows it to people, return gives it to the program
- There is none
- Return is faster
! You can only go on calculating with what was returned.
? What does a default value do?
+ It is used when you do not give anything
- It cannot be changed
- It makes the function safer
! Here the rate is twenty-one percent, unless you say otherwise.
? What is a good name for a function?
+ One that says what it does
- As short as possible
- Your own name
! You read code far more often than you write it.
```
