# HTML, the content
% Learn HTML from zero: elements, links and forms
> HTML gives every piece of a page a meaning. This is a title, this is a link, this is a button. Choose the right meaning, and you get half of your work for free.

## A label around your text
Imagine that you read a letter out loud to somebody who cannot see it. You would say: here starts the title, here ends the title. HTML does exactly that, with tags.
```html
<h1>My garden</h1>
<p>Everything I grow, from <strong>beans</strong> to roses.</p>
```

A tag stands between angle brackets. The closing one has a slash. Together with the text in between we call it an element. The first element is the main title, the second is a paragraph. Inside the paragraph one word is extra important.

Elements fit inside each other like boxes. Close the inner box before you close the outer one.

## Extra information
Some elements need more than text. A link has to know where it goes. That goes into the opening tag, as an attribute: a name, an equals sign and a value.
```html
<a href="/roses">Look at my roses</a>
<img src="rose.jpg" alt="A red rose with rain on it">
```

The link shows its text and goes to the address. The picture has no closing tag, because there is no text inside it. Its second attribute describes the picture in words. A screen reader says those words, and you see them when the picture does not load.

## The skeleton of a page
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>My garden</title>
  </head>
  <body>
    <h1>My garden</h1>
  </body>
</html>
```

The head holds information about the page, such as the text on the browser tab. The body holds what you see. Save this as a file with the name index.html, open it with your browser, and you have made a website.

## Choose by meaning
Beginners choose an element because of how it looks. Do not do that. You can change the looks later with CSS, but the meaning stays. A real button works with the keyboard, tells a screen reader that it is a button, and can send a form. A box that only looks like a button can do none of that.

## Asking something from the visitor
```html
<form action="/subscribe" method="post">
  <label for="email">Your email address</label>
  <input id="email" name="email" type="email" required>
  <button>Subscribe</button>
</form>
```

The label belongs to the field, because both use the same id. Click the label, and the cursor jumps into the field. The type tells a phone to show a keyboard with the right signs. And the browser itself checks that something is filled in. You did not write a single line of JavaScript for that.

## If you see this, it is
**`<ul>`{ul} with `<li>`{li} inside?** A list with bullets. With `<ol>`{ol} the items are numbered.

**`<div>`{a div}?** A box without a meaning. Use it to group things for CSS, and only when no better element exists.

**`<nav>`{nav}, `<main>`{main} or `<footer>`{footer}?** Boxes with a meaning: the menu, the real content and the bottom of the page.

**`class="card"`{class, card}?** A name that you give, so that CSS and JavaScript can find the element.

## Is this true?
**Q.** You use a smaller heading because the big one is too large. Good idea?

No. The number of a heading is its level, like chapters in a book. Choose the right level, and change the size with CSS.

**Q.** HTML is a programming language. True?

Not really. It describes, it does not decide or calculate. That makes it no less important: without it there is no page.

```quiz
? What is the text in `alt`{alt} for?
+ It describes the picture for people who cannot see it
- It makes the picture load faster
- It is the name of the file
! Also search engines read it, and you see it when the picture is missing.
? How does a label know which field it belongs to?
+ Its `for` is the same as the `id` of the field
- They have the same colour
- It stands closest to it
! Without that link a click on the label does nothing.
? Why a real button, and not a `div` with a click?
+ It works with the keyboard and tells what it is
- It is always blue
- It needs more code
! You get all of that for free.
? What belongs in the head?
+ Information about the page, such as its title
- The main heading
- The menu
! Everything you see is in the body.
```
