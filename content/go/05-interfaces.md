# Interfaces
% Go interfaces explained: small, implicit and useful
> An interface asks: what can you do? Not: what are you? In Go you do not even have to sign up. If you can do it, you belong.

## A small promise
```go
type Sender interface {
	Send(to, text string) error
}

func remind(s Sender, customer string) error {
	return s.Send(customer, "Your bike is ready")
}
```

Remind does not care how the message travels. By mail, by phone, by pigeon. It wants something with a method Send. That is the whole promise.

```go
type Mail struct{ Host string }

func (m Mail) Send(to, text string) error {
	fmt.Printf("mail to %s through %s: %s\n", to, m.Host, text)
	return nil
}
```

Nowhere does it say that Mail is a Sender. It has the right method, so it is one. In Java or C# you would have to write that down. Here it follows by itself. So you can even invent an interface for a type that somebody else made years ago.

## Why this is so useful: tests
You do not want to send real mail in a test. So make something that only remembers.

```go
type fake struct{ sent []string }

func (f *fake) Send(to, text string) error {
	f.sent = append(f.sent, to)
	return nil
}
```

Give it to remind, and look at the list afterwards. No special package is needed, just ten lines that anybody can read.

## Keep them small
The most famous interfaces of Go have one method. A Reader is something you can read from: a file, a network connection, a text, a zip archive. A Writer is something you can write to. Because everybody uses the same two, everything fits together. A file can be sent through a compressor straight into the answer of a web server, and none of the three knows the others.

The larger the interface, the fewer things fit it. So ask for as little as you need.

## Who writes the interface?
In Go, the side that uses it. The package that sends mail simply gives you a Mail. The package that needs to send something says: I need something that can send. So do not begin with interfaces. Begin with the real thing, and add an interface when a second one appears. Often that second one is your test.

There is a saying for this: accept interfaces, return structs.

## What happens?
**Q.** Your type has the method Send, but it returns nothing instead of an error. Is it a Sender?

No. The method has to match exactly. You hear it when building, at the place where you try to use it as a Sender.

**Q.** You want to use a type from a package that has never heard of your interface. Is that possible?

Yes. If it has the right methods, it fits. That is the strength of not having to sign up.

```quiz
? How does a type get an interface in Go?
+ By having the right methods
- With the word implements
- By registering it at the start
! It follows by itself.
? Why are small interfaces better?
+ More things fit them
- They run faster
- Go allows only one method
! Ask for as little as you need.
? Where does an interface usually belong?
+ In the package that uses it
- In a separate folder with all interfaces
- In the package main
! The one who needs something says what.
```
