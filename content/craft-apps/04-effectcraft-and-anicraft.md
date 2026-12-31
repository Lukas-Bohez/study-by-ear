# EffectCraft and AniCraft
% EffectCraft vs After Effects, and AniCraft vs Adobe Animate
> Two Craft apps make things move, and they do it in different ways. One stacks layers with keyframes, the other draws frame by frame. Which one do you need?

## Two kinds of moving pictures
In **EffectCraft** you have finished things, and you let them move. A title comes in, a photo turns slowly, smoke goes over it. It works like After Effects: compositions, layers, keyframes, effects, masks, expressions, a camera.

In **AniCraft** you draw on a stage, frame after frame, and the program helps with what lies between. It works like Adobe Animate, which used to be called Flash. It is for a cartoon figure, a game or a short joke.

A test: do you see a sentence that has to become beautiful? EffectCraft. Do you see a little man that has to walk? AniCraft.

## If you know After Effects
The course on motion design works almost entirely in EffectCraft as well. F9 gives an Easy Ease. There is a graph editor with a value graph and a speed graph. Trim Paths, repeaters, track mattes, parents, precomps: all there. Expressions are JavaScript, with `wiggle` and `loopOut`.

Three things are different, and that is where it becomes interesting.

**Lottie is built in.** You can open Lottie files and export them, without a plug-in. The limits of Lottie stay the same: no player knows every effect.

**The project is readable text.** It is saved as JSON. Put it in Git, and you see which keyframe changed since yesterday. In After Effects, you see only that the file is different.

**Everything has a command.** You can render from a terminal, without a window.

## What you have to test
The makers write that it is an alpha, and that they still work on how exactly the picture matches. So do not promise a client that an old project of After Effects comes out the same. Plug-ins from other companies will not work either. Many studios depend on those, for example for particles and light.

Do a small test with your own kind of work: one text, one mask, one effect that you always use, and the export that your client asks for. After one hour, you know more than after ten videos.

## A few words for AniCraft
A **keyframe** is a drawing here, or a position. A **tween** is what the program makes between two keyframes. The word comes from in between. A **classic tween** moves something from here to there. A **shape tween** changes one shape into another, such as a circle that becomes a star.

**Onion skinning** shows the previous and next drawings faintly through the paper, as if you draw on thin sheets. Without it, you cannot keep a walk even.

A **symbol** is a drawing with its own timeline that you use more often. A wheel turns in its own symbol, and the car drives with two copies of it. It is the same idea as a precomp in EffectCraft and a component in FigCraft. Learn the idea once, and you recognise it everywhere.

AniCraft can open documents of Adobe Animate, and it exports as GIF, as separate pictures, as a sprite sheet for a game, as Lottie and as video.

## A sprite sheet?
A **sprite sheet** is one large picture with all the small pictures of a movement next to each other. A game shows them one after the other, very fast. One file loads faster than thirty. Many 2D games work this way.

## Say it out loud
**Q.** What is the difference between EffectCraft and AniCraft?

EffectCraft moves finished layers with keyframes and effects, like After Effects. AniCraft is for drawing animation on a stage, with frames and tweens, like Adobe Animate.

**Q.** Why is it useful that a project is saved as readable text?

You can keep it in Git and see exactly what changed between two versions. A script can also read it or change it.

**Q.** What is onion skinning?

The previous and next drawings shine through faintly while you draw. So you see how far something has to move, and the movement stays even.

**Q.** Can you take an old After Effects project to EffectCraft for a client?

Do not count on it. It is an early version, the picture may differ, and plug-ins of other companies do not come along. Test it on a copy, and finish running jobs in the program in which they began.

**Q.** What is a sprite sheet?

One picture that holds all the frames of a movement. A game shows a different part each time, so you see it move, and only one file has to load.

```quiz
? A little man has to walk, drawn by you. Which program fits?
+ AniCraft
- EffectCraft
- FigCraft
! Drawing frame by frame is its work.
? What is a tween?
+ What the program makes between two keyframes
- A sound effect
- The end of a film
! The word comes from in between.
? What does a precomp, a symbol and a component have in common?
+ You make it once and use it many times
- They exist only in 3D
- They cannot be changed
! Change the original, and the copies follow.
? What do you do before you use EffectCraft for a paid job?
+ A small test with your own kind of work and the right export
- Delete After Effects
- Promise that everything looks the same
! It is still an early version.
```
