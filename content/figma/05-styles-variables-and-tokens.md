# Styles, variables and design tokens
% Figma variables vs styles vs design tokens, with modes for dark
> Never type the same colour twice. This lesson explains styles, variables and tokens, how they differ, and how one switch turns a whole design dark.

## The blue problem
A product uses blue on 300 places. The boss wants another blue. If you typed the colour code everywhere, you now have a boring week. If you gave the blue a name and used that name, it takes one minute.

Figma has two ways to give something a name. They look alike, and you need both.

## Styles
A **style** is a saved look. It can hold several things at once. A text style contains the font, the size, the weight and the line height. A colour style can contain a gradient, and an effect style contains a shadow.

## Variables
A **variable** is one value with a name. There are four kinds: a colour, a number, a text, and true or false. A number can be a distance, a round corner or a width.

A variable has something that a style does not: **modes**. The variable called background is white in the mode Light, and almost black in the mode Dark. You switch the mode of a frame, and everything in it follows. The same trick works for languages, for compact and spacious, or for three brands.

## So which one?
A single value, or something that changes with the mode? A variable. A whole recipe, such as a text style or a gradient? A style. And they work together: inside a text style, the size can be a variable.

## Names in layers
Do not call a colour blue on the places where you use it. Work in two layers.

The first layer says what you have: `blue-600`, `grey-100`. These are the **primitives**, the paint in the cupboard.

The second layer says what it is for: `button-background`, `text-quiet`, `border`. These are the **semantic** names. Each one points at a paint. That pointing is called an **alias**.

Designers use only the second layer. If the button becomes green, you point `button-background` at another paint, and nobody has to search. And dark mode is simply: the same names, pointing at other paints.

## What is a design token?
A **design token** is the same thought, but for everybody. A named value that does not belong to one program. The website, the app for iPhone, the app for Android and the design all use the token text quiet. Each one stores it in its own way. On the web, it is a custom property in CSS.

So: a variable is how Figma stores a token. The words are often used for the same thing, and that is fine, as long as you know that tokens also live outside Figma. A file in JSON, an official format from a group at the W3C and tools such as Style Dictionary carry them from one place to the other.

And a **design system** is more than tokens. It is the tokens, plus the components, plus the rules for using them, plus people who take care of it.

## Contrast in both modes
Dark is not just light turned around. Pure white text on pure black shines too much for many people. Shadows disappear, so a card in the dark becomes a little lighter instead. And check the contrast in every mode: normal text needs at least 4.5 to 1.

## Say it out loud
**Q.** What is the difference between a style and a variable in Figma?

A variable holds one value, such as a colour or a number, and it can differ per mode. A style holds a whole look, such as a font with its size and line height.

**Q.** What is a design token?

A named design value that every platform shares, such as the colour for quiet text. In Figma you store it as a variable, on the web as a custom property.

**Q.** Why do you give a colour two names?

One says what it is, such as blue 600. The other says what it is for, such as button background. If the purpose gets another colour, you change one link and not every screen.

**Q.** How do you make a dark mode with variables?

Give the same semantic names a second mode, with other colours behind them. Then switch the mode on the frame, and check the contrast again.

**Q.** Is a set of components already a design system?

It is a part of it. A design system also has shared tokens, rules for when to use what, documentation, and people who keep it up to date.

```quiz
? What can a variable do that a style cannot?
+ Have another value in each mode
- Contain a gradient
- Contain a font with its line height
! That is how light and dark work.
? Which name is semantic?
+ `text-quiet`
- `blue-600`
- `grey-100`
! It says what the colour is for, not what it looks like.
? What is an alias?
+ A variable that points at another variable
- A copy of a file
- The nickname of a colleague
! Button background points at blue 600.
? Where do design tokens live?
+ In design and in code, outside any single program
- Only in Figma
- Only in the browser
! That is the point: everybody uses the same named value.
```
