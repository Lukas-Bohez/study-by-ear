# Your first Go program
% Learn Go by listening: your first program in golang
> Go is a small language for programs that have to run for years. You can learn all of it in a few weeks, and that is exactly the point.

## Why Go exists
At Google, thousands of people worked on huge programs. Building took ages, and reading each other's code took even longer. So a few of them made a language with little in it. Not to be poor, but to be clear. Docker and Kubernetes are written in it, and so is the server of this website.

People often say Golang, because a search for Go finds a board game. The name is simply Go.

## The first program
```go
package main

import "fmt"

func main() {
	name := "Ada"
	fmt.Println("Hello,", name)
}
```

Every file begins with the package it belongs to. A program that you can start is called main, and it begins in the function main. The package fmt, which people pronounce as fumpt, prints things.

Look at the colon with the equals sign. It means: make a new variable, and work out the type yourself. Later you change it with a normal equals sign. The type stays what it was. A text never becomes a number.

## Run and build
```bash
go run .
go build -o hello .
./hello
```

The first command runs it right away. The second makes one file with everything in it. Copy it to a computer that has never heard of Go, and it works. You can even build for another system than your own. That is why people like it for servers.

## No arguments about commas
```bash
go fmt ./...
go vet ./...
go test ./...
```

The first one lays out all code in the same way, everywhere in the world. Nobody likes every detail of it, and everybody likes that the discussion is over. The second looks for suspicious things. The third runs the tests. All of this comes with the language.

Go is strict in small things too. A variable you do not use is a mistake, and so is a package you import for nothing. The program is not built. Annoying for a minute, tidy for years.

## Capital letters mean something
A name that begins with a capital can be used from another package. A name with a small letter stays inside. So Println is public, and that is all there is to it. There is no word for public or private.

## What happens?
**Q.** You write age, colon equals, 30, and on the next line age equals the text thirty. What happens?

It is not built. Age is a whole number, and stays one. You hear it before the program runs.

**Q.** You import a package and do not use it. What happens?

It is not built either. Remove the line, and it is fine. Most editors do that for you when you save.

```quiz
? What does := do in Go?
+ It makes a new variable and works out the type
- It compares two values
- It makes a variable that has no type
! After that you change it with a normal equals sign.
? What do you copy to a server?
+ One file that was built
- All source files
- The Go language and the packages
! Everything is inside.
? How do you make a function usable from another package?
+ Begin its name with a capital letter
- Write public in front
- Put it in the function main
! Small letter: inside. Capital: outside.
```
