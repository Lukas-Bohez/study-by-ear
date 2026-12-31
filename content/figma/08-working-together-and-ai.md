# Working together, plug-ins and AI
% Figma libraries, branching, plugins, and the Figma MCP server
> One file with ten people, a library for the whole company, plug-ins that do the boring work, and an agent that reads your design. What can you leave to others?

## Together in one file
Everybody sees the same file at the same time. Click on the picture of a colleague, and you follow their screen. That is handy when somebody explains something.

Comments stick to a place. Reply in the thread, and close it when it is solved. A comment that nobody closes is a task that nobody does.

Figma keeps older versions by itself, and on a free plan it goes back less far. Before a big change, save a version with a name, such as before the new menu. Then you can always go back.

## A library
A **library** is a file with components, styles and variables that you publish. Other files use it. If you change something in the library and publish it, the other files get a message. They choose when they accept the update, and can look at it first.

This is a promise to colleagues. If you rename a variant, you may break forty files. So change carefully, and say in the message what is different.

Large teams use **branches**. You make a copy of the file, try your change there, somebody reviews it, and then you merge it back. Developers do exactly this with Git. In Figma it is only part of the larger paid plans.

## Plug-ins and widgets
A **plug-in** is a small program that does something in your file: fill a list with names, check the contrast, rename a hundred layers. You start it, it does its work, and it is gone. A **widget** stays on the canvas, and everyone can use it, such as a vote.

A plug-in can read your file. For a secret design, look at who made it. Some teams allow only a fixed list.

You can also write one yourself. It is TypeScript with a few extra words, and a small web page for the buttons. A good first project: a plug-in that finds texts smaller than 12 pixels.

## AI in Figma, and next to it
There are three different things, and people often mix them up.

**Help inside the file.** Remove a background, give layers a name, rewrite a text, or make a first version of a screen from a description.

**Figma Make.** You describe an app, and it builds a working prototype in code. Good for trying out an idea. It is not automatically the start of your real product.

**An agent outside Figma.** A program that writes code, such as Claude Code or Cursor, can connect with Figma through the Model Context Protocol, or MCP. Figma has a server for that. The agent then does not look at a screenshot. It reads the real structure: the components, the variables, the auto layout. With the right plan and rights, it can also write something on the canvas.

## Why a tidy file helps the machine
An agent that finds product card, with a gap of `space-200` and the colour `text-quiet`, writes code that fits your project. An agent that finds frame 427 with 13 pixels has to guess. Everything that makes your file clear for a colleague makes it clear for a machine too.

And check the result. Does it use your own components? Can you reach everything with the keyboard? Does it hold with a long name? Give an agent only the access that it needs, and be careful with text in a file from a stranger. A hidden sentence can be an order that the agent follows. The course Building AI Agents explains that danger.

## What stays yours
A machine makes ten versions of a screen in a minute. It does not know that your users are nurses with gloves on, or that the last redesign failed because of the search field. Choosing, asking and leaving out: that is the work.

## Say it out loud
**Q.** What is a library in Figma?

A file whose components, styles and variables are published for other files. A change is made once, and the other files can accept it.

**Q.** What is the difference between a plug-in and a widget?

A plug-in does its work for the person who starts it, and then closes. A widget stays on the canvas, and everybody in the file can use it.

**Q.** What does the MCP server of Figma do?

It lets an AI agent read the structure of a design, such as components, variables and layout. With the right plan and rights, the agent can also change things on the canvas.

**Q.** What is the difference between a screenshot and MCP for an agent?

From a screenshot it has to guess colours and distances. Through MCP it gets the real names and values, so the code fits the project better.

**Q.** An agent built your screen in five minutes. What do you check?

Whether it uses your own components and variables, works with a keyboard, holds with long texts and small screens, and has the empty and error states.

```quiz
? You publish a change in a library. What happens in the other files?
+ They get a message and can accept the update
- They change at once, without asking
- They are locked
! So a team can look first.
? What does branching in Figma look like?
+ A branch in Git: try, review, merge
- A folder with old files
- A second account
! The original stays safe until the change is approved.
? Which file gives an agent the best result?
+ One with clear names, variables and auto layout
- One with many loose rectangles
- One screenshot of the whole page
! What helps a colleague helps the machine.
? Why be careful with a plug-in in a secret design?
+ It can read your file
- It makes the file larger
- It changes your password
! Look at who made it, and what it asks for.
```
