# Een pagina laten reageren
% Events en de DOM in JavaScript voor beginners
> Zoek een element, wacht tot er iets gebeurt, verander iets. Bijna alles wat op het web beweegt, bestaat uit deze drie stappen.

## De pagina als een boom
Als de browser je HTML heeft gelezen, bewaart hij de pagina als een boom in zijn geheugen. De body is de stam, en elk element is een tak met kleinere takken. Die boom heet de DOM. Verandert JavaScript de boom, dan volgt het scherm meteen.

## Drie stappen
```html
<p>Likes: <span id="count">0</span></p>
<button id="like">Like</button>
```
```js
const button = document.querySelector("#like");
const count = document.querySelector("#count");
let likes = 0;

button.addEventListener("click", () => {
  likes = likes + 1;
  count.textContent = likes;
});
```

Eerst zoeken we twee elementen. Je wijst ze aan zoals in CSS, hier met het hekje van een id. Dan zeggen we tegen de knop: als er iemand klikt, doe dit. En wat gebeurt er dan? Het getal gaat omhoog, en de tekst op de pagina wordt dat getal.

De functie loopt niet als de pagina laadt. Je geeft ze af, en de browser bewaart ze tot de klik.

## Verander de klasse, niet de stijl
```js
menu.classList.toggle("open");
```

Je kunt kleuren en maten veranderen vanuit JavaScript, maar dan woont je stijl op twee plaatsen. Beter zet je een klasse aan of uit, en laat je CSS beslissen hoe dat eruitziet. JavaScript zegt wat er aan de hand is. CSS zegt hoe het eruitziet.

## Een formulier zonder herladen
```js
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = form.elements.name.value.trim();
  if (!name) return;
  list.append(name);
});
```

Een formulier gaat normaal naar een nieuwe pagina. De tweede regel houdt dat tegen. Dan lezen we wat er getypt is, en knippen we de spaties eromheen weg. Blijft er niets over, dan stoppen we.

Luister naar het formulier en niet naar de knop. Dan werkt het ook voor wie op enter drukt.

## Iets vragen aan een server
```js
const response = await fetch("/api/books");
const books = await response.json();
```

Een antwoord van een server kost tijd. Het woord await zegt: ga verder als het er is. Ondertussen blijft de pagina werken. Denk altijd aan drie momenten: het laadt, het is gelukt, het is mislukt. Beginners bouwen alleen het middelste.

## Is dit waar?
**Q.** Mijn script zegt dat de knop null is. Wat ging er mis?

Het script vond hem niet. Of er zit een tikfout in de naam, of het script liep voor de knop bestond. Zet `defer`{die fur} op je script-tag, en het wacht op de hele pagina.

**Q.** Je toont tekst van een bezoeker met `innerHTML`{inner haa tee em el}. Is dat in orde?

Nee. De bezoeker kan er code in schrijven, en je pagina zou die uitvoeren. Gebruik `textContent`{tekst kontent}, en het blijft gewone tekst.

**Q.** Je herlaadt de pagina en de likes zijn weg. Is dat een fout?

Nee. Een variabele leeft zolang de pagina open is. Om iets te bewaren heb je een plek buiten de pagina nodig, zoals een server.

```quiz
? Welke drie stappen komen altijd terug?
+ Een element zoeken, luisteren, iets veranderen
- Laden, bewaren, sluiten
- Schrijven, wissen, herladen
! querySelector, addEventListener, en dan een verandering.
? Waarom luister je naar `submit` op het formulier?
+ Dan werkt de entertoets ook
- Het is sneller dan een klik
- Een knop heeft geen events
! Mensen versturen een formulier op meer dan één manier.
? Hoe toon je veilig wat een bezoeker typte?
+ `textContent`
- `innerHTML`
- `console.log`
! Het wordt nooit code.
? Wat doet `await`?
+ Het gaat verder als het antwoord er is
- Het bevriest de pagina
- Het probeert opnieuw na een fout
! De rest van de pagina blijft werken.
```
