# Making a page react
% JavaScript events and the DOM for beginners
> Find an element, wait until something happens, change something. Nearly everything that moves on the web is made of these three steps.

## The page as a tree
When the browser has read your HTML, it keeps the page as a tree in its memory. The body is the trunk, and every element is a branch with smaller branches. That tree is called the DOM. When JavaScript changes the tree, the screen follows at once.

## Three steps
```html
<p>Likes: <span id="count">0</span></p>
<button id="like">Like</button>
```
```js
const button = document.querySelector("#like");
const count = document.querySelector("#count");
let likes = 0;

button.addEventListener("click", () => {
  likes = likes + 1;
  count.textContent = likes;
});
```

First we look for two elements. You point at them just as in CSS, here with the hash sign of an id. Then we tell the button: when somebody clicks, do this. And what happens then? The number goes up, and the text on the page becomes that number.

The function does not run when the page loads. You hand it over, and the browser keeps it until the click.

## Change the class, not the style
```js
menu.classList.toggle("open");
```

You could change colours and sizes from JavaScript, but then your style lives in two places. It is better to switch a class on or off, and let CSS decide what that looks like. JavaScript says what is going on. CSS says how it looks.

## A form without reloading
```js
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = form.elements.name.value.trim();
  if (!name) return;
  list.append(name);
});
```

A form normally goes to a new page. The second line stops that. Then we read what was typed, and cut off the spaces around it. If nothing is left, we stop.

Listen to the form and not to the button. Then it also works for somebody who presses enter.

## Asking a server for something
```js
const response = await fetch("/api/books");
const books = await response.json();
```

An answer from a server takes time. The word await says: continue when it is there. Meanwhile the page keeps working. Always think of three moments: it is loading, it worked, it failed. Beginners only build the middle one.

## Is this true?
**Q.** My script says that the button is null. What went wrong?

The script did not find it. Either there is a typing mistake in the name, or the script ran before the button existed. Put `defer`{defer} on your script tag, and it waits for the whole page.

**Q.** You show text from a visitor with `innerHTML`{inner HTML}. Is that all right?

No. The visitor could write code in it, and your page would run that. Use `textContent`{text content}, and it stays ordinary text.

**Q.** You reload the page and the likes are gone. Is that a mistake?

No. A variable lives as long as the page. To keep it you need a place outside the page, such as a server.

```quiz
? Which three steps come back all the time?
+ Find an element, listen, change something
- Load, save, close
- Write, delete, reload
! querySelector, addEventListener, and then a change.
? Why do you listen to `submit` on the form?
+ The enter key works then too
- It is faster than a click
- A button has no events
! People send a form in more than one way.
? How do you safely show what a visitor typed?
+ `textContent`
- `innerHTML`
- `console.log`
! It never becomes code.
? What does `await` do?
+ It continues when the answer is there
- It freezes the page
- It tries again after an error
! The rest of the page keeps working.
```
