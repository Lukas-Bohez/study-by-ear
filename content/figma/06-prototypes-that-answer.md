# Prototypes that answer a question
% Figma prototyping: connections, triggers and Smart Animate
> A prototype is a question that you can click on. How do you link screens, when does Smart Animate help, and how do you test with five people?

## What do you want to know?
A prototype costs time, so begin with the question. Do people find the button for sending something back? Do they understand the price? You then need only the screens that belong to that question. You do not need a clickable version of everything.

## A connection
Switch to the Prototype tab. Drag the round handle of a button to another screen. That is a connection, and it has three parts.

- **Trigger**: what does somebody do? A click, moving the mouse over it, a key, or nothing at all: after a delay.
- **Action**: what happens? Go to a screen, open an overlay, go back, scroll to a place.
- **Animation**: how does it look? At once, a dissolve, or a slide.

Choose a first screen, and press the play button. Then share the link. The other person does not need a design seat to click through it.

An **overlay** lies on top of the screen, such as a menu or a dialog. The screen below stays. Use it, and you do not have to draw every screen a second time with an open menu.

## Smart Animate
With Smart Animate, Figma compares two screens. Does it find a layer with the same name in the same place in the list? Then it moves that layer from the old position to the new one. A small card grows into a full page, and a switch slides from left to right.

Names matter here. Is the layer called photo on one screen and image on the other? Then Figma sees two different things. One disappears and the other appears.

It is meant for simple transitions. For a real animation with a timeline, a program such as After Effects gives you more control. The course Motion Design shows how.

## Smaller with variables
In the past, a counter with a plus and a minus needed a screen for every number. Now a click can change a variable, and a condition can decide what happens: is the basket empty, then show the empty screen. So one screen can do what used to take twenty.

Do not go too far. If your prototype gets formulas that nobody else understands, it is time to build a small piece in code.

## Rough or precise?
A rough prototype looks like a sketch. People then talk about the idea. A precise one looks finished. People then talk about colours and words. Both are useful, at different moments. If you want to know whether the idea is right, do not show something beautiful, because people do not dare to criticise it.

## Testing with people
Five people show most of the big problems. Give them a task and not an instruction. So not: click on return. But: the shoes are too small, what do you do?

Then the hardest part. Stay silent. Do not help, do not explain. Ask people to think aloud, and write down where they stop. If three out of five get stuck in the same place, it is the design, and not the people.

## What it cannot tell you
A prototype has made-up names of the perfect length. It never has an error, an empty list or a slow connection. So draw those too: empty, loading, error, and far too much. These four states are missing in almost every first design.

## Say it out loud
**Q.** What are the three parts of a connection?

The trigger is what somebody does, the action is what happens, and the animation is how it looks. For example: a click, go to the basket, slide from the right.

**Q.** How does Smart Animate know what to move?

It looks for layers with the same name and the same place in the structure on both screens. What it recognises, it moves. The rest fades.

**Q.** What is an overlay for?

For something that lies on top of the current screen, such as a menu or a dialog. You draw it once and can open it from several screens.

**Q.** Why would you test with a rough prototype?

People give honest comments on the idea, because it is clearly not finished. With something polished, they talk about details or keep quiet.

**Q.** Which screens do designers often forget?

The ones where something is different: empty, loading, an error, and a text or list that is much too long.

```quiz
? What is a good task in a test?
+ The shoes are too small. What do you do?
- Click on the button at the top right
- Do you like this page?
! A task gives a goal and does not betray the route.
? Smart Animate shows a fade and not a movement. What is the likely cause?
+ The layers have different names
- The screens are too small
- There are too few colours
! Figma matches layers by name and structure.
? Which one is a trigger?
+ A click
- A dissolve
- Open an overlay
! The dissolve is the animation, and opening an overlay is the action.
? A tester gets stuck. What do you do?
+ Stay silent and write down where it happened
- Point at the button
- Explain how you meant it
! In real life you are not there to help either.
```
