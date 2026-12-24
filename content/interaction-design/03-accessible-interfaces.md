# Interfaces that work for everyone
% Web accessibility explained: WCAG, keyboard and labels
> Accessibility means that people can use your product with their eyes, their ears, a keyboard, a switch or one thumb. Most of it comes free when you use the right HTML.

## Use the element that already knows its job
A native button can be focused with Tab, pressed with Enter and Space, and announced as a button. A div with a click handler can do none of that. You would have to add a role, a tab index and key handling yourself, and you would probably miss something.

```html
<!-- Works for mouse only -->
<div class="btn" onclick="save()">Save</div>

<!-- Works for everyone -->
<button type="button" onclick="save()">Save</button>
```

The first example looks the same on screen. The second one works with a keyboard and a screen reader, without extra code. So the first rule is simple: choose the element for its meaning, then style it.

## Names, roles and states
A screen reader announces three things about a control: its name, its role and its state. "Dark mode, button, pressed." Test every control with that sentence. If you cannot complete it, something is missing.

The name of an input comes from its label. Connect the two with `for` and `id`. A placeholder is not a label, because it disappears as soon as someone types. The name of a button is the text inside it. For a button with only an icon, add an `aria-label`.

## If you see this, it is
**A focus ring removed with `outline: none`?** That is a serious barrier. A keyboard user no longer sees where they are. If the default ring does not fit your design, replace it with a clear one, using `:focus-visible`{focus visible}.

**`alt=""`{an empty alt attribute} on an image?** That is an empty text alternative, and it can be correct. It tells a screen reader to skip a decorative image. If the attribute is missing completely, some screen readers read the file name.

**A link at the top of the page that appears when you press Tab?** That is a skip link. It jumps past the menu to the main content, so a keyboard user does not repeat twenty stops on every page.

**`aria-live="polite"`{aria live, polite} around a status message?** That is a live region. When its text changes, a screen reader announces it as soon as it finishes its current sentence. Without it, "Saved" appears in silence.

**`role="button"`{role button} on a div?** That is a promise. The role changes what is announced, not what works. The keyboard behaviour is still missing.

## Keyboard and touch
Put the mouse away and try to complete a task. Every control must be reachable, in a logical order, with a visible focus. When a dialog opens, focus moves into it. When it closes, focus returns to the button that opened it. The native `dialog` element, opened with `showModal()`, handles most of this for you.

Fingers are less precise than a mouse pointer. WCAG level AA asks for targets of at least 24 by 24 CSS pixels, or enough space around them. Around 44 pixels is comfortable for touch. The clickable area may be larger than the icon you see.

## Is this true?
**Q.** We ran an automatic checker and it found no errors, so the page is accessible. True?

No. A tool finds missing labels and low contrast. It cannot tell whether a label makes sense, or whether the order of focus is logical. Combine the tool with a keyboard test, a zoom test at 200 percent, and a short round with a screen reader.

**Q.** Adding ARIA makes a page more accessible. Always?

No. ARIA only changes what assistive technology hears. Wrong ARIA is worse than none, because it makes false promises. Use it for things HTML cannot express, such as the expanded state of a custom menu.

**Q.** Our users are young and healthy, so this is not a priority. Do you agree?

No. Think of a broken arm, bright sunlight, a noisy train or a baby on one arm. Captions, contrast and large targets help all of these people. In many countries, accessibility is also required by law for a growing group of products and services.

## Where does the change go?
**Q.** A form shows "Something went wrong" at the top after submitting. How do you improve it?

Put a specific message at the field itself, such as "Enter a date after today". Connect it to the input with `aria-describedby`{aria described by}, and set `aria-invalid`{aria invalid} to true. Move focus to the first wrong field. Keep everything the user already typed.

**Q.** The client wants icons without text in the menu, to save space. What do you suggest?

Keep the labels where there is room, because icons alone are often misread. If a button really has no visible text, give it an accessible name with `aria-label`, and make sure the target stays large enough. Then test whether people know what the icons mean.

**Q.** A custom switch turns green when it is on. What is missing?

A difference that does not depend on colour, such as the position of the knob or a check mark. And a state that is announced. A native checkbox with the role "switch" gives you the keyboard behaviour and the state for free. You then style how it looks.

```quiz
? Why is a native button better than a clickable div?
+ It has focus, keyboard behaviour and a role built in
- It loads faster than a div
- It always has enough contrast
! With a div you would have to rebuild all of that yourself, and it is easy to miss a part.
? What is `alt=""` for?
+ To let screen readers skip a decorative image
- To tell the browser that the image is missing
- To hide the image from everyone
! An empty alternative is a choice. A missing alt attribute is an error.
? What does an automatic accessibility checker miss?
+ Whether a label makes sense and the focus order is logical
- Text with too little contrast
- An input without a label
! Tools find what can be measured. Meaning needs a person.
? What does `role="button"` on a div add?
+ Only the announcement, not the keyboard behaviour
- Focus, Enter and Space
- A pressed state
! A role is a promise that you still have to keep in code.
```
