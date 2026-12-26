# Structs and methods
% Go structs, methods and zero values explained
> Go has no classes. It has a bundle of fields, and functions that belong to it. That turns out to be enough.

## A bundle of fields
```go
type Bike struct {
	Name  string
	Price float64
	Sold  bool
}

city := Bike{Name: "City", Price: 799}
fmt.Println(city.Name, city.Sold)   // City false
```

We never filled in Sold, and still it has a value. In Go, everything starts at its zero value. A number is zero, a text is empty, a yes or no is no. There is no undefined. So a good design makes the zero value useful: call the field Sold, and a new bike is not sold. Exactly right.

## A function that belongs to it
```go
func (b Bike) Label() string {
	return fmt.Sprintf("%s for %.2f euro", b.Name, b.Price)
}

func (b *Bike) Discount(percent float64) {
	b.Price -= b.Price * percent / 100
}
```

The part in front of the name is the receiver: the thing that the function belongs to. You call it with a dot, as in most languages. City dot Label.

But look at the star in the second one. That small sign is the heart of this lesson.

## A copy or the thing itself
When you pass a value to a function in Go, the function gets a copy. Label receives a copy of the bike. It only reads, so that is fine.

Discount wants to change the price. If it got a copy, it would lower the price of the copy, and the copy is thrown away. Nothing would happen, and nobody would complain. So it asks for a pointer: the address of the bike, not the bike. With that address, it changes the real one.

A pointer is nothing mysterious. It is the difference between a photo of your house and the address of your house. On the photo you can draw a red door, but the real door stays green.

A rule that works: if one method needs a pointer, give them all a pointer. Then you do not have to think about it.

## Building with blocks
Go has no inheritance. A cargo bike is not a special sort of bike. It contains one.

```go
type Cargo struct {
	Bike
	MaxKilos int
}

c := Cargo{Bike: Bike{Name: "Hauler", Price: 2499}, MaxKilos: 180}
fmt.Println(c.Label())   // Hauler for 2499.00 euro
```

If you write only the type and no field name, its fields and methods can be used directly. This is called embedding. It looks like inheritance, but it is just a box in a box.

## What comes out?
**Q.** A method without a star changes the price. What does the bike cost afterwards?

The same as before. The method changed a copy. This is the most common beginner's mistake in Go.

**Q.** You make a bike without a price. What is the price?

Zero. Not undefined and not empty. If zero must mean unknown, you have to say that in another way.

```quiz
? What is the zero value of a text?
+ An empty text
- Undefined
- The word zero
! Everything has a starting value.
? Why does Discount use a pointer?
+ It has to change the real bike
- It is faster to type
- A copy is not allowed
! Without it, only a copy would change.
? How does Go reuse the fields of another struct?
+ By putting that struct inside
- By inheriting from it
- By copying the file
! That is called embedding.
```
