# Charts people can read
% Data visualisation: charts that people can read
> A chart is an answer to a question. In this lesson you choose a form that fits the question, draw it with SVG, and make sure everyone can get the numbers.

## First the question, then the chart
Start with the sentence your reader should be able to say afterwards. "I studied more this week than last week." That sentence compares two amounts, so you need bars. "My scores have been rising since October." That sentence follows time, so you need a line.

- Compare amounts: bars, starting at zero.
- Show a change over time: a line, or bars if there are only a few moments.
- Show a part of a whole: one stacked bar, or a pie with two or three slices.
- Show a relation between two values: a scatter plot.
- Show a single number: show the number. It does not need a chart.

People compare lengths very well, and angles and areas badly. That is why a bar chart beats a pie chart as soon as there are more than a few parts.

## SVG in five minutes
SVG describes a drawing with shapes. Each shape is an element, just like in HTML. You can style it with CSS and make it react to a click.

```html
<svg viewBox="0 0 100 60" role="img" aria-labelledby="hours-title">
  <title id="hours-title">Study hours: Monday 2, Tuesday 4, Wednesday 3</title>
  <rect x="5"  y="40" width="20" height="20" />
  <rect x="40" y="20" width="20" height="40" />
  <rect x="75" y="30" width="20" height="30" />
</svg>
```

The view box gives the drawing its own coordinate system, here 100 wide and 60 high. The drawing scales to any size, because these are not pixels on the screen.

Now look at the bars. In SVG, zero is at the top, and y grows downwards. A tall bar therefore starts higher up, so its y is smaller. The second bar is 40 high in a drawing of 60, so it starts at 20. The formula is: y equals the total height minus the height of the bar.

## From data to pixels
Your data has hours, and your drawing has units. A scale translates one into the other. Divide the value by the largest value, and multiply by the available height.

```js
const max = Math.max(...hours)
const height = (value) => (value / max) * 60
const y = (value) => 60 - height(value)
```

Four hours is the maximum, so it gets the full height. Two hours gets half. If there is no data at all, the maximum is not a normal number and the chart breaks. So first check for an empty list, and show a message instead.

## If you see this, it is
**`viewBox`?** That is the coordinate system of the drawing: the left edge, the top edge, the width and the height. Without it, an SVG does not scale properly.

**A `path` with a long string that starts with M?** That is a free form. M moves the pen, L draws a line, C draws a curve and Z closes the shape. Capital letters use absolute positions, and small letters are relative to the current point.

**`stroke-dasharray`{stroke dash array} on a circle?** That is often a progress ring. The dash is as long as the circle, and an offset hides part of it. The circumference is two times pi times the radius.

**`currentColor`?** That is the text colour of the surrounding element. An icon with this value changes along with its button.

## Charts for everyone
Give the SVG the role "img" and a title that tells the main message. For a chart with many values, put the same data in a table below it, or behind a button. That also helps people who can see the chart, but need the exact number.

Do not let colour carry the meaning alone. Put labels next to the lines, or use a different dash pattern. Direct labels are also faster to read than a legend, because the eye does not have to travel back and forth.

## Is this true?
**Q.** The axis of my bar chart starts at fifty, so that the difference is easier to see. Is that fine?

No. The length of a bar is the message. If the axis starts at fifty, a bar for sixty looks twice as long as a bar for fifty five. Bars start at zero. For a line chart you may choose another start, because people read the slope. Then make the axis clear.

**Q.** Adding depth makes a chart look more professional. True?

It makes it harder to read. Perspective makes the front parts look larger. Every line that shows no data distracts from the lines that do.

**Q.** An SVG is always better than a PNG. True?

For icons, logos and charts, almost always. It stays sharp and it is small. For a photo you use a format such as WebP or AVIF, because a photo is not made of shapes.

## Where does the change go?
**Q.** The client wants to switch the chart between week and semester. What changes in the code?

Only the data that goes into the chart, and its description. Keep one chart component that receives values and labels. A button decides which set it gets. Update the text alternative as well, or a screen reader will still describe the week.

**Q.** Add a line at the pass mark. Where do you calculate its position?

With the same scale as the bars. Put the pass mark through the y function and draw a line at that height. If you calculate it separately, the line will be wrong as soon as the maximum changes. Also make sure the maximum is at least as high as the pass mark.

**Q.** On a phone, the labels under the bars overlap. What are your options?

Shorten them, for example to the first letters of the day. Show only every second label. Or turn the chart on its side, so that the labels stand next to horizontal bars. Do not rotate text by 90 degrees, because nobody reads comfortably with their head tilted.

```quiz
? A bar chart must start at zero. Why?
+ The length of the bar represents the amount
- SVG does not support other values
- A line chart needs the same axis
! Cut off the start, and the ratio between the lengths no longer matches the ratio between the amounts.
? In SVG, a drawing is 60 high and a bar is 45 high. What is its y?
+ 15
- 45
- 60
! Zero is at the top. The bar starts at the total height minus its own height.
? Which chart fits "scores have been rising since October"?
+ A line chart
- A pie chart
- A single number
! The sentence is about a change over time, and a line shows the slope.
? What does `currentColor` do in an icon?
+ It uses the text colour of the element around it
- It takes the most used colour on the page
- It keeps the icon black
! The icon then follows hover states and themes without extra rules.
```
