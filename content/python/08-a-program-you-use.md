# A program you use
% Build a useful Python script: sort your downloads
> Everything from this course in thirty lines: a program that tidies your downloads folder, and first shows what it is going to do.

## First in words
Do not start with code. Say what must happen. Look at every file in the folder. Choose a drawer by the last part of its name. Show the plan. And only move something when I ask for it.

Four sentences, and nearly four functions. That is programming: making the question so small that every piece is easy.

## The choice

```python
import sys
from pathlib import Path

DRAWERS = {
    "Pictures": {".jpg", ".png", ".webp"},
    "Documents": {".pdf", ".docx", ".txt"},
    "Music": {".mp3", ".flac"},
}

def drawer_for(file):
    for name, endings in DRAWERS.items():
        if file.suffix.lower() in endings:
            return name
    return "Other"
```

At the top is a dictionary: the name of a drawer, and the endings that belong in it. The function goes along the drawers. If the ending of the file is in it, it gives back the name. Did nothing fit, then it becomes: other. We make the ending small first, because some cameras write it in capitals.

## The work

```python
def tidy(folder, really=False):
    for file in sorted(folder.iterdir()):
        if not file.is_file() or file.name.startswith("."):
            continue
        target = folder / drawer_for(file) / file.name
        if target.exists():
            print("skip, already there:", file.name)
            continue
        print(file.name, "->", target.parent.name)
        if really:
            target.parent.mkdir(exist_ok=True)
            file.rename(target)

tidy(Path(sys.argv[1]), really="--go" in sys.argv)
```

For every file: is it a folder, or hidden? Then go on to the next. We work out where it should go. Is there already a file with that name? Then we leave it alone, because we never overwrite anything. We show the plan. And only if you said go, we make the drawer and move the file.

## Look before you leap
Without that one word, the program only tells what it would do. That is called a dry run, and it is the difference between a tool that you trust and one that you fear. Try it on a copy of a folder first.

## And now
Change something. Add a drawer for videos. Put pictures in a folder per year. You learn to program by breaking something that works, and repairing it. After that, choose a small job that annoys you every week. That is the best next project.

## Explain it
**Q.** Why does the program skip a file that already exists in the drawer?

Because two different files can have the same name. Overwriting would lose one of them.

**Q.** Why is the list of drawers at the top, and not in the function?

That is the part you want to change. So you keep it apart from how it works.

```quiz
? What is a dry run?
+ Showing what would happen, without doing it
- Running a program without electricity
- Deleting everything and starting over
! Build it into everything that moves or deletes.
? What does `continue` do in a loop?
+ It goes on to the next round
- It stops the program
- It starts at the beginning again
! Stopping the loop altogether is called break.
? What is the best start of a new program?
+ Saying in ordinary words what must happen
- Choosing the colours
- Installing ten packages
! After that, the functions are nearly there.
```
