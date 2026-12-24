# CSS, the looks
% Learn CSS from zero: rules, boxes and layout
> A style rule has only two halves: what do you mean, and what should it look like. The rest is knowing how boxes behave.

## Pointing and telling
```css
p {
  color: #333;
  line-height: 1.6;
}
.card {
  background: white;
}
```

In front of the curly brackets you point at something. That is the selector. Between the brackets you tell what you want, line by line: a property, a colon, a value. The first rule is for all paragraphs. The second one starts with a dot, so it is for everything with the class card.

In practice you use classes nearly all the time. They say what you mean, and they do not break when you replace an element.

## Everything is a box
Every element is a rectangle, even a round button. From the inside to the outside there are four layers. First the content. Then the padding, that is space inside the box. Then the border. Then the margin, that is space outside the box.

Think of a painting on a wall. The padding is the white edge around the picture, the border is the frame, and the margin is the distance to the next painting.

## Next to each other
Paragraphs and headings stand below each other by themselves. Do you want things next to each other, then tell their parent.
```css
.menu {
  display: flex;
  gap: 1rem;
  align-items: center;
}
```

The children of the menu now stand in a row, with space between them, and in the middle by height. You wrote nothing on the children themselves. That is the big idea: layout belongs to the parent.

For rows and columns together you use grid. For one row or one column you use flex.

## Sizes that move along
A pixel is always the same size. The unit `rem`{rem} is based on the text size that the visitor chose. So somebody who needs bigger letters gets a page that grows with them. Use it for text and for space.

## On a phone
```css
.cards { display: grid; gap: 1rem; }

@media (min-width: 40rem) {
  .cards { grid-template-columns: 1fr 1fr; }
}
```

Write the version for the phone first: one column, and that needs no extra rule. Then add a condition. When there is enough room, there are two columns.

## When your rule does nothing
It happens to everybody, every day. Press F12, choose the arrow at the top left, and click on the element. You now see all rules for it.

- Is your rule not in the list? Then your selector points at something else.
- Is it crossed out? Then another rule wins.
- Is there a warning next to it? Then you made a typing mistake.

## Is this true?
**Q.** Two rules with a class say something different about the same element. Which one wins?

The one that comes last in the file. Only when one of the selectors is more precise, that one wins, wherever it stands.

**Q.** I want more space between the text and the edge of my button. Margin or padding?

Padding. That space is inside the box. Margin would push the neighbours away.

```quiz
? What does the dot in `.card`{card, with a dot} mean?
+ It points at a class
- It is a comment
- It points at an id
! An id gets a hash sign.
? You want three buttons next to each other. Where do you write `display: flex`?
+ On their parent
- On every button
- On the first button
! Layout belongs to the parent.
? Which space lies outside the border?
+ Margin
- Padding
- The content
! It is the distance to the next painting.
? Your rule is crossed out in the developer tools. What does that mean?
+ Another rule wins
- The file was not found
- The browser is too old
! The winner stands higher in the same list.
```
