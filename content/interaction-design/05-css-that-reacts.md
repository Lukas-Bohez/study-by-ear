# CSS that reacts
% Modern CSS: has, nesting, variables and cascade layers
> Modern CSS can look at the state of other elements, organise its own priorities and follow the user's theme. Many jobs that once needed JavaScript are now a few lines of style.

## A parent that knows its children
For years, CSS could only look down. You could style a child inside a card, but not a card because of what was inside it. The `:has()` selector changes that.

```css
.task:has(input:checked) {
  opacity: 0.6;
  text-decoration: line-through;
}

.field:has(input:user-invalid) .hint {
  color: var(--color-error);
}
```

Read the first rule out loud. A task that has a checked input becomes faded and struck through. The checkbox changes the whole row, and there is no script involved. The second rule looks at a field. When the input is invalid after the user touched it, the hint next to it changes colour.

## Nesting
You can now write a rule inside another rule, without a preprocessor. The ampersand stands for the outer selector.

```css
.card {
  padding: 1rem;

  & h3 { margin-top: 0; }
  &:hover { border-color: var(--color-action); }

  @media (min-width: 40rem) { padding: 2rem; }
}
```

Everything about the card sits in one block, including its hover state and its wider version. Keep it shallow. Three levels deep, nobody can see any more which element a rule applies to.

## Variables and layers
A custom property starts with two hyphens. It is read with `var()`. It is a real value in the browser, so it inherits, it can change inside a media query, and JavaScript can set it. A variable of a preprocessor disappears when the CSS is built.

Cascade layers decide which group of styles wins. You name the order once, at the top of your stylesheet.

```css
@layer reset, base, components, utilities;

@layer components {
  .button { padding: 0.5rem 1rem; }
}
@layer utilities {
  .p-0 { padding: 0; }
}
```

Utilities come last in the list, so they win over components, even if a component uses a more specific selector. Without layers, people solve such a fight with longer selectors or with important. Layers end that race.

## If you see this, it is
**`:has()` after a selector?** That is a condition on what is inside or after it. The rule applies to the element in front of it.

**`:is()` with a list?** That is a short way to write several selectors. Its weight equals that of the heaviest selector in the list. With `:where()` the weight is always zero, which is ideal for defaults that must be easy to override.

**`@supports`?** That is a test. The rules inside only count if the browser understands the feature. You can offer a simple version first, and the better version inside the test.

**`light-dark()`{the light dark function}?** That holds two colours in one value. The browser picks one, based on the `color-scheme` property.

**`:focus-within`?** That matches an element when something inside it has focus. It is useful for a search box that lights up while you type.

**`@starting-style`?** That gives an element a starting point for its transition when it first appears. Without it, a new element has nothing to animate from.

## How a browser chooses
Two rules set the same property on the same element. Which one wins? The browser checks in order. First importance and origin. Then the layer. Then specificity. Then the place in the file, where the last one wins.

Specificity counts in three columns. The first column counts ids. The second counts classes, attributes and pseudo classes. The third counts elements. One id beats any number of classes. That is why ids in your selectors cause trouble later.

## Is this true?
**Q.** My rule does not work, so I add important. Is that a good fix?

It is a fix that makes the next problem harder. First find out why the rule loses. In the developer tools, the losing rule is crossed out, and the winner stands above it. Then lower the weight of the winner, use a layer, or write the rule in the right place.

**Q.** A custom property is just a constant, like in a preprocessor. True?

No. It lives in the browser and it is inherited. You can give a dark section other colours by changing the variable on that section alone. Everything inside it follows.

**Q.** `:has()` is new, so you cannot use it. True?

It has worked in all major browsers since the end of 2023. Still, ask what happens if it is missing. If a row is not faded, but the checkbox still works, nothing important is lost. That is called progressive enhancement.

## Where does the change go?
**Q.** The client wants the submit button to stand out only when every required field is filled in. Can CSS do that?

For the look, yes. A form that does not have an invalid field can style its button, with `form:not(:has(:invalid))`{form, not, has, invalid} in front of the button. But CSS does not check your data. The browser validation and the server still do that.

**Q.** Add a compact version of the card. Where do you put it?

Give the card a few custom properties, such as its padding and its gap. The compact version only changes those values. You avoid copying the whole card, and a later change to the card reaches both versions.

**Q.** Someone says the dark theme forgets the scrollbars and the date picker. What is missing?

The `color-scheme` property. It tells the browser that your page supports dark, so its own controls follow. Set it to dark together with your dark colours.

```quiz
? What does `.task:has(input:checked)` select?
+ The task that contains a checked input
- The checked input inside a task
- Every task after a checked input
! The selector styles the element in front of `:has()`. The part between brackets is the condition.
? Two rules clash: one in the layer "components" with an id, one in the later layer "utilities" with a class. Which wins?
+ The utilities rule
- The rule with the id
- The rule that is longest
! The browser compares layers before it compares specificity.
? How does `:where()` differ from `:is()`?
+ Its specificity is always zero
- It only works with classes
- It looks at children instead of the element
! That makes `:where()` useful for default styles that must be easy to override.
? Why does a dark section work by changing only custom properties?
+ Custom properties are inherited by everything inside
- They are replaced when the CSS is built
- They have a higher specificity than classes
! A custom property is a live value. Everything within the section reads the new one.
```
