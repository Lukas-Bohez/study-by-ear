# ArtCraft: build the scene first
% ArtCraft explained: AI images with 3D scenes instead of only prompts
> With words alone, you ask for a picture and hope. ArtCraft lets you set up the scene first: the camera, the people, the things. Then the model fills it in.

## The trouble with only a prompt
Ask an image model for a woman at a table with a red cup on the left. You get a beautiful picture, and the cup is on the right. Ask again, and the cup is in the right place, but it is another woman. Words are a poor way to say where something is.

A film maker does it differently. They put down the furniture, place the actors, choose the camera and only then record. ArtCraft calls itself the IDE for artists. An IDE is the workshop in which programmers build their code. The idea is the same: do not only wish, but build.

## Three ways to give direction
**In 2D.** You put pictures on top of each other: a background, a person without background, a cup. You draw with it where something has to come. The model then makes one picture of it, with the right light and shadows.

**In 3D.** You put simple shapes, figures and objects in a space. You place a camera and choose the pose of a figure, like a wooden doll for artists. Then the model turns that rough scene into a finished picture. Do you want a second shot from the other side? Move the camera, and the room stays the same.

**By marking.** You mark a part of an existing picture and say what has to change there. The rest stays. That is called **inpainting**.

## A few words that you will meet
A **3D mesh** is an object made of small triangles. ArtCraft can have one made from a photo, so that you can turn it and place it in your scene.

A **Gaussian splat** is a space made of millions of soft, coloured dots. You can look around in it as in a photo with depth. It is good as scenery, but harder to change than a mesh.

**Kitbashing** comes from model building: making something new from parts of ready-made kits. Here it means building a scene quickly from existing 3D pieces.

## The program and the models
This difference is important. ArtCraft is the workshop. The pictures are made by **models**, and most of those belong to other companies. ArtCraft connects to many of them, for images, video, sound and 3D.

So the program is open source, and most of the models behind it are not. Your computer sends the order to a server, and generating usually costs money or credits. Something that you generate that way does leave your computer. This differs from FigCraft, where nothing leaves your computer unless you share it.

## Rights and honesty
Before you use a picture for work, check three things. What do the terms of the model say about commercial use? Does the picture show a real person, a brand or the recognisable style of a living artist? And does the client know that it was generated?

In many countries, a picture made only by a machine has weak or no copyright. The more you decide and edit yourself, the stronger your position. The rules differ per country and still change.

Do not make pictures of real people without permission. That it is technically possible does not make it right.

## Where does it fit?
Good: mood boards, a storyboard, a background, a first idea for a client. Weak: exact text, a logo, a product that has to look precisely like the real one. For that, use design programs and photos.

## Say it out loud
**Q.** What does ArtCraft add to typing a prompt?

You build the scene yourself, with layers in 2D or with objects, figures and a camera in 3D. The model then follows that structure, so that the composition is your choice.

**Q.** What is inpainting?

Changing only a marked part of a picture. You say what has to come there, and the rest stays the way it is.

**Q.** ArtCraft is open source. Are the pictures then made for free on your computer?

Usually not. The program is open, but most of the models belong to other companies and run on their servers. Generating often costs credits, and your order leaves your computer.

**Q.** Why build a scene in 3D for a flat picture?

Because you control the camera, the distances and the poses. You can also make a second shot of the same room, and it fits the first one.

**Q.** What do you check before you use a generated picture for a client?

The terms of the model, whether people or brands are recognisable, and whether the client knows how it was made.

```quiz
? What is hard to say with only words in a prompt?
+ Exactly where everything is
- Which mood you want
- Which season it is
! That is why you place things in a scene first.
? What is a Gaussian splat?
+ A space made of many soft, coloured dots
- An object made of triangles
- A kind of brush
! An object made of triangles is a mesh.
? What do you keep when you move the camera in a 3D scene?
+ The same room for a second shot
- The same picture
- The same price
! Consistent rooms are difficult with only a prompt.
? What is ArtCraft less suited for?
+ A precise logo with exact text
- A storyboard
- A mood board
! Use a design program for that.
```
