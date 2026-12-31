# Motion on the web: Lottie, Rive, CSS or video
% Lottie vs Rive vs CSS vs video: which one for your website?
> You made something beautiful in After Effects, and now it has to go on a website. A video is one answer, and often not the best one.

## Why not just a video?
A video is a row of pictures. It has one size, a background, and no idea that somebody clicked. A small icon that lights up under the mouse does not need thirty pictures per second. It needs a few shapes and a description of their movement.

There are four common ways. They do not replace each other. Each has its own kind of job.

## CSS: for the interface itself
A panel that slides, a button that reacts, a menu that opens. A developer writes that in a few lines, and there is nothing to download. Use it for movement of the page itself. The course Interaction Design has a lesson about it.

## Lottie: a recording of vectors
Lottie is a file format, not a program. The name comes from Lotte Reiniger, a pioneer of animated film. The file is JSON, a text that describes shapes and keyframes. A small player on the page reads it and draws the shapes at any size.

The usual route starts in After Effects. A plug-in called Bodymovin, or the one from LottieFiles, exports the comp. A developer puts the file and the player on the page. Other programs can export Lottie as well.

There is also dotLottie. That is the same animation in a compressed package, so it is smaller and can hold several animations.

## What does not survive
This is where most projects go wrong. The player knows only a part of what After Effects can do.

- Fine: shape layers, position, scale, rotation, opacity, Trim Paths, repeaters, precomps, parents and alpha mattes.
- With care: masks in special modes, luma mattes, text with animators, and simple effects such as a drop shadow. Test these in the player that you use.
- Not: expressions, adjustment layers, cameras, lights, glow and most other effects.

Convert expressions to keyframes before you export. And do not put a photo in it. The photo travels inside the text file and makes it heavy.

So decide on the first day that it becomes a Lottie file. Then you work with shapes from the start, and you do not have to rebuild everything on the last day.

## Rive: when it has to react
Rive is a program and a format of its own. Its strength is the **state machine**. You draw several states, such as sleeping, awake and happy, and you decide what makes it go from one to another. The page tells Rive that the mouse is near, and the character looks up.

Lottie plays something. Rive reacts. A Lottie file can be started, stopped and moved to a certain frame by code, so simple reactions are possible. Does it have many states that flow into each other? Then Rive is easier.

You do not make Rive animations in After Effects. You draw and animate in the editor of Rive.

## Video and GIF
Filmed pictures, or an animation full of glow, grain and particles: that is a video. Mute it, let it loop, and give it a still picture for the first moment.

A GIF is almost never the best choice. It has at most 256 colours per frame, hard edges and large files. It survives because it works in every chat and every mail. For a website, a short video is smaller and nicer.

## Three rules for the web
Respect people who prefer less motion. Their device tells the page so, and then you show a still picture.

Do not let anything loop for ever next to a text that people have to read.

And measure. An animation of two megabytes at the top of the page costs more visitors than it wins.

## Say it out loud
**Q.** What is Lottie?

A file format for vector animation. It describes shapes and keyframes as text, and a small player draws them on a website or in an app, sharp at every size.

**Q.** What is the difference between Lottie and Rive?

Lottie plays an animation that was made beforehand, often in After Effects. Rive has its own editor and a state machine, so the animation can react to what somebody does.

**Q.** Your Lottie file misses the glow and the wiggle. Why?

The player does not support them. Glow is an effect, and wiggle is an expression. Convert the expression to keyframes, and draw the glow in another way or leave it out.

**Q.** A designer wants to animate the opening of a menu with Lottie. What do you advise?

CSS. The menu is part of the page itself, a few lines are enough, and there is no player to download.

**Q.** When is a video the right choice on a website?

For filmed pictures, and for animation with heavy effects such as grain and particles. Those cannot be described as simple shapes.

```quiz
? What is inside a Lottie file?
+ A description of shapes and keyframes, as text
- A row of photos
- A small website
! A player reads the text and draws the shapes.
? Which part of After Effects does not come along to Lottie?
+ Expressions
- Shape layers
- Trim Paths
! Convert them to keyframes before you export.
? A character has to look at the mouse and laugh after a click. What fits best?
+ Rive, with a state machine
- A GIF
- An MP4
! It has several states, and the visitor decides which one comes next.
? Why is a GIF rarely the best choice for a website?
+ Few colours and large files
- Browsers cannot show it
- It always has sound
! A short muted video looks better and is usually smaller.
```
