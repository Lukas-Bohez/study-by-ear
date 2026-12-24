# Layout that adapts
% Responsive layout with CSS grid, flex and container queries
> Flexbox, grid and container queries each solve a different layout problem. Once you can tell those problems apart, you know which one to reach for.

## One direction or two
Flexbox arranges items along one line. The items themselves influence how the space is divided. Use it for a toolbar, a row of tags, or an icon next to a label.

Grid arranges items in rows and columns at the same time. The container decides the structure, and the items take their place in it. Use it for the page layout, or for a set of cards that must line up.

```css
.toolbar { display: flex; align-items: center; gap: 1rem; }
.toolbar .search { flex: 1; }

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: 1.5rem;
}
```

In the toolbar, the search field takes all the space that is left. In the card grid, each column is at least 16 rem wide, and the columns share the rest equally. When the screen gets narrow, a column disappears by itself. There is no media query in this code.

## If you see this, it is
**`1fr`{one F R}?** That is one share of the free space. In a grid with one and two fr, the second column gets twice as much of the space that remains.

**`auto-fit` and `minmax()` together?** That is a grid that chooses its own number of columns. You give a minimum width, and the browser counts how many fit.

**`gap`?** That is the space between items, and only between them. It replaces margins that you had to remove again on the last item.

**`min-width: 0`{min width zero} on a flex or grid item?** That solves an overflow. By default such an item refuses to become smaller than its content. One long word can then push the layout wider than the screen. With this line the item may shrink.

**`container-type: inline-size`{container type, inline size}?** That marks an element as a container. Its children can now react to the width of that element, instead of the width of the window.

**`clamp(1rem, 4vw, 3rem)`{clamp, with one rem, 4 V W and 3 rem}?** That is a fluid value. It grows with the window, but never below the first value or above the last one.

## Container queries
A media query asks how wide the window is. That is the right question for the page. It is the wrong question for a card, because the same card can sit in a wide column on one page and in a narrow sidebar on another.

```css
.card-wrapper { container-type: inline-size; }

.card { display: grid; gap: 1rem; }

@container (min-width: 28rem) {
  .card { grid-template-columns: 8rem 1fr; }
}
```

The wrapper is the container. When the wrapper is at least 28 rem wide, the picture moves next to the text. Below that width, the picture stays on top. The card now works anywhere, without knowing on which page it is.

Remember one rule. An element cannot use its own container query to change itself. It looks at a container above it. That is why the example has a wrapper.

## Mobile first
Write the simplest layout first, usually one column. Then add rules for more space with `min-width`. The base styles stay short, and small screens do not have to undo rules that were meant for large ones.

Do not pick breakpoints from a list of phones. Make the window wider until the design looks awkward. That is where your breakpoint belongs.

## Is this true?
**Q.** Grid is newer than flexbox, so grid replaces it. True?

No. They work together. A page can use grid for its regions, while the header inside it uses flexbox. Ask whether you need to line things up in two directions. If not, flexbox is often simpler.

**Q.** A card looks wrong in the sidebar, so you add a media query for that page. Is that a good fix?

It works until someone moves the card. The card should react to its own space. Make its wrapper a container and use a container query. Then the fix travels along with the component.

**Q.** `width: 100%`{A width of 100 percent} and `width: auto`{a width of auto} do the same for a div. True?

Not quite. Auto fits the element, including margins and borders, inside its parent. A width of 100 percent sets the content box to the full width of the parent. With padding, and without `box-sizing: border-box`{box sizing border box}, the element becomes too wide and sticks out.

## Where does the change go?
**Q.** The client wants a fourth card in a row of three. What do you change?

With auto fit, probably nothing. Add the card and look. If it now drops to a second row alone, consider a slightly smaller minimum width. In a grid with a fixed three columns, you change the template.

**Q.** On a phone, the page scrolls sideways a little. How do you find the cause?

Look for the element that is wider than the screen. In the developer tools, select elements one by one, or give everything a temporary outline. Usual suspects are a fixed width, a long word or address, a wide table, or a flex item without a minimum width of zero. Fix that element. Hiding the overflow on the body only hides the symptom, and it can cut off content.

**Q.** The sidebar must sit on the left on a wide screen, and at the bottom on a phone. Where do you write that?

This depends on the window, so a media query fits. On the page grid, define two columns from a certain width. On a phone, use one column and place the navigation at the bottom. Keep the order in the HTML logical, because a keyboard follows the HTML, not the picture.

```quiz
? You need a row of tags that wraps to the next line. What fits best?
+ Flexbox with wrapping and a gap
- A grid with fixed columns
- A container query
! The tags have different widths and flow along one direction. That is flexbox territory.
? What does a container query look at?
+ The size of a parent element marked as a container
- The size of the window
- The size of the element that it styles
! A component can adapt to the space it gets, wherever it is placed.
? A long word makes a grid column too wide. Which rule lets the item shrink?
+ `min-width: 0`
- `overflow: visible`
- `gap: 0`
! Grid and flex items refuse to become smaller than their content by default.
? Why write mobile styles first?
+ The base stays simple and larger screens only add rules
- Phones load the last rules first
- Desktop browsers ignore `max-width`
! Small screens then never have to undo styles that were meant for large ones.
```
