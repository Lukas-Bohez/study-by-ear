# From a problem to an interface
% From user problem to prototype: how to design an interface
> A good interface starts with a person who wants to get something done. In this lesson you follow the steps from that person to a design that a developer can build.

## Start with the person
A designer does not begin with colours or components. You begin with three questions. Who uses this? What are they trying to do? What is in their way today?

Take a student who follows courses from two different years. Their timetable is a puzzle, and deadlines hide in four different places. Their problem is not that they lack a calendar. Their problem is that they cannot see what needs attention first. That sentence already tells you what belongs at the top of the screen.

Write the answer down as a user story. As a student with a split timetable, I want to see today's classes and the nearest deadlines together, so that I know what to do first. The last part matters most. It holds the reason, and the reason lets you judge every later choice.

## From sketch to prototype
Work from rough to precise. Each step answers a different question, and each step is cheaper to change than the next one.

- A user flow shows the order of steps. It answers: can someone get from the start to the goal?
- A wireframe shows what is on each screen and what comes first. It uses boxes and real words, without colour.
- A visual design adds type, colour, spacing and states. It answers: is it clear, and does it feel right?
- A prototype links the screens, so that someone can try them. It answers: does it work for a person who did not design it?

People comment on what they see. Show a polished screen, and they talk about the colour. Show a wireframe, and they talk about what is missing. So choose the level of detail that invites the feedback you need.

## If you see this, it is
**A frame with every state of one button?** That is a component with variants. Default, hover, focus, pressed, disabled and loading are all part of the design. If only the default state exists, a developer has to invent the rest.

**A list with names such as "surface", "text muted" and "accent"?** Those are design tokens. A token gives a value a meaning. The design and the code use the same names, so one change reaches every screen.

**Three screens for one list: full, empty and failed?** That is state design. Real data can be missing, slow or wrong. An empty list should explain what belongs there and offer the first step.

**A person thinking aloud while someone takes notes?** That is a usability test. The observer gives a task, not instructions. "Find out when your next exam is" is a task. "Click on Exams" gives the answer away.

## Ten rules of thumb
Jakob Nielsen's usability heuristics are a checklist you can use without any users in the room. Four of them catch most problems.

Show the status of the system. When someone saves, they should see that it is saving, and then that it worked. Match the real world. Use the words your users use, not the names of your database tables. Give people control. Offer undo and a clear way back. Prevent errors. A date picker that blocks impossible dates is better than a red message afterwards.

## Is this true?
**Q.** A designer says: users want a dashboard, because three of them asked for a dashboard. Is that a good reason to build one?

Not yet. People describe solutions, while you need the problem behind them. Ask what they would look for on that dashboard, and when. Perhaps a single message on Monday morning solves it better than twelve charts.

**Q.** We tested with five people, and all five got stuck on the same button. The team says five people is too few to conclude anything. Are they right?

No. A small test finds problems, it does not measure percentages. If five out of five people get stuck in the same place, fix that place and test again. You need larger numbers when you want to claim that version A performs better than version B.

**Q.** The prototype works perfectly, so the design is finished. True?

No. A prototype usually follows one happy path with ideal data. Check what happens with a very long name, with no results, with a slow connection and on a narrow phone. Those cases decide whether the real product holds up.

## Where does the change go?
**Q.** The client asks you to put a new "export" button on every screen. What do you do first?

Ask who exports what, and why. You may learn that only the results page needs it. Then place the button near the thing it exports, give it a clear label, and design what happens after the click: progress, success and failure. One well placed button beats eight that nobody uses.

**Q.** Users overlook the most important deadline. Do you make it bigger, redder, or both?

First look at what competes with it. If everything on the screen is loud, removing emphasis elsewhere works better than adding more. Move the deadline to the top, give it space, and use size or weight to rank it. Use colour as support, never as the only signal.

**Q.** A developer says a design cannot be built in time. How do you respond as a designer?

Go back to the user story. Keep the part that solves the problem, and drop what only decorates it. If the story is "know what to do first", the sorted list is essential and the animated ring around it can wait. That is why the reason in the story is so useful.

```quiz
? What does the last part of a user story, "so that…", give you?
+ The reason, which you use to judge design choices
- The technical requirements for the developer
- The name of the screen
! The reason behind a request tells you what is essential and what can be dropped.
? Why show a wireframe instead of a finished design in an early review?
+ People comment on structure and content instead of colour
- A wireframe shows every state of a component
- A wireframe replaces the usability test
! The level of detail steers the feedback. Rough work invites comments on what is there and in which order.
? Which instruction fits a usability test?
+ Find out when your next exam is
- Click on Exams in the menu
- Tell me whether you like the menu
! A task leaves the route open, so you can see where the person gets lost.
? What is a design token?
+ A named value, such as "surface" or "accent", shared by design and code
- A licence for a Figma file
- A screenshot of a component
! The name carries the meaning. Change the value once and every place that uses the name follows.
```
