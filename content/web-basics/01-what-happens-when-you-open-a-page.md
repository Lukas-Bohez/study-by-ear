# What happens when you open a page
% What happens when you open a web page? Explained by ear
> You type an address and a second later you read a page. In that second, two computers have a short and very polite conversation.

## Two computers
The first computer is yours. The program on it that shows pages is the browser. The second computer stands somewhere else and has only one job: waiting until somebody asks for something. We call it a server.

The browser asks, the server answers. The question is called a request and the answer is called a response. The whole web is built from that one pair.

## Reading an address
An address on the web has parts, and each part answers a question.
```text
https://shop.example.com/shoes?size=42
```

- The start tells how the two computers talk. The S in it stands for secure, so nobody on the way can read along.
- Then comes the name of the server. Read it from the back: example.com is the owner, and shop is a part of it.
- After the slash stands the path. That is the page you want, here the shoes.
- After the question mark come details, such as the size.

## From name to number
Computers do not find each other by name, but by number. So your browser first looks up the name in a kind of phone book. That phone book is called DNS. It returns the number of the server, and only then can the real question leave.

## The answer comes in pieces
The first answer is a text file with HTML. That is the content of the page. While your browser reads it, it discovers that it needs more: a file with the style, a file with behaviour, a few pictures. For each of those it sends a new request. One page easily needs fifty of them.

Remember the three languages. HTML says what is on the page. CSS says what it looks like. JavaScript says what it does.

## A number with every answer
With every answer the server sends a number that says how it went. You only need the first digit.

- Two means it worked.
- Three means look somewhere else, for example because the page moved.
- Four means you asked something wrong. The famous 404 says that this page does not exist.
- Five means the server made a mistake.

## See it for yourself
Open any page and press the F12 key. Choose the tab called Network, and load the page again. You see every question and every answer, in order, with its number and its time. Nothing in this course is as useful as that one key.

## Is this true?
**Q.** The internet and the web are the same thing. True?

No. The internet is the network of cables and radio that connects computers. The web is one thing that runs on it, just like email and video calls.

**Q.** A page with a lock in the address bar is honest. True?

No. It only means that nobody can read along on the way. A thief can have a lock too. So always read the name of the server.

**Q.** You see a 500. Should you check your internet connection?

No. You got an answer, so your connection works. A number that starts with a five is a problem at the server.

```quiz
? What does DNS do?
+ It turns a name into the number of a server
- It makes the page look nice
- It stores your passwords
! Your browser needs the number before it can ask for anything.
? What does a 404 say?
+ This page does not exist
- The server crashed
- You are offline
! Numbers that start with a four are about the question.
? Which language says what is on a page?
+ HTML
- CSS
- JavaScript
! CSS is for looks, JavaScript is for behaviour.
? In `shop.example.com`, who is the owner?
+ `example.com`
- `shop`
- `shop.example`
! Read the name from the back. A fake site often puts the known name in front.
```
