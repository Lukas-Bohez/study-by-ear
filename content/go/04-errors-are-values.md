# Errors are values
% Error handling in Go: if err != nil, wrapping and panic
> In Go, a mistake does not fly through the air until somebody catches it. It is handed to you, together with the answer, and you decide.

## Two things come back
```go
data, err := os.ReadFile("settings.json")
if err != nil {
	return fmt.Errorf("read settings: %w", err)
}
fmt.Println(len(data))
```

Reading a file can fail, so the function gives back two things. The data, and an error. If the error is nil, there is none, and you may use the data. Otherwise you deal with it, right here.

You will write this a hundred times. People complain about it, and they have a point. But read such a function from top to bottom, and you see each place where something can go wrong. In a language with exceptions, every line may be such a place, and none of them shows it.

## Pass it on, with a story
Mostly you cannot repair it at that spot. So you pass it on. Do not pass on the bare error. Say what you were doing.

```text
bad:   permission denied
good:  start shop: read settings: open settings.json: permission denied
```

The second one is a path. You read it from left to right, and you are at the problem. Each layer added a few words. The sign with the letter W puts the original inside the new one, so that it is not lost.

## Looking inside
Because the original is still there, you can ask for it.

```go
var ErrSoldOut = errors.New("sold out")

func buy(n int) error {
	if n == 0 {
		return fmt.Errorf("buy helmet: %w", ErrSoldOut)
	}
	return nil
}

if err := buy(0); errors.Is(err, ErrSoldOut) {
	fmt.Println("Sorry, back next week")
}
```

Never compare the text of an error. Somebody will improve that text, and your check stops working. Compare with the error itself. The function Is looks through all the layers.

## And panic?
There is also something that does stop everything: panic. It is meant for what cannot happen. A list that you ask for item ten, while it has three. A program that cannot start without its settings.

A customer who fills in a wrong date is no reason for panic. That is an ordinary day.

## Clean up, whatever happens
```go
file, err := os.Open("orders.csv")
if err != nil {
	return err
}
defer file.Close()
```

Defer means: do this when the function ends, no matter how it ends. You write the cleaning up directly below the opening, so you never forget it.

## Is this true?
**Q.** If the error is not nil, you can still use the other value. True?

Do not count on it. Unless the documentation says otherwise, that value means nothing when there is an error.

**Q.** Every error should be written to the log on the spot. True?

No. Either you handle it, or you pass it on. If each layer does both, one problem appears six times in the log.

```quiz
? What does it mean that err is nil?
+ Nothing went wrong
- The error is unknown
- The file is empty
! Only then do you use the other value.
? Why do you add words to an error?
+ So you can see what the program was doing
- To make it longer
- Because Go demands it
! Together they form a path to the problem.
? When does a line with defer run?
+ When the function ends
- Immediately
- When the program is built
! Also when the function stops early with an error.
```
