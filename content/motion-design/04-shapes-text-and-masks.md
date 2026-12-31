# Shapes, text and masks
% Shape layers, trim paths, masks and track mattes in After Effects
> Lines that draw themselves, letters that arrive one by one, and pictures that show through type. Three building blocks make most of the motion graphics around you.

## Shape layers
A shape layer is a drawing made of paths, inside After Effects. It is vector work: the program remembers the points and curves, not the pixels. So you can make it larger without losing sharpness.

A shape has a path, a fill and a stroke. The fill is the colour inside. The stroke is the line around it. Open the layer and you find an Add button. Behind it are the operators, and they are the fun part.

**Trim Paths** shows only a part of the line. Animate the end from 0 to 100 percent, and the line draws itself. Signatures, routes on a map and check marks are all made this way.

**Repeater** makes copies with a fixed step between them. One small line, twelve copies, each turned 30 degrees, and you have the face of a clock.

**Round Corners** and **Wiggle Paths** do what they say.

## One trap with shapes
If you draw a shape while another layer is selected, After Effects thinks that you want a mask on that layer. Nothing is selected? Then you get a new shape layer. So click in an empty part of the timeline first.

## Text that moves
You can animate a whole text with position and opacity. But a text layer also has **animators**. An animator says what is different, for example 50 pixels lower and invisible. A **range selector** says which letters that applies to. Move the range from the start to the end, and the letters arrive one after the other.

Two questions decide everything: what changes, and which letters does it touch. You can work by letter, by word or by line. For something that people have to read, use words or lines. Letters are for short titles.

Give people time. Read the text aloud at a normal pace while it is on the screen. If you cannot finish it, neither can they.

## A mask or a track matte?
Both hide a part of a layer, and people often mix them up.

A **mask** is a path that you draw on the layer itself. It belongs to that layer. Soft edges, moving edges, several masks on one layer: all possible. Use it to cut something out.

A **track matte** uses another layer as the stencil. Put a video under a word, choose the word as its matte, and the video is only visible inside the letters. The stencil can be a text, a shape or a video, and it can move on its own.

There are two kinds. An alpha matte looks at how opaque the stencil is. A luma matte looks at how bright it is: white shows, black hides.

A rule of thumb. If the hole belongs to the picture, use a mask. If the hole is something with a life of its own, use a matte.

## Illustrator files
Many designs come from Illustrator or Figma. An Illustrator file can come in as a composition, with every layer apart. Ask the designer to split the drawing into layers with clear names before you start. An arm that has to move needs to be a layer of its own.

To animate the paths themselves, you turn the vector layer into a shape layer. After that, Trim Paths works on it.

## Say it out loud
**Q.** How do you make a line that draws itself?

Make it a shape layer with a stroke, add Trim Paths, and animate the end from 0 to 100 percent.

**Q.** What is the difference between a mask and a track matte?

A mask is a path on the layer itself. A track matte uses another layer as the stencil, and that layer can be a text or a video with its own movement.

**Q.** When do you use a luma matte instead of an alpha matte?

When the stencil has no transparency but does have light and dark, such as a black and white video of ink. White shows the picture, black hides it.

**Q.** You wanted a new circle, but a part of your photo disappeared. What happened?

The photo was selected, so the circle became a mask on it. Undo, click in an empty part of the timeline, and draw again.

```quiz
? Which operator makes a line draw itself?
+ Trim Paths
- Repeater
- Round Corners
! Animate the end of the path from 0 to 100 percent.
? A video has to be visible only inside the letters of a word. What do you use?
+ A track matte
- An adjustment layer
- A null object
! The word is the stencil for the video.
? What does a range selector decide?
+ Which letters the change applies to
- How large the text is
- Which font is used
! The animator says what changes, the range says where.
? Why does a vector shape stay sharp when you enlarge it?
+ The program stores points and curves, not pixels
- It has more pixels than a photo
- It is saved in 4K
! The picture is drawn again at every size.
```
