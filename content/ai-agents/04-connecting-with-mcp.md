# Connecting with MCP
% MCP explained: one plug between AI agents and your apps
> Every app its own connection to every AI program: that never ends. The Model Context Protocol is the one plug that fits both.

## The problem of the plugs
Say there are ten AI programs and a hundred apps. Without an agreement you need a thousand connections, and every one breaks at another moment. With one agreement, every program and every app makes it once. That is a hundred and ten.

That agreement is called MCP, the Model Context Protocol. It was published at the end of 2024 as an open standard, and many AI programs understand it.

## Who is who
The server offers something: your calendar, a database, a drawing program. The client lives in the AI program and talks to servers. Note the word server: it does not have to be a big machine far away. It is often a small program on your own computer.

A server can offer three things. Tools are actions, chosen by the model. Resources are things to read, such as a file. Prompts are ready-made questions that you choose yourself, from a menu.

## A server in ten lines

```python
from mcp.server import MCPServer

mcp = MCPServer("library")

@mcp.tool()
def find_book(title: str) -> str:
    """Find a book by a part of its title. Returns shelf and status."""
    book = catalogue.search(title)
    return f"Shelf {book.shelf}, {book.status}" if book else "No such book."

mcp.run()
```

We give the server a name. Then follows an ordinary function that looks for a book. The line above it says: this is a tool. The library makes the description out of the name, the types and the text between the quotes. So that text matters again.

Versions change, so look up the current form in the official documentation before you build one.

## Careful what you plug in
A server that you install runs with your rights. And what a tool sends back is read by your agent, also if somebody has hidden instructions in it. So only connect servers that you trust, and give them no more rights than they need. The next lesson is about that.

## Is this true?
**Q.** MCP is a language model. True?

No. It is an agreement about how a program and an app talk with each other.

**Q.** An MCP server always runs on the internet. True?

No. Many run on your own computer.

```quiz
? What does MCP solve?
+ Not every pair needs a connection of its own
- Models become smarter
- Computers use less power
! One plug, many devices.
? Who chooses a tool, and who chooses a prompt?
+ The model chooses the tool, you choose the prompt
- You choose both
- The server chooses both
! And the program decides whether a tool may really run.
? What do you check before you add somebody else's server?
+ Who made it and what it is allowed to do
- Whether the logo is nice
- How long the name is
! It runs with your rights.
```
