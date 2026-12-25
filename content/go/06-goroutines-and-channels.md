# Goroutines and channels
% Goroutines and channels in Go, explained with a kitchen
> Doing many things at once is where Go shines. Two words start it, and a few habits keep it from going wrong.

## Two letters
```go
go sendMail(customer)
```

Put the word go in front of a call, and it runs next to your program. You do not wait. That is a goroutine. It is much lighter than a thread of the operating system. It starts with a few kilobytes of memory, so ten thousand of them is no drama.

But notice: nobody waits. If main ends, everything ends, also the mail that was half sent.

## Waiting for everybody
```go
var wg sync.WaitGroup
for _, url := range urls {
	wg.Go(func() { check(url) })
}
wg.Wait()
```

A wait group counts how many are still busy. Wait stops until all of them are done. If one check takes a second, a hundred checks take about a second too, and not a hundred seconds. In older code you see the same with the words Add and Done.

## Talking through a pipe
How do you get results back? Through a channel. That is a pipe: one side puts something in, the other side takes it out.

```go
results := make(chan string)

go func() {
	for _, url := range urls {
		results <- check(url)
	}
	close(results)
}()

for line := range results {
	fmt.Println(line)
}
```

Think of the hatch between a kitchen and a restaurant. The cook puts a plate in the hatch, and waits until somebody takes it. The waiter waits until there is a plate. They never have to talk about who does what when. The hatch arranges it.

When the cook is finished, the hatch is closed. That tells the waiter: nothing more is coming. Only the side that sends may close it.

You can also make a channel with room for a few plates. Then the cook can work ahead a little.

## The mistake everybody makes once
```go
count := 0
for range 1000 {
	wg.Go(func() { count++ })
}
wg.Wait()
fmt.Println(count)   // 987? 1000? 941?
```

Adding one looks like a single step, but it is three: read, add, write back. Two goroutines read the same number, both add one, and one of the two is lost. This is called a data race.

Protect it with a lock, a mutex, or take the counter from the package atomic. And let Go search for you. Run your tests with the option race, and it tells you exactly which two lines are in each other's way.

There is a well-known saying: do not talk by sharing memory, share memory by talking. If only one goroutine owns the counter, and the others send it messages, there is nothing to protect.

## Think along
**Q.** You start a goroutine that puts something in a channel, and nobody ever takes it out. What happens?

It waits forever. It stays in memory until the program stops. This is called a leak, and with each request there is one more.

**Q.** A hundred goroutines each read from the same list, and nobody writes. Is that dangerous?

No. Reading together is safe. It goes wrong as soon as at least one of them writes.

```quiz
? What happens to goroutines when main ends?
+ They stop too
- They finish their work first
- They move to another program
! So wait for them if their work matters.
? Who closes a channel?
+ The side that sends
- The side that receives
- Go does it at night
! Closing says: nothing more is coming.
? How do you find a data race?
+ Run the tests with the race detector
- Read the code twice as slowly
- Use a faster computer
! It names the two lines that collide.
```
