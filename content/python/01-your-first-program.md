# Your first program
% Learn Python by listening: your first program
> A program is a list of things to do, from top to bottom. In five lines you already have one that talks back.

## Why Python
Python reads almost like English, and it is used for real work: websites, science, automation and artificial intelligence. It is free. You install it from python dot org, or you try it in the browser first.

## Talking and listening

```python
name = input("What is your name? ")
print("Hello,", name)
```

The first line asks a question and waits. What you type gets a label. That label is called a variable, and here it is called name. The second line shows a greeting, and puts in what is behind the label.

The equals sign does not mean is equal to. It means: from now on, this label belongs to that thing. You read it from right to left.

## Text is not a number

```python
age = input("How old are you? ")
print(age + 1)
```

This goes wrong. What somebody types is always text, even when it looks like a number. And text plus one means nothing. So you change it into a whole number first.

```python
age = int(input("How old are you? "))
print(f"Next year you will be {age + 1}.")
```

The letter f in front of the quotes is handy. Everything between curly brackets is worked out and filled in.

## Reading an error

```text
TypeError: can only concatenate str (not "int") to str
```

Red text feels like a punishment, but it is a letter with an address. Read the last line first: it says what is wrong. The lines above tell you where. Here: you tried to glue a number to a text.

## What comes out
**Q.** The program says: a is three, b is a, a is five. What is b?

Three. B got the thing that a pointed at, at that moment. Later a was given another one.

**Q.** You add the text two and the text three. What do you get?

Twenty-three, as text. Between texts, the plus glues.

```quiz
? What does `input` always give back? 
+ Text
- A number
- Nothing
! Use int to make a whole number of it.
? What does one equals sign do?
+ It gives a name to something
- It compares two things
- It solves an equation
! Comparing is done with two of them.
? Where do you start reading an error?
+ At the last line
- At the first line
- In the middle
! There it says what is wrong.
```
