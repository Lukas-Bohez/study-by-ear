# Slices and maps
% Go slices and maps: append, range and shared memory
> A list and a dictionary. You use them all day long. A slice has one secret, and once you know it, a whole class of strange bugs is gone.

## Lists that grow
```go
prices := []float64{799, 35, 60}
prices = append(prices, 1299)

for i, price := range prices {
	fmt.Println(i, price)
}
```

Such a list is called a slice. With append you add something. Notice that you store the result again. That is not decoration. Append may hand you a new list, and if you ignore it, your addition is gone.

Range gives you the position and the value. If you do not need the position, write an underscore. That is how Go says: I know, and I do not want it.

## The secret of a slice
A slice is not the list itself. It is a window on a list. It knows where it starts, how long it is, and how much room there is behind it.

```go
week := []int{10, 20, 30, 40, 50}
start := week[:2]          // 10 20, a window on the same list
start[0] = 99
fmt.Println(week[0])       // 99
```

Two windows, one list. Change something through one window, and you see it through the other. That is fast, because nothing is copied. And it is surprising if you did not expect it.

Do you want your own copy? Say so.

```go
mine := slices.Clone(week[:2])
```

And append? If there is room, it writes in the same list. If there is none, it takes a new and larger one. So after append you never know for certain whether two slices still share. Behave as if they do, or make a copy.

## Maps
```go
stock := map[string]int{"helmet": 12, "lock": 0}
stock["bell"] = 40

n, found := stock["lamp"]
if !found {
	fmt.Println("we never sold a lamp")
}
fmt.Println(n)   // 0
```

Ask a map for something it does not know, and you get the zero value. Here zero. But zero can also mean: sold out. So there is a second answer, that says whether it was found at all. You will see this shape everywhere in Go: a value, and a word about that value.

If you walk through a map, the order is different each time. That is on purpose, so that nobody relies on it. Do you need an order? Take the names, sort them, and walk through those.

## What comes out?
**Q.** You ask how many locks there are, and get zero. Were there ever any locks?

You cannot tell from that number. Zero may be sold out, or never heard of. Ask for the second answer.

**Q.** You call append and do not store what comes back. What happens?

It is not even built. Go says that the result is not used. That saves you an evening of searching.

```quiz
? What is a slice?
+ A window on a list
- A copy of a list
- A list with a fixed length
! Two windows can look at the same list.
? How do you know whether a map has a certain name?
+ Ask for the second value
- Check whether the value is zero
- Walk through the whole map
! Zero can also be a real value.
? In which order do you walk through a map?
+ In no fixed order
- In the order of adding
- In alphabetical order
! Sort the names yourself if you need an order.
```
