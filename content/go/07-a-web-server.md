# A web server
% Build a web server in Go with only the standard library
> In many languages you first choose a framework. In Go you can start with what is already there, and for many projects you never need more.

## The whole server
```go
package main

import (
	"encoding/json"
	"log"
	"net/http"
)

type Bike struct {
	ID    string  `json:"id"`
	Name  string  `json:"name"`
	Price float64 `json:"price"`
}

var bikes = map[string]Bike{"42": {ID: "42", Name: "City", Price: 799}}

func getBike(w http.ResponseWriter, r *http.Request) {
	bike, found := bikes[r.PathValue("id")]
	if !found {
		http.Error(w, "no such bike", http.StatusNotFound)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(bike)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /bikes/{id}", getBike)
	log.Fatal(http.ListenAndServe(":8080", mux))
}
```

That is a complete program. Let us walk through it from the bottom.

Main makes a router. In Go it is called a mux. You tell it: if somebody asks for bikes, slash, something, call get bike. The something gets a name, id. Then the server starts to listen, on port 8080.

## A handler
A handler gets two things. W is where your answer goes. R is the question: the address, the headers, the body.

Get bike asks for the id from the address, and looks in the map. You know the second answer, found, from an earlier lesson. Not found? Then a 404, and return. That return is easy to forget. Without it, the function simply continues, and sends a second answer behind the first.

The words between backticks in the struct say what the fields are called in JSON. Capitals inside Go, small letters outside.

## Every request is its own goroutine
You did not write the word go anywhere, but the server did. Each request runs in its own goroutine. A slow request does not stop the others.

And there is the trap of the last lesson. In this program we only read the map. If you add a page that adds bikes, two requests may write at the same time. For a map in Go that means: the program can stop on the spot. Put a lock around it, or use a database, which has solved this for you.

## Work around the work
You want to log every request. Do not write that in each handler. Wrap it around all of them.

```go
func logged(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		log.Println(r.Method, r.URL.Path, time.Since(start))
	})
}
```

A handler goes in, and a handler comes out, with something added. This is called middleware. Checking who somebody is works the same way.

## For real life
A server on the internet needs time limits. Somebody can open a connection and send one letter per minute. So make the server yourself, with a limit for reading and for writing, and not with the short call from the example.

## What happens?
**Q.** The bike does not exist, and you forgot the return. What does the visitor get?

The error, and right behind it an empty bike. The code went on after the message.

**Q.** One request takes ten seconds. Does the next visitor wait?

No. It has its own goroutine. Only if both need the same lock, or the same scarce thing, do they wait for each other.

```quiz
? What is a handler in Go?
+ A function that gets the question and a place for the answer
- A file with settings
- A part of the browser
! W for writing, R for the request.
? Why must you be careful with a map in a web server?
+ Requests run at the same time, and may write together
- Maps are too slow
- Maps cannot hold text
! Use a lock or a database.
? What is middleware?
+ A handler around another handler
- A second server
- A database driver
! It adds something, such as logging, to every request.
```
