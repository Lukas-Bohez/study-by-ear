# Hierarchy, space and colour
% Visual hierarchy, spacing and colour in UI design
> Before anyone reads a word, their eyes have already chosen where to start. You decide where that is, with size, space, contrast and colour.

## Visual hierarchy
Hierarchy is the order in which people notice things. You build it from differences: larger beside smaller, bold beside regular, dark beside pale, alone beside crowded. If everything is different, nothing stands out. So use few levels, and make the steps between them clear.

Try the squint test. Look at your screen through half closed eyes. The shapes you still see are the hierarchy your users get in the first second. If the logo wins from the task, something is wrong.

## Space does the grouping
Things that are close together seem to belong together. Designers call this proximity. It means that space inside a group must be smaller than the space around it. A label that sits exactly halfway between two fields belongs to neither.

Work with a spacing scale, for example 4, 8, 12, 16, 24, 32 and 48 pixels. A scale removes endless tiny decisions. It also makes a mistake easy to spot, because 17 is not on the list.

```css
:root {
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
}
.card { padding: var(--space-4); }
.card + .card { margin-top: var(--space-6); }
```

The code gives each step a name. The unit is rem, which follows the text size the user chose in their browser. A person who needs larger text also gets matching space.

## Type
Choose one or two typefaces and a small set of sizes. Body text on a website is comfortable from about 16 pixels, with a line height around 1.5. Keep a line of text between roughly 45 and 75 characters. Longer lines make it hard to find the start of the next one.

In CSS you can limit the width of text with `max-width: 65ch`{max width, 65 C H}. One `ch`{C H} is the width of the digit zero in the current font, so the limit grows along with the text.

## Colour with a job
Give each colour a job. One accent colour for actions, a few neutral tones for text and surfaces, and signal colours for success, warning and error. When the accent is used for decoration as well, people no longer know what they can click.

Split your colours into two layers. Base tokens hold the raw values, such as green 600. Semantic tokens hold the meaning, such as "action" or "text muted". Components only use the semantic layer. That is what makes dark mode possible without touching a single component.

```css
:root {
  --green-300: #8fd0af;
  --green-700: #24553f;
  --color-action: var(--green-700);
}
[data-theme="dark"] {
  --color-action: var(--green-300);
}
.button { background: var(--color-action); }
```

The button never knows which theme is active. It asks for the action colour, and the theme decides what that is.

## If you see this, it is
**Two cards with different padding for no reason?** That is an inconsistency. Users feel it as untidy, even if they cannot name it. A spacing scale prevents it.

**A grey text on a slightly lighter grey?** That is a contrast problem. Normal text needs a contrast of at least 4.5:1 with its background. Large text and the edges of controls need at least 3:1.

**A red border as the only sign that a field is wrong?** That is information by colour alone. Someone who does not see red misses it. Add a message and an icon.

**A dark theme made by inverting every colour?** That usually fails. In the dark, large areas need calmer colours, and raised surfaces become lighter instead of getting a shadow. A dark theme is a set of choices, not a filter.

## Is this true?
**Q.** White space is wasted space. We can fit twice as many items if we remove it. True?

You can fit more in, but people take in less. Space shows what belongs together. In a dense tool for experts, smaller spacing can be right, as long as the steps between groups stay visible.

**Q.** The design uses pure red text for errors on a white background, so it is accessible. Is it?

Do not guess, measure. Pure red on white has a contrast of about 4:1. That is just below the 4.5:1 that normal text needs. A darker red passes. And the message still has to say what went wrong.

**Q.** A headline is a heading because it is big and bold. True?

Only for the eyes. A screen reader looks at the element, not the size. Use `h2`{an H 2 element} when the text introduces a section, and style it as you like. Do not choose a heading level because of its default size.

## Where does the change go?
**Q.** The client wants a different brand colour next month. Where do you change it?

In the base token, in one place. Then check the semantic tokens that use it, in both themes, and measure the contrast again. If you find the old colour written directly in a component, replace it with the token while you are there.

**Q.** Two buttons sit side by side, "Delete" and "Cancel", and people press the wrong one. What do you change?

Give them a different weight. The safe choice can stay quiet, and the destructive one gets the signal colour and a precise label, such as "Delete course". Put space between them. For an action that cannot be undone, ask for confirmation, or better, offer undo.

**Q.** The page looks fine on your laptop, but a tester says the text is cramped on a phone. What do you look at?

Look at the padding at the sides, the line height and the length of words in headings. Large headings need to shrink with the screen, for example with `clamp()`{the clamp function}. It takes a minimum, a preferred size and a maximum.

```quiz
? A label is exactly halfway between two input fields. What goes wrong?
+ It is unclear which field it belongs to
- The contrast becomes too low
- The line length becomes too long
! Proximity groups things. The label must be closer to its own field than to the next one.
? Which contrast does normal body text need according to WCAG level AA?
+ At least 4.5:1
- At least 3:1
- At least 2:1
! Large text and the edges of controls may use 3:1, normal text needs 4.5:1.
? Why do components use semantic tokens instead of raw colours?
+ A theme can change the meaning's value without touching the component
- Semantic tokens load faster
- Browsers do not accept raw colours in components
! The component asks for "action". The theme decides which green, or which other colour, that is.
? What does `65ch` limit?
+ The width, measured in characters of the current font
- The number of lines
- The height of a heading
! One `ch`{C H} is the width of the digit zero, so the limit follows the font and its size.
```
