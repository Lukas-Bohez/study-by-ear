# Components and variants
% Figma components, instances, variants and properties explained
> Draw a button once, use it a hundred times, and change all hundred with one click. That is a component, and variants keep the family together.

## The stamp and the prints
A **main component** is the stamp. An **instance** is a print of it. Change the stamp, and all prints change, even in other files. You recognise a component by its purple colour and its small diamonds: four diamonds for the main component, one open diamond for an instance.

Make one with Control Alt K, or Command Option K on a Mac. Then copy it, or drag it from the Assets panel.

Developers know this idea. A component in React or Vue is the same thought in code. But they are two different things. The component in Figma is a drawing, and the component in code really works. Give them the same name, and everybody understands each other.

## Overrides
A print may differ a little. In an instance you can change the text, the colour or a picture. Such a change is an **override**, and it survives when the main component changes. If you change the round corners of the stamp, your button still says Pay now.

What you cannot do is move things around or add something. For that, the main component has to change. Or you detach the instance. It then becomes an ordinary frame, and it never gets an update again. Detaching is sometimes needed, but often it is a sign that the component misses something.

## Variants
A button has states: normal, under the mouse, pressed, switched off. And sizes: small and large. And kinds: the most important one and a quiet one.

You could make sixteen loose components. It is better to combine them as **variants** in one set. Each variant has properties with values, such as size is small and state is hover. When you use the button, you choose from lists on the right.

## Not everything is a variant
If you make a variant for everything, the numbers explode. Three sizes, four states, three kinds, with and without an icon: that is already 72 buttons to maintain. So there are other **component properties**:

- **Boolean**: on or off. Is there an icon or not?
- **Text**: the words on the button.
- **Instance swap**: which icon is in it.

With a boolean for the icon, those 72 become 36. A rule: does it look different, then use a variant. Does only something appear, or change its words, then use another property.

## Slots
Sometimes a component is a box for something that you do not know yet. A dialog has a title and two buttons, but what is in the middle is different every time. Leave a place open for it. Designers call that a slot. The box stays the same, and the contents are free.

## When do you make one?
Not at the first button. Draw first, and see what comes back. As a rule, the third time that you copy something, it is time for a component. If you start with a perfect library, you build parts that nobody needs.

Start with the small ones, too: a button, a field, a label. Large parts are then made of small components. The change of a colour in the button travels to every dialog by itself.

## Say it out loud
**Q.** What is the difference between a main component and an instance?

The main component is the original, and instances are its copies. A change in the original reaches every copy, except for what you changed in that copy yourself.

**Q.** What is an override?

A change in one instance, such as another text or colour. It stays when the main component is updated.

**Q.** When do you use a variant, and when a boolean property?

A variant when the component looks different, such as another size or state. A boolean when one part is simply there or not, such as an icon.

**Q.** What happens when you detach an instance?

It becomes an ordinary frame without a link to the original. You can change everything, but it no longer gets updates.

**Q.** Is a Figma component the same as a React component?

It is the same idea, but not the same thing. In Figma it is a drawing with settings, in React it is code that works. Equal names and properties make the step between them small.

```quiz
? You change the colour of a main component. What happens to its instances?
+ They change too, unless the colour was overridden there
- Nothing
- They are deleted
! An override wins from the original.
? Which property is best for showing or hiding an icon?
+ A boolean
- A variant for every case
- A text property
! It halves the number of variants that you have to maintain.
? What is a drawback of detaching?
+ The copy never gets updates again
- The colours disappear
- The file becomes public
! It is an ordinary frame from then on.
? When is it a good moment to make a component?
+ When you copy the same thing for the third time
- Before you draw the first screen
- Only when the project is finished
! See first what really repeats.
```
