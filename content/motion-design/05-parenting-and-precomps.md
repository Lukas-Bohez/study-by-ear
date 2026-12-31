# Parenting, precomps and other order
% Precomps, null objects and adjustment layers explained simply
> Ten layers are easy, a hundred are a mess. Four tools keep a large animation in hand: parents, nulls, precomps and adjustment layers.

## Parent and child
Give a layer a parent, and it follows. When the parent moves, turns or grows, the child does the same. A hand follows the lower arm, and the lower arm follows the upper arm. You animate three rotations, and the whole arm moves.

One property does not travel: opacity. If the parent fades out, the child stays visible. That surprises everybody once.

A child can still have its own movement. A passenger walks through a moving train. The train is the parent, and the walk belongs to the passenger.

## The null object
A null is a layer that you cannot see in the final video. It exists only to be a parent. Do you have eight layers that have to move together, and no layer that is the natural boss? Make a null, link the eight to it, and animate one thing instead of eight.

## Precomps
You can put a composition inside another composition. Then it behaves as one layer. That is a precomp, or nested comp. When you take existing layers and pack them into a new comp, you are pre-composing.

Three good reasons to do that:

- You want to use the same thing several times, such as a turning wheel. Change the precomp once, and all copies change.
- You want one effect on a group of layers together.
- You want order. A scene of forty layers becomes one line with a clear name.

A drawback: you hide the timing. If a sound falls on second three, you no longer see the keyframes that belong to it. So do not pack everything away.

## Null or precomp?
Beginners ask this all the time. A null moves layers together, and they all stay visible in the timeline. A precomp makes one picture out of them. Only moving together? Take a null. Repeating, or an effect on the whole? Take a precomp.

## Adjustment layers
An adjustment layer is an empty layer whose effects work on everything below it. Put a colour correction on it, and the whole scene changes. Switch it off, and everything is back. It is like a coloured glass plate over a stack of papers.

It works only on what lies below. Layers above it stay the way they are.

## Blurry after scaling
You enlarge a precomp and it becomes blurry, although it is full of vector shapes. After Effects first makes a picture of the precomp, and then enlarges that picture.

There is a switch for it in the timeline, a small star. For a precomp it is called Collapse Transformations, and for a vector file it is called Continuously Rasterize. With the switch on, the program scales first and draws afterwards, so it stays sharp.

## Motion blur
A camera smears fast movement, because the shutter is open for a moment. Our eyes expect that. Switch on motion blur for the layers that move fast, and once for the whole comp. It makes quick movements softer. It also makes the calculation slower, so switch it on at the end.

## Names and colours
Rename a layer with the Enter key. A project with layers called shape layer 14 is a punishment for whoever opens it next, and usually that is you. Give the groups a colour, and put comps, footage and sound in their own folders.

## Say it out loud
**Q.** What does a child take over from its parent, and what not?

It follows position, scale and rotation. Opacity does not travel, so a parent that fades out leaves its children visible.

**Q.** What is a null object for?

It is an invisible layer that serves as a parent. You animate the null, and every layer linked to it moves along.

**Q.** When do you choose a precomp and not a null?

When you want to repeat something, or put one effect on a group as a whole. For moving together only, a null is enough and keeps the layers in view.

**Q.** A nested comp with vector shapes becomes blurry when you enlarge it. What do you do?

Switch on Collapse Transformations. Then the program scales before it draws, and the shapes stay sharp.

```quiz
? A parent fades to zero opacity. What does the child do?
+ It stays visible
- It fades as well
- It loses its parent
! Position, scale and rotation travel. Opacity does not.
? Where does an adjustment layer work?
+ On all layers below it
- On all layers above it
- Only on the next layer in time
! Like a coloured glass plate on a stack of papers.
? You need the same turning wheel six times. What is the best way?
+ One precomp, used six times
- Six copies with their own keyframes
- One null with six colours
! Change the precomp once, and all six change.
? Why switch on motion blur late?
+ It makes the preview slower
- It deletes keyframes
- It works only once
! Every frame takes more calculation, so finish the timing first.
```
