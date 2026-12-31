# Commands, scripts and AI agents
% Design with AI agents: the CLI and MCP server of the Craft apps
> In the Craft apps, every button is also a command. So a script can make a hundred pictures, and an AI agent can work in the same file as you. How does that work, and how do you keep it safe?

## One engine, several doors
Most programs are made for a hand with a mouse. If there is a door for scripts, it opens only half of the house. The Craft apps begin at the other side. There is a list of commands, such as make a frame, add a gap, or export this. The button on the screen calls such a command. A script calls exactly the same one.

There are four doors to the engine:

- **The screen**, for you.
- **The command line**, or CLI, for scripts without a window.
- **A control channel** that speaks JSON, for programs that keep talking with it.
- **An MCP server**, for AI agents.

## From the terminal
```sh
figcraft-cli render landing.figcraft -o landing.png --scale 2
```

This opens a design, draws it, and saves it as a picture at double size, without a window. Do you want to know which commands exist? Ask the program itself.

```sh
figcraft-cli commands
```

What is this good for? Think of a team that puts its designs in Git. With every change, a server makes fresh pictures for the documentation. Or think of a shop with two hundred products that all need a banner with another name and price.

## An agent in your file
**MCP** stands for Model Context Protocol. It is an agreement about how an AI program finds and uses tools. The course Building AI Agents explains it completely. Here you only need this: the design program says which tools it has, and the agent chooses.

You then say: make a settings page in the style of the home page. The agent looks at the file, makes frames, uses your variables and shows you the result. In the window you see it happen, and you can undo it.

## Compared with an agent that clicks
Some agents work with screenshots: look, move the mouse, look again. That works with every program, but it is slow and it misses the button now and then. A command is exact. Set the gap to 16 means 16, and not about 16.

Figma has an MCP server as well. The difference is where it all happens. With Figma, it goes through their servers, with the rights of your seat. With a Craft app, the program runs on your own computer. But the agent itself often runs on a model in the cloud. So what the agent reads does leave your computer. A program that works offline does not make the agent offline.

## Limits that you set yourself
An agent makes mistakes, and it can be misled by a text in a file. So give it little room.

- FigCraft asks you to name the folders in which an agent may read and write. Make one folder for it, with copies.
- Agents are off until you switch them on. Leave it so when you do not use them.
- Work in Git, or save a copy first. Then every step can go back.
- Read what it did. A design that looks fine can have loose colours, although your variables were right there.

## A good order
Be concrete. Not: make it nicer. But: make a card of 320 wide with auto layout, use the variables of the collection Theme, and make a variant for a card without a photo. Say what it may not touch. And let it show a picture after each step, before it goes on.

You see that this is the same knowledge as in the course on Figma. Whoever knows the words can give better orders.

## Say it out loud
**Q.** What does it mean that every button is a command?

The screen, a script and an agent all use the same list of actions. So anything you can click, a script or an agent can do too, with the same result.

**Q.** What do you use the command line of a design program for?

For work that repeats, such as exporting a hundred pictures, or making new ones with every change in Git. No window has to open for it.

**Q.** What is the advantage of commands over an agent that clicks on a screen?

Commands are exact and fast. An agent that looks at screenshots has to find the button each time, and it can miss.

**Q.** The program runs on your own computer. Does your design then stay there if an agent helps?

Not necessarily. The agent often uses a model in the cloud, and what it reads goes there. Check that before you let it work on something secret.

**Q.** How do you keep an agent from breaking your files?

Give it one folder with copies, keep versions, say what it may not touch, and look at the result after each step.

```quiz
? What does CLI mean here?
+ Working with typed commands, without a window
- A kind of file for pictures
- A lesson on the internet
! CLI stands for command line interface.
? Who uses the MCP server?
+ AI agents
- Only printers
- People without a keyboard
! It tells the agent which tools there are.
? Which folder do you give to an agent?
+ A separate one with copies
- Your whole disk
- The only folder with the originals
! Then a mistake costs nothing.
? Which order gives the best result?
+ A card of 320 wide, with auto layout and the variables of Theme
- Make it nicer
- Do something with cards
! Concrete words leave less to guess.
```
