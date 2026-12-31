# Your first composition
% After Effects for beginners: compositions, layers and keyframes
> Projects, compositions, layers and keyframes: the four words you need to make something move, and the three panels where you find them.

## Four words
A **project** is the file that you save. It does not hold your pictures and videos. It only remembers where they are on your disk. Move a folder, and After Effects asks where the footage went. So keep everything of one job in one folder.

A **composition**, or comp, is a stage with a size, a frame rate and a length. For example 1920 by 1080 pixels, 25 frames per second, five seconds. A project can hold many comps.

A **layer** is one thing on that stage: a text, a shape, a picture, a video. Layers at the top of the list cover the layers below.

A **keyframe** says: at this moment, this property has this value. Two keyframes with different values make a movement. The program fills in everything between them. That filling in is called interpolation.

## Three panels
On the left is the Project panel, with everything you imported. In the middle is the Composition panel, where you see the picture. At the bottom is the Timeline, with your layers and a line for the current time.

There are many more panels. You can ignore them for now. If your screen becomes a mess, there is a menu to reset the workspace.

## The five properties
Open a layer in the timeline, and you find a group called Transform. Every visual layer has the same five properties, and each has a key.

- Anchor point, with the A
- Position, with the P
- Scale, with the S
- Rotation, with the R
- Opacity, with the T. Think of transparency.

Press the letter, and only that property is shown. These five make most of the animation that you see on television.

## Make something move
Here is a complete first exercise. Make a new composition of three seconds. Type a word with the text tool. Put the current time at the start, press P, and click the stopwatch in front of Position. The stopwatch means: this property may change from now on. It also makes the first keyframe.

Go to one second. Drag the word to another place. A second keyframe appears by itself. Press the space bar. The word moves.

A common mistake is to click the stopwatch again to add another keyframe. That switches the property off and deletes all its keyframes. To add one, change the value, or use the small diamond at the left of the row.

## The anchor point
The anchor point is the pin through a layer. The layer turns around it and grows from it. A door has its anchor at the hinge. The hand of a clock has its anchor at the centre of the clock, not at the middle of the hand.

If a rotation looks wrong, the anchor point is almost always the reason. Set it before you make keyframes.

## Preview and export
The space bar plays a preview. After Effects first calculates each frame and keeps it in memory. A green line above the timeline shows which frames are ready. Slow preview? Lower the resolution of the preview to half. Your final video stays sharp.

To make a video file, add the comp to the render queue, or send it to Adobe Media Encoder, a separate program that turns comps into files while you keep working.

## Say it out loud
**Q.** What is the difference between a project and a composition?

The project is the file you save, with everything in it. A composition is one stage inside that project, with its own size, frame rate and length.

**Q.** You send only the project file to a colleague. What goes wrong?

The pictures and videos are missing, because the project only remembers where they are. Send the whole folder, or let After Effects collect the files first.

**Q.** What does the stopwatch do?

It says that a property may change over time, and it makes the first keyframe. Click it again and all keyframes of that property are gone.

**Q.** A wheel turns around a point outside itself. What do you check?

The anchor point. A layer turns around its anchor, so it has to be in the middle of the wheel.

```quiz
? What does a keyframe store?
+ The value of one property at one moment
- A complete picture of the screen
- The length of the video
! Two keyframes with different values make a movement between them.
? Which key shows the opacity of a layer?
+ T
- O
- P
! P is position. For opacity, think of the T in transparency.
? You want a door to open. Where does the anchor point go?
+ At the hinge
- In the middle of the door
- At the handle
! A layer turns around its anchor point.
? Why is a preview at half resolution useful?
+ It calculates faster, and the final video stays sharp
- It makes the file smaller
- It removes keyframes
! The resolution of the preview is only for looking while you work.
```
