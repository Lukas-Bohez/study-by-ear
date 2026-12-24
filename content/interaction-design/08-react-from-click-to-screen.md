# React: from click to screen
% React explained: state, rendering and hooks
> React turns data into a screen, and does it again when the data changes. Follow one click through a component and the rest of React becomes much easier.

## A component is a function
A React component is a function that returns what the screen should look like. You describe the result, and React works out which parts of the page have to change.

```jsx
function Goal({ title, done, onToggle }) {
  return (
    <li className={done ? 'goal done' : 'goal'}>
      <label>
        <input type="checkbox" checked={done} onChange={onToggle} />
        {title}
      </label>
    </li>
  )
}
```

This component receives three things from its parent: a title, whether it is done, and a function to call. It owns no data itself. That makes it easy to reuse and easy to test.

## State lives in the parent
```jsx
function GoalList() {
  const [goals, setGoals] = useState(startGoals)
  const doneCount = goals.filter((goal) => goal.done).length

  function toggle(id) {
    setGoals((current) => current.map((goal) =>
      goal.id === id ? { ...goal, done: !goal.done } : goal))
  }

  return (
    <>
      <p>{doneCount} of {goals.length} done</p>
      <ul>
        {goals.map((goal) =>
          <Goal key={goal.id} {...goal} onToggle={() => toggle(goal.id)} />)}
      </ul>
    </>
  )
}
```

Now follow the click. The user ticks a box. The input calls on toggle, which is a function of the parent. The parent makes a new list, in which one goal is changed. React stores that list and calls the component again. The count is calculated again, and the screen shows the difference. Data goes down as props, and events go up as function calls.

Notice what is not stored. The number of finished goals is calculated from the list. If you kept it in its own state, you would have to update two things and one day forget one.

## If you see this, it is
**`useState`?** That is memory for a component. It gives you the current value, and a function to replace it.

**`props`?** That is the input of a component. You read props, you never change them.

**`key` in a list?** That is the identity of an item. React uses it to see which row was added, moved or removed. Use an id from your data. The position in the list is a poor key when rows can move.

**`useEffect`?** That connects a component to something outside React, such as a timer, a subscription or the title of the page. The function it returns cleans up.

**`useRef`?** That holds a value that does not affect the screen, or a reference to an element, for example to set the focus.

**`children`?** That is whatever stands between the opening and closing tag of a component. A card can wrap any content without knowing what it is.

**A function that starts with `use`?** That is a hook. Call hooks at the top level of a component or another hook, never inside a condition or a loop. React recognises them by their order.

## Forms
In a controlled input, the value comes from state, and every keystroke updates that state. React always knows what is in the field. Validate when the user leaves the field or submits, and show the message at the field itself.

Always stop the default behaviour of the form with `preventDefault()` if you handle it in JavaScript. Otherwise the browser reloads the page, and your state is gone.

## Is this true?
**Q.** I change the array with push and then call the setter with the same array. The screen does not update. Why?

React compares the old and the new value. It is the same array, so React sees no change. Make a new array, with the old items and the new one. The same is true for objects.

**Q.** Right after setting a state, I log it and I still see the old value. Is it broken?

No. The setter asks for a new render. The variable in the running function keeps its old value until the next render. If the new state depends on the old one, pass a function to the setter, as in the example.

**Q.** I need a full name from a first and a last name, so I use an effect that updates a third state. Is that right?

It works, but it is a detour. The component renders twice, and there is more to go wrong. Calculate the full name during the render, in an ordinary variable. An effect is for things outside React.

## Where does the change go?
**Q.** The client wants to filter the goals on "open" and "done". Where do you add that?

Add one state to the list component with the chosen filter. Calculate the visible goals from the full list and the filter. Do not store the filtered list, because then you would have two versions of the truth. Give the filter buttons a pressed state, so that everyone knows which one is active.

**Q.** Two components on different sides of the page need the same goals. What do you do?

Move the state up to the nearest parent they share, and pass it down. If you have to pass it through many layers, use context or a small store. Do not copy the data into both components.

**Q.** The app must remember the goals after a reload. Which steps do you take?

Read the saved goals once when the state is created, by giving a function to use state. Write them to local storage when they change. Handle the case where the stored text is damaged, by falling back to the default list. And do not store anything secret there, because every script on the page can read it.

```quiz
? A child component must change data that lives in the parent. How?
+ It calls a function that it received as a prop
- It assigns a new value to the prop
- It calls the parent's setter by importing it
! Data flows down, events flow up. The owner of the state decides how it changes.
? Why does `goals.push(goal); setGoals(goals)` not update the screen?
+ It is still the same array, so React sees no change
- `push` does not work in React
- A setter only accepts a function
! Create a new array, so that the comparison finds a difference.
? Where do you calculate the number of finished goals?
+ During the render, from the list
- In an effect that updates a second state
- In the child component
! Derived values do not need their own state. They can then never be out of date.
? What is a good key for a row?
+ The id from the data
- The index in the array
- A random number at every render
! A stable identity lets React keep the right state with the right row.
```
