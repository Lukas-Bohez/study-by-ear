# Using other people's work
% Python packages, pip and virtual environments
> Python has more than half a million packages that somebody else has already made. Here is how to use them without ruining your computer.

## What is already there

```python
import random
from datetime import date

print(random.choice(["tea", "coffee"]))
print((date(2027, 1, 1) - date.today()).days)
```

A lot comes along with Python. The word import takes it out of the cupboard. Here we let chance choose a drink, and we count the days until a date. You take two dates, subtract them, and ask for the days.

## A room for every project
One project needs an old version of a package, another a new one. If you put everything in one place, one of the two breaks. So each project gets its own room: a virtual environment.

```bash
python -m venv .venv
source .venv/bin/activate
pip install requests
pip freeze > requirements.txt
```

The first line builds the room. The second one goes in. On Windows that line looks a little different. Then pip brings a package inside. The last line writes down what is in the room, so that somebody else can build the same one.

## Asking the internet

```python
import requests

answer = requests.get("https://api.example.com/weather", params={"city": "Ghent"}, timeout=10)
answer.raise_for_status()
print(answer.json()["degrees"])
```

We ask an address for the weather in a city. We wait ten seconds at most, because without that limit a program can hang for ever. The next line gives an error if the server says that something is wrong. And then we get a dictionary, just like in lesson four.

## Choosing well
Anybody may publish a package, also somebody with bad plans. Look at the spelling of the name, because there are imitations with one other letter. Look when it was last changed, and how many people use it. And ask yourself whether you need it, or whether ten lines of your own will do.

## What do you do
**Q.** You get the error: no module named requests. What is probably wrong?

You are not in the room, or the package was installed in another one.

**Q.** Do you put the folder of the environment in Git?

No. You put the list in it. The room can always be built again.

```quiz
? Why does each project get a virtual environment?
+ So that versions do not get in each other's way
- To make Python faster
- Because it is required by law
! Every project has its own room.
? What is `timeout` for?
+ So that the program does not wait for ever
- To turn the computer off
- To make the answer shorter
! Servers sometimes simply do not answer.
? What do you check before you install a package?
+ The exact name, and whether it is still maintained
- Only the logo
- The length of the name
! One wrong letter can be somebody else's trap.
```
