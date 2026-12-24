# Vue and Pinia: data on the screen
% Vue and Pinia explained: reactive data and stores
> Vue updates the page when data changes. To use it well, you need to know which data is reactive, where it lives and who may change it.

## Reactive values
In Vue you wrap a value, so that Vue can see when it changes. For a single value you use `ref`. In the script you read and write it through its value property. In the template Vue unwraps it for you.

```html
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRobotsStore } from '@/stores/robots'

const store = useRobotsStore()
const onlyDefect = ref(false)
const visible = computed(() =>
  onlyDefect.value ? store.robots.filter((r) => r.status === 'DEFECT') : store.robots)

onMounted(() => store.load())
</script>

<template>
  <label><input v-model="onlyDefect" type="checkbox"> Only defects</label>
  <p v-if="store.loading">Loading…</p>
  <p v-else-if="store.error" role="alert">{{ store.error }}</p>
  <p v-else-if="!visible.length">No robots found.</p>
  <ul v-else>
    <li v-for="robot in visible" :key="robot.id">{{ robot.name }}</li>
  </ul>
</template>
```

This component keeps one value of its own: whether the filter is on. The robots come from a store. The visible list is computed from those two. The template shows exactly one of four states: loading, failed, empty or filled.

## If you see this, it is
**`computed`?** That is a derived value. Vue calculates it again when something it uses has changed, and remembers the result in between.

**`watch`?** That is a side effect. Something has to happen when a value changes, such as loading other data. The rule of thumb: a new value is computed, an action is a watch.

**`v-model`?** That is a binding in two directions. Typing changes the value, and changing the value updates the field.

**`v-if` and `v-show`?** With if, the element is not in the page at all. With show, it is there but hidden. Use show for something that opens and closes often.

**A colon before an attribute, as in `:disabled`?** Then the value is code. Without the colon it is plain text.

**An at sign, as in `@submit.prevent`{at submit, prevent}?** That listens to an event. Prevent stops the page from reloading.

**`defineProps` and `defineEmits`?** Props come in from the parent, and events go out to it. A child does not change its props.

**A function that starts with "use"?** That is a composable, or a store. It bundles logic that several components need.

## The store
A Pinia store holds data that more than one screen needs. In the setup style, refs are the state, computed values are the getters, and functions are the actions.

```ts
export const useRobotsStore = defineStore('robots', () => {
  const robots = ref<Robot[]>([])
  const loading = ref(false)
  const error = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const { data } = await api.query({ query: ROBOTS })
      robots.value = data.robots
    } catch {
      error.value = 'The robots could not be loaded.'
    } finally {
      loading.value = false
    }
  }

  return { robots, loading, error, load }
})
```

The action switches loading on, tries to fetch the data, and always switches loading off again, whether it worked or not. That is what finally is for. Everything you return at the end is visible to components. If you forget to return something, the component gets undefined.

Not everything belongs in a store. Whether a menu is open is the business of one component. Keep it there.

## Routes
The router links an address to a view. With an import inside an arrow function, the browser downloads that view only when somebody opens it. That is called lazy loading.

A navigation guard runs before each change of page. It can send visitors without a session to the login page. It is a signpost, not a lock. The lock is in the API.

## Is this true?
**Q.** I write: const, between braces robots, equals use robots store. Now robots updates by itself. True?

No. By taking the value out of the store, you lose the connection. You keep the list of that moment. Use `store.robots`, or `storeToRefs` to take values out while keeping them reactive. Functions can be taken out without any problem.

**Q.** In the script I write `if (onlyDefect)`{if only defect}, without value. It is always true. Why?

You are testing the wrapper, not what is inside. An object is always true. In the script you need `onlyDefect.value`. Only the template unwraps it for you.

**Q.** The list uses the index as key. After deleting the first row, the open menu jumps to another robot. Why?

After the deletion, the second robot gets the index of the first. Vue thinks it is the same row and keeps its state. Use the id of the robot, and each row keeps its own menu.

**Q.** I load data inside a computed value with await. Is that a good place?

No. A computed value must return at once and change nothing. With await you get a promise instead of data. Load in an action, start it when the component is mounted or in a watch, and read the result with computed.

## Where does the change go?
**Q.** Show the serial number in the list. What do you change?

First check whether the query asks for it. In GraphQL you only receive what you request, so a missing field is undefined. Add it to the query, then to the type if you wrote that by hand, and then to the template.

**Q.** The same list with filter is needed on a second page. What do you do?

Make a component of the list, which receives robots as a prop and reports a click with an event. Put the filter logic in a composable if both pages need it. Do not copy the template, because the two copies will grow apart.

**Q.** After reporting a defect, the list still shows the old status. Where do you fix that?

In the store action that reports the defect. Let the mutation return the changed robot, and replace that robot in the list. Loading the whole list again also works, but costs an extra request.

```quiz
? You need a filtered list that follows the search text. What do you use?
+ `computed`
- `watch` with a second ref
- `onMounted`
! It is a derived value. With a watch you would have to keep two values in step.
? Why does destructuring a store break the updates?
+ You copy the current value and lose the reactive connection
- Pinia deletes the property
- A store may only be used in templates
! Use `storeToRefs` for state and getters. Actions can be destructured freely.
? What does a navigation guard protect?
+ The route in the browser, not the data in the API
- Every request to the API
- The database
! Somebody who calls the API directly never meets the router.
? What is `finally` good for in a load action?
+ Switching off "loading" after success and after failure
- Repeating the request
- Showing the error message
! Without it, a failed request can leave the page loading forever.
```
