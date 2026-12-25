# The difference between two things
% UX and UI questions: 16 differences explained
> Designers use many words that look alike. Here are sixteen pairs, each with one clear difference and an example. After this you can defend your choices.

## How to answer
A teacher does not want a definition from a book. Say what the two have in common, name the one difference, and point at a place in your own design. Try it out loud before you listen on.

## People first
**Q.** What is the difference between user experience and user interface?

The interface is what you see and touch: the buttons, the text and the colours. The experience is everything around it: was it quick, did it work, would you come back? A beautiful form with twenty needless questions has a good interface and a bad experience.

**Q.** What is the difference between a wireframe and a prototype?

Both show a design before it is built. A wireframe is a simple drawing of what goes where. A prototype reacts when you click, so somebody can carry out a task with it. You discuss a wireframe, and you test a prototype.

**Q.** What is the difference between an interview and a usability test?

In an interview you listen to what people say about their work and their problems. In a usability test you watch what they do with your design. You need both, because people often do something else than they say.

## What you see
**Q.** What is the difference between padding and margin?

Both are empty space around something. Padding is inside the border, and has the background colour of the element. Margin is outside it, and keeps the neighbours at a distance. Padding is the lining of your coat, and margin is the space to the next person.

**Q.** What is the difference between a size in pixels and a size in rem?

A size in pixels stays the same when somebody chooses larger text in the browser. A size in rem grows along, because it is counted from that basic text size. So use rem for text.

**Q.** What is the difference between a bar chart and a line chart?

Bars compare separate things, such as the scores of five subjects. A line shows how one thing develops over time. The line between two points suggests that something lies in between, so do not use it for separate subjects.

## For everybody
**Q.** What is the difference between a button and a link?

A link takes you somewhere, and a button does something. That is why you can open a link in a new tab. Saving is a button, and going to your profile is a link, whatever they look like.

**Q.** What is the difference between a label and a placeholder?

Both say something about a field. A label stays visible, and it is connected to the field, so a screen reader reads it. A placeholder disappears as soon as you type. Use it at most for an example, and never instead of the label.

**Q.** What is the difference between an empty alternative text and no alternative text?

An empty text says: this picture is decoration, skip it. If the text is missing altogether, a screen reader does not know that, and it may read out the file name. So leaving it empty is a choice, and forgetting it is a mistake.

## In CSS
**Q.** What is the difference between flexbox and grid?

Both divide space. Flexbox works in one direction, a row or a column, and the content decides. Grid works in rows and columns at the same time, and you decide on the plan beforehand. A menu is flexbox, and a whole page is grid.

**Q.** What is the difference between a media query and a container query?

A media query looks at the window. A container query looks at the box in which the component stands. The same card can be narrow in a sidebar on a wide screen. Only a container query notices that.

**Q.** What is the difference between a transition and an animation?

Both change something gradually. A transition goes from one state to another, and needs a reason, such as pointing at a button. An animation has steps of its own, and it can start by itself and repeat.

**Q.** What is the difference between ease in and ease out?

Ease in starts slowly and ends fast. Ease out starts fast and ends slowly. Something that appears usually gets ease out, because it reacts at once and then comes to rest. Something that leaves for good may get ease in.

## In React
**Q.** What is the difference between props and state?

Both decide what a component shows. Props come from the parent, and the component may only read them. State belongs to the component itself, and it changes it with a setter. My name is a prop, and whether my menu is open is state.

**Q.** What is the difference between a controlled and an uncontrolled field?

With a controlled field, React holds the text, and every key goes through the state. With an uncontrolled field, the browser holds it, and you read it when the form is sent. Controlled is useful if you want to react while somebody is typing.

**Q.** What is the difference between calculating a value and using an effect?

What you can work out from props and state, you calculate while drawing. An effect is for contact with the world outside React, such as a timer or a connection. An effect that only sets another state is almost always one too many.

```quiz
? The same card is wide on the page, but cramped in a sidebar. What do you use?
+ A container query
- A media query
- A second card
! The window is the same, only the box differs.
? Which text must stay visible while somebody types?
+ The label
- The placeholder
- Neither of them
! Without a label you forget halfway what the field was for.
? You click on "Save changes". Which element is that?
+ A button
- A link
- A heading
! It does something, and it does not take you anywhere.
```
