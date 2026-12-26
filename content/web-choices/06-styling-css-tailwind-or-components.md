# Plain CSS, Tailwind, or a component kit
% Plain CSS vs Tailwind vs UI kits: styling without a mess
> Everyone agrees a site should look cohesive and stay easy to change. Teams simply disagree on whether styles belong in separate CSS files, utility classes, or ready-made components.

## Modern plain CSS
If you last wrote CSS ten years ago, you would barely recognise it today. Modern CSS ships custom properties for design tokens, Flexbox and Grid for effortless layouts, container queries, `:has()`, and native nesting—all built straight into the browser.

Writing semantic classes like `.project-card` with CSS variables keeps your HTML clean and readable, and lets a single change in one stylesheet restyle the entire site, including dark mode.

The weakness of plain CSS on large teams is discipline. Without clear naming rules, stylesheets grow append-only because nobody feels brave enough to delete an old rule that might still affect some forgotten page.

## Utility-first CSS with Tailwind
Tailwind flips the model. Instead of inventing class names in a separate file, you compose small single-purpose utilities directly on your HTML elements: padding, flexbox, gap, border, and colour tokens.

```html
<button class="inline-flex items-center gap-2 rounded-lg border-2 px-4 py-2 font-bold">
  Save changes
</button>
```

You stop wasting time naming wrapper divs, you never accidentally break another page when editing a button, and unused utilities are stripped out automatically at build time.

The trade-off is noisy HTML if you repeat long utility strings everywhere instead of extracting reusable components, plus a build step and a short period of memorising utility names.

## Pre-built component kits
Component libraries and accessible primitives—such as Radix, Headless UI, Material, or shadcn—solve the parts of UI that are deceptively hard to get right: dialogs, focus traps, date pickers, keyboard navigation, and screen-reader announcements.

Using a styled kit gets an internal admin panel shipped in half the time, though every app built with the same default theme risks looking identical unless you customise its tokens.

Headless kits offer a clever middle ground: they give you bulletproof keyboard accessibility and state logic, while leaving every pixel of visual styling to your own CSS or Tailwind.

## If the teacher asks
**Q.** What problem does utility-first CSS like Tailwind try to solve?

It removes the need to invent and maintain thousands of custom class names, keeps styles right next to the markup they affect, and prevents edits on one component from accidentally breaking unrelated pages.

**Q.** Why do teams still choose plain CSS with custom properties for many sites?

Modern CSS needs no build step, keeps HTML clean, makes site-wide theme switches effortless with CSS variables, and gives full access to native features like Grid, animations, and cascade layers.

**Q.** What is the advantage of a headless UI component library?

It handles the tricky accessibility behaviour—like focus trapping, Escape handling, and ARIA attributes—without locking you into someone else's visual design.

```quiz
? What is the biggest hidden risk of growing a plain CSS codebase on a large team without conventions?
+ Dead or overlapping rules pile up because people are afraid to delete them
- Browsers stop loading stylesheets larger than ten kilobytes
- CSS variables cannot change in dark mode
! Append-only CSS is why teams adopt scoped styles, naming conventions, or utilities.
? What does a headless UI library provide?
+ Accessibility behaviour and keyboard interactions with no forced visual styling
- A server-side database driver
- Automatic image compression on upload
! You bring your own visual brand while inheriting tested accessibility.
? How do you avoid unreadable walls of utility classes when using Tailwind?
+ Extract repeated patterns into reusable components or design tokens
- Inline every style with JavaScript timers instead
- Put all pages into a single table layout
! Components keep utility strings in one place so changes stay effortless.
```
