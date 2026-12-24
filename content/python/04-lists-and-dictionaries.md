# Lists and dictionaries
% Python lists and dictionaries for beginners
> A list is a row, a dictionary is a set of labelled drawers. Nearly every program you will ever write is built with those two.

## A row

```python
queue = ["Amir", "Bo", "Cleo"]
queue.append("Dina")
print(queue[0])
print(queue[-1])
print(len(queue))
```

We make a queue with three people, and Dina joins at the end. Number zero is the first: Amir. Minus one is the last: Dina. And the length is four.

Take a slice with a colon. From one to three gives you Bo and Cleo: the start takes part, the end does not. Just like range.

## Drawers with labels

```python
phone = {"Amir": "0470 11", "Bo": "0471 22"}
phone["Cleo"] = "0472 33"
print(phone["Bo"])
print(phone.get("Dina", "unknown"))
```

In a dictionary you do not search by place, but by name. Behind each key there is a value. If you ask for a name that does not exist, you get an error. With get you can say what you want instead.

Finding something is also very fast. In a list of a million names you have to walk along the row. In a dictionary you go straight to the drawer.

## Counting things

```python
votes = ["pizza", "soup", "pizza"]
count = {}
for vote in votes:
    count[vote] = count.get(vote, 0) + 1
```

Here everything comes together. For every vote we open its drawer. Is there none yet, then we start at zero. Then one is added. At the end pizza has two, and soup has one.

## Two names, one list

```python
a = [1, 2]
b = a
b.append(3)
print(a)
```

You see one, two, three. Not only b has changed, but a as well, because both labels are on the same list. If you want a copy, ask for it: a dot copy.

## Which one do you take
**Q.** The steps of a recipe.

A list. The order matters.

**Q.** The price of every product in a shop.

A dictionary. You look for a product by its name.

```quiz
? What is at place 1 of a list?
+ The second item
- The first item
- The last item
! Counting starts at zero.
? What does `get` do when the key is missing?
+ It gives back what you chose for that
- It stops the program
- It deletes the dictionary
! Without a choice you get None, that is nothing.
? You write b = a, and change b. What happens with the list a?
+ It changes too
- Nothing
- It becomes empty
! Two labels on one list.
```
