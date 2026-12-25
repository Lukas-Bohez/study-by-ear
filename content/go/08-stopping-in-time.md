# Stopping in time
% Go context explained: timeouts, cancel and clean shutdown
> The visitor closed the page. Your server is still searching. With a context, you tell the work that nobody is waiting for it any more.

## A message that travels along
A context is a small thing that you give to every function that may take long. It says one thing above all: you may stop now. That can be because the visitor left, because time is up, or because the server is closing.

If you know C#, this is the cancellation token. Same idea, another name.

```go
func getReport(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
	defer cancel()

	rows, err := db.QueryContext(ctx, "SELECT name, total FROM report")
	if errors.Is(err, context.DeadlineExceeded) {
		http.Error(w, "this takes too long", http.StatusGatewayTimeout)
		return
	}
	if err != nil {
		http.Error(w, "something went wrong", http.StatusInternalServerError)
		return
	}
	defer rows.Close()
	// read the rows here
}
```

Each request already has a context. If the visitor leaves, that one is cancelled. We put a limit of two seconds on top of it. Whatever comes first, wins. And we pass it to the database, so the query stops as well.

The line with cancel tidies up. Always write it, directly below. Otherwise a timer stays behind.

## It is a request, not a hammer
A context stops nothing by itself. It taps on the shoulder. The function has to look.

```go
func count(ctx context.Context, files []string) (int, error) {
	total := 0
	for _, file := range files {
		if err := ctx.Err(); err != nil {
			return total, err
		}
		total += lines(file)
	}
	return total, nil
}
```

Between two files it asks: may I continue? So in your own long loops, you write that question yourself. The packages for the network and for databases already do it.

## Two things at once
When you wait for a channel, you can also wait for the context. Select takes whichever comes first.

```go
select {
case answer := <-results:
	fmt.Println(answer)
case <-ctx.Done():
	fmt.Println("stopped:", ctx.Err())
}
```

With this, a goroutine never has to wait forever. It is the cure for the leak from two lessons ago.

## Closing the shop politely
You put a new version live. The old program gets a signal to stop. If it stops at once, somebody loses an order.

```go
ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()

go server.ListenAndServe()
<-ctx.Done()

closing, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()
server.Shutdown(closing)
```

The program waits for the signal. Then Shutdown takes no new visitors, and lets the ones inside finish, for ten seconds at most. The lights go off when the shop is empty.

## A few habits
Pass a context as the first argument, and call it ctx. Do not keep it in a struct, because it belongs to one job and not to a thing. And give it on to everything below you. One function in the middle that forgets it, and the message stops there.

## If somebody asks
**Q.** What is a context for?

To tell work that is running that it may stop, because of a time limit or because nobody needs the result any more. You pass it from function to function, down to the database.

**Q.** The context is cancelled, but the function goes on. Why?

Because it never looks. Cancelling is a message. In a long loop you have to ask yourself whether you may go on.

**Q.** What do you know after this course?

Structs, slices, errors, interfaces, goroutines, a server, and stopping in time. That is most of Go already. Now write something small that you need yourself.

```quiz
? What happens to the context of a request when the visitor leaves?
+ It is cancelled
- It is saved for later
- It moves to the next visitor
! Work that uses it can then stop.
? Why "defer cancel()"?
+ To tidy up, whatever happens in the function
- To cancel the request at the start
- To slow down the database
! Otherwise the timer stays behind for a while.
? What does Shutdown do?
+ It refuses new visitors and lets the others finish
- It stops everything at once
- It restarts the computer
! With a limit, so it does not take forever.
```
