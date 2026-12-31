# Auto layout
% Figma auto layout explained: hug, fill, fixed, padding and gap
> With auto layout, a button grows when its text grows. It is the most important skill in Figma, and it works almost like flexbox on a website.

## The problem it solves
You draw a button with the word Save. Then it has to say Save changes. The text runs out of the button, so you make it wider by hand, and you move everything next to it. Ten languages, ten times.

A frame with auto layout does that by itself. You no longer draw positions. You describe rules.

## Making one
Select something and press Shift A. You get a frame around it that arranges its contents. On the right, you see the rules:

- **Direction.** Next to each other, or under each other. Wrap goes to a new line when there is no more room.
- **Gap.** The space between the things.
- **Padding.** The space between the things and the edge.
- **Alignment.** At the top, in the middle, at the end.

A button is a text with padding. A list is buttons with a gap. A screen is lists with a gap. If you see everything in this way, you can build almost any interface.

## Hug, fill or fixed
This is the part that everybody has to practise. Every element has one of three behaviours, for its width and for its height.

**Hug** means: as large as my contents. A button hugs its text.

**Fill** means: as much room as my parent gives me. A search field fills the width.

**Fixed** means: exactly this number. An avatar is 40 by 40.

One sentence to remember: hug looks inwards, fill looks outwards, fixed looks at nothing.

A classic mistake: the parent hugs its child, and the child wants to fill its parent. They wait for each other. Figma does not allow it, and changes the parent to fixed. If a width suddenly changes from hug to fixed, that is why.

## A card, step by step
Take a card with a photo, a title, a text and a button. The card goes from top to bottom, with a padding of 16 and a gap of 12. The card has a fixed width. The photo, the title and the text fill that width. The button hugs its text. The height of the card hugs, so a longer text makes the card higher.

Now change the title into one of three lines. Everything below moves down. That is the test. If you have to move something by hand, a rule is missing.

## Exceptions
Sometimes one thing has to leave the row, such as a red dot with the number three on the corner of an icon. Tell it to ignore auto layout. In older lessons that is called absolute position. It then no longer takes part, and it gets constraints instead.

And sometimes you want space between, such as a logo at the left and a menu at the right. Set the gap to auto, and the space is divided.

## Grid
Next to rows and columns there is a grid flow. It arranges things in two directions at once: a gallery of photos, or a dashboard in which one card covers two columns. One direction? Use a row or a column. Rows and columns that have to line up with each other? Use grid.

## The same words as on the web
If you know CSS, you already know this. Direction is `flex-direction`. Gap is `gap`, and padding is `padding`. Fill is something like `flex: 1`. The grid flow is CSS grid. This is no accident. A design with good auto layout can be built almost line by line, and a design without it leaves the developer guessing.

## Say it out loud
**Q.** What is auto layout?

A frame that arranges its own contents by rules: direction, gap, padding and alignment. When a text becomes longer, everything adapts.

**Q.** Explain hug, fill and fixed.

Hug is as large as the contents. Fill takes the room that the parent gives. Fixed is a number that never changes.

**Q.** What is the difference between gap and padding?

A gap is the space between the elements. Padding is the space between the elements and the edge of their frame.

**Q.** Constraints or auto layout, which one do you use?

Auto layout when elements follow each other and push each other away, so most of an interface. Constraints for something that sticks to an edge or lies on top.

**Q.** How do you test whether your auto layout is good?

Put in a text that is much too long, and make the frame narrower. If you have to repair anything by hand, a rule is missing.

```quiz
? A button has to become wider when its text gets longer. What do you choose for the width?
+ Hug
- Fixed
- Fill
! Hug looks at the contents.
? A search field has to use all the room in a row. What do you choose?
+ Fill
- Hug
- Fixed
! Fill takes what the parent gives.
? What is padding?
+ The space between the contents and the edge
- The space between two elements
- The thickness of a line
! The space between two elements is the gap.
? Which keys add auto layout?
+ Shift and A
- Control and G
- Alt and L
! The selection gets a frame that arranges its contents.
```
