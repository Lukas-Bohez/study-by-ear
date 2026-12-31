# Expressions
% After Effects expressions for beginners: wiggle, loopOut and sliders
> An expression is one line of JavaScript that gives a property its value. With four of them you save hours, and you do not have to be a programmer.

## A formula instead of keyframes
In a spreadsheet you can type a number, or a formula that calculates it. An expression is that formula. Instead of keyframes, the property gets a line of code that is calculated again on every frame.

Hold Alt, or Option on a Mac, and click the stopwatch of a property. A text field appears. What you type there decides the value.

## Wiggle: life without work
```js
wiggle(2, 30)
```

This moves a value around at random. The first number is how often per second, the second is how far. So two times per second, at most about 30 away from where it was. On position that is a nervous camera. On rotation, with small numbers, it is a leaf in the wind.

Every layer gets its own random movement, so ten leaves do not move in step.

## Loop: once is enough
```js
loopOut("cycle")
```

This repeats your keyframes for ever. Make one swing of a pendulum, and the rest follows. The word cycle starts again at the beginning. The word pingpong goes forward and back. For a loop without a jump, the last keyframe has to be equal to the first.

There is also `loopIn`, which repeats before your first keyframe. You need it far less often.

## Time: a steady turn
```js
time * 90
```

The word time is the number of seconds since the start of the comp. Put this on rotation and the layer turns 90 degrees per second. No keyframes, and never an end.

## Linking things
Drag the little spiral of a property to another property. That is the pick whip. It writes an expression that says: take the value from there. Now a shadow follows the ball, or a number follows a bar.

Better still is a **slider**. Put the effect Slider Control on a null, and let ten properties look at that one slider. You change one number and everything reacts.

```js
const strength = thisComp.layer("Control").effect("Strength")("Slider")
wiggle(3, strength)
```

The first line finds the slider called Strength on the layer called Control. The second line uses it. So the names have to match, letter for letter.

## When something breaks
Expressions are strict. After Effects switches a broken expression off and shows a warning with the line number. Three causes explain most errors:

- A layer or effect got another name.
- A quote or a bracket is missing.
- The property wants two numbers, for width and height, and gets one.

That last one deserves an example. Scale has two values. So a single number is not enough, and you write both between square brackets.

```js
const size = 100 + Math.sin(time * 4) * 10;
[size, size]
```

The layer breathes: it grows and shrinks ten percent around 100.

## Is it real JavaScript?
Yes. The language is the same as on the web, with extra words that only After Effects knows, such as wiggle and thisComp. But there is no page and no mouse. An expression can only answer one question: what is the value now?

A **script** is something else. That is a program that does work for you once, such as renaming layers or making fifty comps. An expression gives a value on every frame. A script changes the project and is done.

## Keyframes or expressions?
Use keyframes when the movement has to be exactly this one. Use an expression when it repeats, when it follows something else, or when it should look random. And if the animation goes to the web as Lottie, think ahead: expressions do not come along. You convert them to keyframes first. Lesson eight tells you more.

## Say it out loud
**Q.** What is an expression in After Effects?

A small piece of JavaScript on a property. It is calculated on every frame and gives the value, instead of keyframes or on top of them.

**Q.** What do the two numbers in wiggle mean?

The first is how many times per second the value changes, the second is how far it may go. Small numbers look natural, large ones look like an earthquake.

**Q.** What is the difference between an expression and a script?

An expression gives one property a value, on every frame. A script runs once and changes the project, for example by renaming a hundred layers.

**Q.** Your loop jumps at the end of each round. What is wrong?

The last keyframe is not equal to the first. Copy the first one to the end, and the round closes.

```quiz
? What does `time * 90` do on rotation?
+ The layer turns 90 degrees per second
- The layer turns once and stops after 90 seconds
- The layer waits 90 frames
! The word time counts the seconds from the start of the comp.
? Which expression repeats your keyframes?
+ `loopOut("cycle")`
- `wiggle(2, 30)`
- `time * 90`
! Wiggle is random, and time only counts.
? Why do people put a slider on a null object?
+ One number can then control many properties
- It makes the render faster
- A slider cannot sit on another layer
! All expressions look at the same slider.
? An expression on scale gives an error with one number. Why?
+ Scale needs a value for width and one for height
- Scale cannot have expressions
- The number has to be negative
! Put both values between square brackets.
```
