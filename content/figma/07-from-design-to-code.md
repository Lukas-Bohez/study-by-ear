# From design to code
% Figma Dev Mode and design handoff: what developers really need
> A design is finished when somebody can build it without guessing. This lesson covers Dev Mode, measuring, exporting, and the talk that no tool replaces.

## What a developer needs
A developer opens your file and has questions. How large is the space between these two? What happens on a phone? What if the name has forty letters? Which blue is this? A picture answers the first question. The others need rules.

You already learned those rules. Auto layout says how things adapt. Variables say which blue. Components say what is the same. A tidy file is half of the handoff.

## Dev Mode
Dev Mode is another view on the same file. You click on something and see its distances, its colours with the names of the variables, and a piece of code. In a paid team you need a Full or Dev seat for it. With another seat you can still look and see basic properties.

A designer can mark a frame as **ready for development**. That prevents a well-known accident: somebody builds a version that was only an experiment. You can also add notes and measurements, and compare the current version with an older one to see what changed.

## Is the code in Dev Mode good?
It is a hint, not a component. For a colour, a shadow or a font, you can copy it. For the layout, use it to understand the intention. It does not know which button your project already has, and it knows nothing about keyboards or screen readers.

**Code Connect** fills one gap. A team links the button in Figma to the button in its own code. Dev Mode then shows how you use the real one, instead of code for a new one.

## Pixels are not a law
Text on a website is measured in `rem`, so that it grows when somebody chooses larger letters. The design says 16 pixels, and the developer writes one rem. That is not a mistake.

A screen in Figma has one width, and the web has all of them. Say what happens in between. Draw a narrow and a wide version, and write down when it changes from one to the other.

## Exporting
An icon goes out as SVG. That is a drawing in text, sharp at every size, and the code can change its colour. Give icons a frame of equal size, such as 24 by 24, so that they line up.

A photo goes out as a picture, for example WebP or JPG, at two times the size at which it is shown. Then it is also sharp on a good screen. Never export text as a picture. Nobody can enlarge it, translate it or have it read aloud.

## What is not in the drawing
Write these next to the design, or talk about them:

- What is the order when somebody uses the Tab key?
- What does a screen reader say for a button with only an icon?
- What appears while it loads, and what if it goes wrong?
- Which movement belongs to it, how long, and what is the curve?

## A handoff is a conversation
Do not throw a finished file over the wall. Show a sketch to a developer in the first week. They know that one small change saves three days, and you know which detail may not disappear. Later, look at the built version together. Differences are often a good reason, and sometimes a mistake. You only find out by asking.

## Say it out loud
**Q.** What is Dev Mode?

A view on a design file for the people who build it. It shows distances, names of variables, notes, what is ready, and small pieces of code.

**Q.** Can you copy the code from Dev Mode into your project?

Small things such as colours and shadows, yes. For the rest it is a hint, because it does not know your own components, and it does not take care of keyboards and screen readers.

**Q.** In which format do you export an icon, and why?

As SVG. It stays sharp at every size, it is small, and the colour can be changed in code.

**Q.** What do you add to a design so that it can be built without guessing?

The states such as empty, loading and error, the behaviour on narrow and wide screens, the order for the keyboard, and the movement. A picture alone does not say those things.

**Q.** What is Code Connect for?

It links a component in Figma to the real component in the code of the team. Developers then see how to use their own button and do not build a second one.

```quiz
? What does ready for development prevent?
+ That somebody builds an unfinished experiment
- That somebody comments on the design
- That the file becomes too large
! The mark says which version counts.
? A design says 16 pixels, and the developer writes one rem. Is that wrong?
+ No, it lets the text grow with the settings of the user
- Yes, it must be exactly 16 pixels
- Yes, rem is only for pictures
! At the normal setting, both are equally large.
? How do you export a photo for a sharp screen?
+ At two times the size at which it is shown
- As SVG
- At half the size
! SVG is for drawings such as icons.
? When do you talk to a developer for the first time?
+ In the first week, with a sketch
- After the last screen is finished
- Only when something is broken
! Early changes are cheap.
```
