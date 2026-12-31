# Frames, groups and constraints
% Figma frames vs groups vs sections, and constraints explained
> Everything in Figma sits in a frame. Know the difference between a frame, a group and a section, and half of the confusion disappears.

## The frame
A frame is a box with its own size. A phone screen is a frame. So is a card on that screen, and so is a button on the card. Frames go inside frames, as boxes in boxes.

If you know HTML, think of a `div`. If you do not, think of a tray: you put things on it, and you carry them together.

A frame can have a background, round corners and a grid. It can hide what sticks out, which is called clip content. And it can arrange its contents by itself. That is auto layout, and it gets the next lesson.

## Group, frame or section?
A **group** has no size of its own. It is exactly as large as what is in it. Make the group larger, and everything inside is stretched. Good for a drawing, such as an icon made of five shapes that belong together.

A **frame** has its own size, and its contents can react when it changes. Good for everything that is part of an interface.

A **section** is a large area on the canvas in which you put frames together, for example all screens of the payment. It is order for people and has no place in the design itself.

Do you doubt? Take a frame. The keys are Control G for a group and Control Alt G for a frame around your selection. On a Mac, that is Command and Option.

## Constraints: what happens when it grows
You design a screen of 390 pixels wide. Then somebody opens it on a wider phone. What does the close button at the right do? Without a rule, it stays 340 pixels from the left, and now it floats somewhere in the middle.

A constraint is that rule. It says to which edge a thing is attached.

- Right: it keeps its distance to the right edge. For the close button.
- Left and right: it becomes wider with the screen. For a search field.
- Center: it stays in the middle. For a logo.
- Scale: it grows in proportion. Rarely what you want.

Constraints work inside a frame, and not inside a group. That is one more reason to choose frames.

## Grids
A layout grid is a set of guide lines on a frame. Two kinds are common. A grid of columns, for example twelve for a wide screen and four for a phone, helps you line things up. And many teams work in steps of eight pixels: distances of 8, 16, 24 and 32. You then have fewer choices, and everything seems to belong together.

A grid is an aid. A design is not good because it follows the lines.

## Names that help
Press Control R and give a layer a name. Frame 427 says nothing. Product card says it all. Names are not only for people. Developers read them, and tools that turn designs into code read them as well.

Drawing order counts too. What is higher in the list of layers lies on top.

## Say it out loud
**Q.** What is the difference between a frame and a group?

A frame has its own size and rules for its contents. A group is exactly as large as what is in it, and stretches everything when you change its size.

**Q.** What does a constraint do?

It says to which edge an object is attached when its frame changes size. So a close button stays in the corner, and a search field becomes wider.

**Q.** Your constraints do nothing. What do you check?

Whether the object is directly inside a frame. Constraints do not work in a group. And inside auto layout, other rules decide.

**Q.** Why do designers work in steps of eight pixels?

It limits the choices. Distances repeat, so the whole looks calm, and nobody has to discuss 13 or 14 pixels.

**Q.** When is a section useful?

When a file has many screens. You put the screens of one part together in a section with a name, so that others find their way.

```quiz
? You make a group twice as wide. What happens?
+ Everything inside is stretched
- The contents stay the same and get more room
- Nothing, a group cannot change
! A group has no size of its own. A frame does.
? Which constraint fits a search field that has to grow with the screen?
+ Left and right
- Center
- Right
! It keeps its distance to both edges, so it becomes wider.
? What does clip content do?
+ It hides what sticks out of the frame
- It removes unused layers
- It attaches a comment
! Useful for a list that scrolls.
? What is a section for?
+ Keeping screens together on the canvas
- Making a button react to a click
- Changing the size of a photo
! It is order for people, not a part of the interface.
```
