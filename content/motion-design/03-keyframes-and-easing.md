# Keyframes and easing
% Easing in After Effects: Easy Ease and the graph editor explained
> The same two keyframes can feel like a robot or like a feather. The difference is easing, and the graph editor is where you control it.

## Why it looks dead
Move a box from left to right with two keyframes. It starts at full speed, crosses the screen at the same speed and stops as if it hit a wall. Nothing in the world does that. A car needs time to get going, and time to brake.

This constant speed is called linear. It is right for a clock hand, a spinner or a slow background. For most other things it feels dead.

## Easy Ease
Select the keyframes and press F9. That is Easy Ease. The movement now starts slowly, becomes faster and slows down at the end. The keyframe changes from a diamond into an hourglass.

It is a big improvement, and it is also what every beginner uses for everything. The professional look comes from the next step: making the ease uneven.

## The graph editor
The graph editor shows a property as a line. There are two ways to look at it, and mixing them up causes most of the confusion.

The **value graph** shows where something is. Time goes to the right, the value goes up. A steep line means fast. A flat line means that nothing moves.

The **speed graph** shows how fast it goes. A high point means fast, and zero means standing still. Easy Ease looks like a hill here.

Pull the handles, and you change the shape. Make the hill high at the start with a long tail, and the object shoots away and lands softly. Designers often call that snappy.

## In, out and which one you need
Easing out of a keyframe is the way a movement leaves. Easing into a keyframe is the way it arrives.

Careful: on the web the words work the other way around. In CSS, ease out means that the end of the movement is slow. In After Effects, Easy Ease Out makes the start slow, because the layer leaves the keyframe gently. Same words, opposite meaning. When you work with a developer, say "fast start, soft landing" instead.

## What the old animators knew
In 1981 two animators of Disney, Frank Thomas and Ollie Johnston, wrote down twelve principles. You do not need all twelve for a logo. These five you use every day.

**Slow in and slow out** is easing.

**Anticipation** is a small movement in the other direction first. A ball sinks a little before it jumps.

**Follow through and overlapping action** means that not everything stops at the same time. A coat still swings when the person stands still.

**Squash and stretch** gives weight. A soft ball becomes flat when it lands. Keep the volume the same: wider also means lower.

**Timing** is the number of frames. The same movement in six frames is a slap, and in thirty frames it is a stroke.

## Overshoot and offset
Overshoot means going past the target and coming back. Scale to 110 percent, then to 100. It gives energy, but use it for something light and playful. The logo of a hospital should not bounce.

Offset means starting layers a few frames after each other. Take five words that rise together, and shift each one two frames. It becomes a wave. This one trick improves more beginner work than any effect.

## Say it out loud
**Q.** What does easing do?

It changes the speed during a movement, so that something starts or stops gradually. Without it, everything moves at a constant speed and feels mechanical.

**Q.** What is the difference between the value graph and the speed graph?

The value graph shows where something is, the speed graph shows how fast it goes. In the value graph a flat line means standing still. In the speed graph a line at zero means standing still.

**Q.** A developer says ease out, and you make an Easy Ease Out in After Effects. Is that the same?

No. In CSS, ease out has a slow end. In After Effects, Easy Ease Out has a slow start. Describe the movement in plain words, or give the numbers of the curve.

**Q.** Ten icons appear at the same time and it looks heavy. What do you try first?

Offset them by two or three frames each. The eye can follow the wave, and the whole feels lighter without any new keyframe.

```quiz
? What does F9 do?
+ It gives the selected keyframes Easy Ease
- It plays the preview
- It opens the render queue
! The diamonds change into hourglasses.
? The line in the value graph is flat. What happens on the screen?
+ Nothing moves
- It moves at a constant speed
- It moves very fast
! The value stays the same, so the object stands still.
? What is anticipation?
+ A small movement in the opposite direction before the real one
- A movement that goes too far and comes back
- A coat that still swings after the stop
! Going too far and coming back is overshoot. The coat is follow through.
? A ball becomes wider when it lands. What has to happen as well?
+ It becomes lower
- It becomes taller
- It changes colour
! The volume stays the same, or it looks as if the ball grows.
```
