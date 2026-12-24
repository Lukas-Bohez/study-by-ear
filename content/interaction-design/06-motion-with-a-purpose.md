# Motion with a purpose
% UI animation: when to use motion and how to do it in CSS
> Movement can explain what just happened, or get in the way. This lesson covers timing, easing, transitions between pages, and people who prefer less motion.

## What motion is for
Good motion answers a question. Did my click work? Where did that panel come from? What changed in this list? If an animation answers nothing, it only costs time.

A micro-interaction is one small exchange between a person and the interface. It has four parts. There is a trigger, such as a tap on a heart. There are rules, which say what happens. There is feedback, which shows that it happened. And there are loops and modes, which decide what happens the second time, or after a while.

Take a checkbox in a list of goals. The trigger is the tap. The rule marks the goal as done. The feedback is a check mark that draws itself, and a progress ring that grows a little. Tap again, and it all goes back. Small, but the person never doubts whether it worked.

## Timing
Most interface motion lasts between 100 and 500 milliseconds. A hover or a press sits at the short end. A panel that crosses the screen may take longer, because it covers more distance. When people wait for an animation to end before they can continue, it is too long.

```css
.panel {
  transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1),
              opacity 180ms ease-out;
}
.panel.closed {
  transform: translateY(1rem);
  opacity: 0;
}
```

The panel slides up over a short distance and fades in at the same time. The four numbers of the curve describe the speed during the movement. This one starts fast and lands softly.

## Easing
Easing is the change of speed over time. Real things do not start and stop at once.

Use ease out for something that enters. It arrives quickly, so the interface feels fast, and then settles. Use ease in for something that leaves for good. Use ease in out for something that moves from one place on the screen to another. Linear is right for a spinner or a progress bar, and feels robotic for almost everything else.

## If you see this, it is
**`transition`?** That is movement between two states. It needs a change, such as a hover or a new class, before anything happens.

**`@keyframes` with `animation`?** That is a movement with its own script. It can start by itself, repeat, and have more than two steps.

**`transform` and `opacity` only?** That is a choice for smoothness. The browser can move and fade a layer without calculating the layout again. Animating width, height or top makes it recalculate the page on every frame.

**`view-transition-name`?** That gives an element an identity across two views. If a card and a detail page share the name, the browser lets one grow into the other.

**`prefers-reduced-motion`?** That is a setting of the user. Some people get dizzy or sick from large movements. You must respect it.

## View transitions
Normally a new view replaces the old one in a flash. With the View Transition API, the browser takes a picture of the old view, lets you change the page, and animates between the two.

```js
function openCourse(course) {
  if (!document.startViewTransition) return render(course)
  document.startViewTransition(() => render(course))
}
```

The first line in the function checks whether the browser knows this feature. If not, the page simply changes. If it does, the change happens inside the transition. The result is the same page in both cases, so nobody is left out.

## Less motion
```css
@media (prefers-reduced-motion: reduce) {
  .panel { transition: opacity 120ms linear; transform: none; }
}
```

Reduced does not have to mean none. A short fade is usually fine. Remove large movements, zooming, parallax and anything that repeats. The information in the animation must stay available: if a ring shows progress, the number must still be there.

## Is this true?
**Q.** Animation makes a site feel slower. True?

It depends on what it does. An animation that blocks the next step slows people down. A quick reaction to a tap makes a site feel faster, because people see at once that something is happening.

**Q.** A bouncing button draws attention to the most important action. Good idea?

Rarely. Something that keeps moving pulls the eye away from everything else, including the text people try to read. WCAG asks for a way to pause movement that starts by itself and lasts longer than five seconds. Use size, contrast and position to rank an action.

**Q.** We support reduced motion, because we set every duration to zero. Is that enough?

It is a start, but check two things. JavaScript that waits for the end of an animation may never continue. And content that slides into view must still end up visible. Test the page with the setting switched on.

## Where does the change go?
**Q.** The client asks for a filter on a list, with a smooth change. How do you build it?

First make the filter work without motion. Then wrap the update of the list in a view transition, and give each row its own unique name. The rows that stay move to their new place, and the others fade out. If two visible elements share a name, the transition is skipped, so use the id of the item in it.

**Q.** During a demo, the animation is too fast to explain. What can you do without changing the code?

Open the Animations panel in the browser's developer tools and play at 25 or 10 percent. You can then point at the start, the curve and the end. This also helps you find an element that jumps.

**Q.** A toast message disappears after two seconds, and people miss it. What do you change?

Give people more time, and keep important messages on screen until they are closed. Pause the timer while the pointer or the focus is on the message. Errors that need an action do not belong in a message that disappears. Put them next to the problem.

```quiz
? Which easing suits a panel that enters the screen?
+ Ease out: fast start, soft landing
- Linear
- Ease in: slow start, abrupt end
! The panel responds immediately and then settles, which feels quick and calm.
? Why animate `transform` instead of `top`?
+ The browser does not have to recalculate the layout every frame
- `top` cannot be animated
- `transform` works without a duration
! Transform and opacity can usually be handled by the compositor, so the movement stays smooth.
? What are the four parts of a micro-interaction?
+ Trigger, rules, feedback, loops and modes
- Start, middle, end, repeat
- Hover, focus, press, release
! Feedback is the visible part. The trigger and the rules explain why it appears.
? What should happen when a user prefers reduced motion?
+ Large movement goes away, the information stays
- The page shows a warning
- Every colour becomes grey
! A short fade is fine. The meaning of the animation must stay available in another way.
```
