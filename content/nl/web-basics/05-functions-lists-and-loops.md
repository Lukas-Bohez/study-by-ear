# Functies, lijsten en lussen
% Functies, arrays en lussen in JavaScript voor beginners
> Geef een stuk werk een naam, zet dingen op een rij, en doe iets met elk ervan. Dat is wat de meeste programma's doen, het grootste deel van de tijd.

## Een recept met een naam
Een functie is een recept. Je schrijft het één keer, en daarna roep je alleen nog de naam.
```js
function withTax(price) {
  return price * 1.21;
}

withTax(100);  // 121
withTax(50);   // 60.5
```

Wat tussen de ronde haakjes staat, is het ingrediënt. In het recept noemen we het price, en pas als je de functie oproept, krijgt het een waarde. Het woord return geeft het resultaat door. Na dat woord stopt de functie.

Een goede functie doet één ding, en haar naam zegt welk. Heb je het woord en nodig in de naam, dan heb je waarschijnlijk twee functies.

## Dingen op een rij
```js
const fruits = ["apple", "pear", "plum"];
fruits[0];        // "apple"
fruits.length;    // 3
fruits.push("fig");
```

Een lijst staat tussen vierkante haken. Zo'n lijst heet een array. Tellen begint bij nul, dus het eerste ding heeft nummer nul en het laatste heeft de lengte min één. Dat voelt een week lang vreemd, en daarna nooit meer.

## Dingen met eigenschappen
```js
const book = { title: "Dune", pages: 612, read: false };
book.title;   // "Dune"
```

Tussen accolades beschrijf je één ding met verschillende eigenschappen. Dat is een object. Met een punt vraag je er een op. Een lijst van objecten kom je het vaakst tegen: producten, berichten, spelers.

## Eén voor één
```js
for (const book of books) {
  console.log(book.title);
}
```

Dit is een lus. Lees ze als: voor elk boek in de boeken, toon de titel. Met drie boeken loopt ze drie keer, met duizend boeken duizend keer, en je code blijft dezelfde.

## Drie vrienden
Op elke lijst bestaan een paar functies die de lus voor jou doen. Je zegt hun wat er met één ding moet gebeuren.
```js
books.filter((book) => book.read);     // only the ones you read
books.map((book) => book.title);       // a list of titles
books.find((book) => book.pages > 600) // the first thick one
```

- `filter`{filter} houdt wat de test doorstaat.
- `map`{mep} maakt van elk ding iets nieuws.
- `find`{faind} geeft het eerste dat past.

De pijl is een korte manier om een functie te schrijven. Links het ingrediënt, rechts het resultaat. Lees het als: geef mij een boek, en ik geef de titel terug.

## Is dit waar?
**Q.** Een functie zonder return is nutteloos. Waar?

Nee. Ze kan ook iets doen, zoals een melding tonen. Maar verwacht er dan geen antwoord van, want je krijgt undefined.

**Q.** Een lijst heeft vier dingen. Welk nummer heeft het laatste?

Drie, want tellen begint bij nul.

**Q.** `filter`{Filter} haalt dingen uit je lijst weg. Waar?

Nee. Je krijgt een nieuwe lijst, en de oude blijft zoals ze was. Dat is prettig, want er verandert niets achter je rug.

## Waar komt de wijziging?
**Q.** Het btw-tarief staat op zeven plaatsen, en het verandert. Wat doe je?

Je maakt één functie, of één const, en gebruikt die zeven keer. De volgende keer verander je maar één regel. Doe dat zodra je iets voor de tweede keer kopieert.

```quiz
? Wat doet `return`?
+ Het geeft het resultaat door en stopt de functie
- Het start de functie opnieuw
- Het toont iets op het scherm
! Wat eronder staat, wordt niet meer uitgevoerd.
? Wat is `fruits[1]` in `["apple", "pear", "plum"]`?
+ `"pear"`
- `"apple"`
- `"plum"`
! Nul is het eerste, dus één is het tweede.
? Je wilt een lijst met alleen de namen van alle spelers. Wat gebruik je?
+ `map`
- `filter`
- `find`
! Elke speler wordt een naam, dus de lijst houdt haar lengte.
? Hoe beschrijf je één product met een naam en een prijs?
+ Met een object
- Met een lus
- Met een string
! Een object bevat eigenschappen die bij elkaar horen.
```
