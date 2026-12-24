# Files and mistakes
% Python files, CSV and exceptions explained
> A program that forgets everything when it stops is a toy. Save something in a file, and be ready for the day that the file is missing.

## Reading and writing

```python
from pathlib import Path

Path("notes.txt").write_text("Buy bread\nCall Bo\n", encoding="utf-8")

for line in Path("notes.txt").read_text(encoding="utf-8").splitlines():
    print("-", line)
```

We take a path, and write two lines of text to it. Then we read it back, line by line. Always say which encoding you use. Otherwise the letter é looks fine on your computer, and turns into nonsense on somebody else's.

Be careful: writing replaces the whole file. What was in it is gone, without a question.

## A table

```python
import csv

with open("sales.csv", newline="", encoding="utf-8") as file:
    for row in csv.DictReader(file):
        print(row["product"], float(row["price"]))
```

Every spreadsheet can save as CSV: a line per row, with a comma in between. Do not cut the lines yourself, because one day there is a comma inside a name. This tool from Python knows that. The word with closes the file neatly, also when something goes wrong.

## When it goes wrong

```python
try:
    text = Path("settings.json").read_text(encoding="utf-8")
except FileNotFoundError:
    text = "{}"
```

Try this. And if the file is not there, use an empty set of settings. Note that we name one kind of error. If you catch everything, you also hide your own typing mistakes, and then you search for hours.

Ask yourself with every error: do I know what to do now? If so, catch it. If not, let it come. An honest crash is better than a wrong result.

## What do you do
**Q.** You want to add a line to a file, and keep the rest.

Open it with the letter a, for append. With the letter w you start with an empty file.

**Q.** In the column price it says: free. What happens with float?

A ValueError. Here you do know what to do: count it as zero, or skip the row and report it.

```quiz
? What does `write_text` do with an existing file?
+ It replaces everything
- It adds text at the end
- It asks first
! So look twice at the name of the file.
? Why name the kind of error after except?
+ So that you do not hide other mistakes
- Because it is faster
- Python cannot do it otherwise
! Catch only what you can solve.
? Why use the csv module and not cut at the commas?
+ There can be a comma inside a value
- It looks better
- Commas are forbidden
! Such as in the name of a company.
```
