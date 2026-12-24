# CSS, het uiterlijk
% CSS leren vanaf nul: regels, vakken en layout
> Een stijlregel heeft maar twee helften: wat bedoel je, en hoe moet het eruitzien. De rest is weten hoe vakken zich gedragen.

## Wijzen en zeggen
```css
p {
  color: #333;
  line-height: 1.6;
}
.card {
  background: white;
}
```

Voor de accolades wijs je iets aan. Dat is de selector. Tussen de accolades zeg je wat je wilt, regel per regel: een eigenschap, een dubbelpunt, een waarde. De eerste regel is voor alle alinea's. De tweede begint met een punt, dus die is voor alles met de klasse card.

In de praktijk gebruik je bijna altijd klassen. Ze zeggen wat je bedoelt, en ze gaan niet stuk als je een element vervangt.

## Alles is een vak
Elk element is een rechthoek, zelfs een ronde knop. Van binnen naar buiten zijn er vier lagen. Eerst de inhoud. Dan de padding, dat is ruimte in het vak. Dan de rand. Dan de margin, dat is ruimte buiten het vak.

Denk aan een schilderij aan een muur. De padding is de witte rand rond het beeld, de border is de lijst, en de margin is de afstand tot het volgende schilderij.

## Naast elkaar
Alinea's en koppen staan vanzelf onder elkaar. Wil je dingen naast elkaar, zeg dat dan aan hun ouder.
```css
.menu {
  display: flex;
  gap: 1rem;
  align-items: center;
}
```

De kinderen van het menu staan nu op een rij, met ruimte ertussen, en in de hoogte gecentreerd. Op de kinderen zelf schreef je niets. Dat is het grote idee: layout hoort bij de ouder.

Voor rijen en kolommen samen gebruik je grid. Voor één rij of één kolom gebruik je flex.

## Maten die meegroeien
Een pixel is altijd even groot. De eenheid `rem`{rem} is gebaseerd op de tekstgrootte die de bezoeker koos. Wie grotere letters nodig heeft, krijgt dus een pagina die meegroeit. Gebruik ze voor tekst en voor ruimte.

## Op een telefoon
```css
.cards { display: grid; gap: 1rem; }

@media (min-width: 40rem) {
  .cards { grid-template-columns: 1fr 1fr; }
}
```

Schrijf eerst de versie voor de telefoon: één kolom, en daarvoor is geen extra regel nodig. Voeg dan een voorwaarde toe. Als er genoeg plaats is, zijn er twee kolommen.

## Als je regel niets doet
Het overkomt iedereen, elke dag. Druk op F12, kies het pijltje linksboven, en klik op het element. Je ziet nu alle regels die ervoor gelden.

- Staat je regel niet in de lijst? Dan wijst je selector iets anders aan.
- Is hij doorstreept? Dan wint een andere regel.
- Staat er een waarschuwing naast? Dan maakte je een tikfout.

## Is dit waar?
**Q.** Twee regels met een klasse zeggen iets anders over hetzelfde element. Welke wint?

Die het laatst in het bestand staat. Alleen als een van de selectors preciezer is, wint die, waar hij ook staat.

**Q.** Ik wil meer ruimte tussen de tekst en de rand van mijn knop. Margin of padding?

Padding. Die ruimte zit in het vak. Margin zou de buren wegduwen.

```quiz
? Wat betekent de punt in `.card`{kaard, met een punt}?
+ Hij wijst een klasse aan
- Het is commentaar
- Hij wijst een id aan
! Een id krijgt een hekje.
? Je wilt drie knoppen naast elkaar. Waar schrijf je `display: flex`?
+ Op hun ouder
- Op elke knop
- Op de eerste knop
! Layout hoort bij de ouder.
? Welke ruimte ligt buiten de rand?
+ De margin
- De padding
- De inhoud
! Het is de afstand tot het volgende schilderij.
? Je regel is doorstreept in de ontwikkelhulpmiddelen. Wat betekent dat?
+ Een andere regel wint
- Het bestand is niet gevonden
- De browser is te oud
! De winnaar staat hoger in dezelfde lijst.
```
