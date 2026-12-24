# JavaScript, de eerste stappen
% JavaScript leren vanaf nul: waarden, variabelen en if
> Een programma onthoudt dingen, vergelijkt ze en kiest. Met die drie kun je al iets schrijven dat meedenkt.

## Een plek om te spelen
Je hebt niets nodig om te beginnen. Druk op F12 in je browser en kies het tabblad Console. Typ twee plus drie, druk op enter, en je krijgt vijf. Elke regel uit deze les werkt daar.

## Soorten waarden
Er zijn drie soorten die je de hele dag gebruikt. Een getal, zoals 42. Een stuk tekst, dat altijd tussen aanhalingstekens staat, en dat een string heet. En een boolean, die alleen waar of niet waar is.

De soort is belangrijk. Twee getallen met een plus worden opgeteld. Twee teksten met een plus worden aan elkaar geplakt.
```js
5 + 5       // 10
"5" + "5"   // "55"
```

Wat een bezoeker in een veld typt, is altijd tekst, ook als het eruitziet als een getal. Onthoud dat, want het is de eerste fout die iedereen maakt.

## Onthouden
Een variabele is een naam voor een waarde. Je maakt er een met `const`{konst} of met `let`{let}.
```js
const price = 12;
let amount = 1;
amount = amount + 1;
```

Het eerste woord betekent dat de naam deze waarde altijd houdt. Het tweede betekent dat ze mag veranderen. Begin met het eerste. Verander het pas als je merkt dat het moet. Wie je code leest, weet dan wat beweegt en wat niet.

Kijk naar de laatste regel. Op school zou dat onzin zijn. Hier betekent het gelijkheidsteken niet is gelijk aan. Het betekent wordt. Het aantal wordt het aantal plus één.

## Tekst met een gat erin
```js
const name = "Noor";
const hello = `Hello ${name}, you pay ${price * amount} euros.`;
```

Tussen twee backticks kun je gaten laten in een tekst. Een dollarteken en accolades maken het gat, en de waarde komt erin. Dat leest veel beter dan een rij plustekens.

## Kiezen
```js
if (amount === 0) {
  console.log("Your basket is empty.");
} else if (amount > 10) {
  console.log("That is a lot!");
} else {
  console.log("Thank you.");
}
```

Lees het als een zin. Als het aantal nul is, zeg dit. Anders, als het meer dan tien is, zeg dat. In alle andere gevallen, zeg dank je. Er gebeurt er maar één van de drie, en de eerste die waar is, wint.

Vergelijken doe je met drie gelijkheidstekens. Eén teken geeft een waarde, drie tekens stellen een vraag.

## Zie je dit, dan is het
**`&&`{twee en-tekens}?** Beide kanten moeten waar zijn.

**`||`{twee verticale strepen}?** Eén van de twee is genoeg.

**`!`{een uitroepteken} voor iets?** Het omgekeerde. Waar wordt niet waar.

**`undefined`{undefined}?** Hier staat nog niets. Meestal maakte je een tikfout in een naam.

**`console.log()`{console log}?** Toon mij deze waarde. Het is de lamp waarmee je in je programma kijkt.

## Is dit waar?
**Q.** Een rode melding betekent dat je iets hebt stukgemaakt. Waar?

Nee. Het is hulp. Er staat wat er misging en in welke regel. Lees de eerste zin traag voor je iets verandert.

**Q.** In een veld staat 5, en je telt er 1 bij op. Je krijgt 51. Wat is er gebeurd?

Het veld gaf je tekst, dus de twee werden aan elkaar geplakt. Zet er eerst `Number()`{number} rond, en je krijgt zes.

```quiz
? Wat is `"2" + "2"`{de tekst twee plus de tekst twee}?
+ `"22"`
- `4`
- Een fout
! Teksten worden aan elkaar geplakt.
? Wanneer gebruik je `const`?
+ Als de naam zijn waarde houdt
- Alleen voor getallen
- Als de waarde vaak verandert
! Begin met const, en ga naar let als het moet.
? Wat doet één gelijkheidsteken?
+ Het geeft een waarde
- Het vergelijkt
- Het sluit de regel af
! Vergelijken doe je met drie.
? Hoeveel delen worden uitgevoerd in een `if` met een `else if` en een `else`?
+ Eén
- Alle drie
- Elk deel dat waar is
! De eerste die waar is wint, en de rest wordt overgeslagen.
```
