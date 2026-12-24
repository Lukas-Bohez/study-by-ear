# Grafieken die mensen kunnen lezen
% Datavisualisatie: grafieken die mensen kunnen lezen
> Een grafiek is een antwoord op een vraag. In deze les kies je een vorm die bij de vraag past, teken je die met SVG, en zorg je dat iedereen de cijfers krijgt.

## Eerst de vraag, dan de grafiek
Begin met de zin die je lezer achteraf moet kunnen zeggen. "Ik studeerde deze week meer dan vorige week." Die zin vergelijkt twee hoeveelheden, dus je hebt staven nodig. "Mijn punten stijgen sinds oktober." Die zin volgt de tijd, dus je hebt een lijn nodig.

- Hoeveelheden vergelijken: staven, vanaf nul.
- Een verandering in de tijd tonen: een lijn, of staven als er maar enkele momenten zijn.
- Een deel van een geheel tonen: één gestapelde staaf, of een taart met twee of drie stukken.
- Een verband tussen twee waarden tonen: een spreidingsdiagram.
- Eén getal tonen: toon het getal. Daar heb je geen grafiek voor nodig.

Mensen vergelijken lengtes heel goed, en hoeken en oppervlaktes slecht. Daarom wint een staafdiagram van een taartdiagram zodra er meer dan enkele delen zijn.

## SVG in vijf minuten
SVG beschrijft een tekening met vormen. Elke vorm is een element, net zoals in HTML. Je kunt er een stijl aan geven met CSS en het laten reageren op een klik.

```html
<svg viewBox="0 0 100 60" role="img" aria-labelledby="hours-title">
  <title id="hours-title">Study hours: Monday 2, Tuesday 4, Wednesday 3</title>
  <rect x="5"  y="40" width="20" height="20" />
  <rect x="40" y="20" width="20" height="40" />
  <rect x="75" y="30" width="20" height="30" />
</svg>
```

De viewBox geeft de tekening haar eigen coördinaten, hier 100 breed en 60 hoog. De tekening past zich aan elke grootte aan, want dit zijn geen pixels op het scherm.

Kijk nu naar de staven. In SVG staat nul bovenaan, en y groeit naar beneden. Een hoge staaf begint dus hoger, en zijn y is kleiner. De tweede staaf is 40 hoog in een tekening van 60, dus hij begint op 20. De formule is: y is de totale hoogte min de hoogte van de staaf.

## Van gegevens naar pixels
Je gegevens hebben uren, en je tekening heeft eenheden. Een schaal vertaalt het ene naar het andere. Deel de waarde door de grootste waarde, en vermenigvuldig met de beschikbare hoogte.

```js
const max = Math.max(...hours)
const height = (value) => (value / max) * 60
const y = (value) => 60 - height(value)
```

Vier uur is het maximum, dus die waarde krijgt de volledige hoogte. Twee uur krijgt de helft. Zijn er helemaal geen gegevens, dan is het maximum geen gewoon getal en gaat de grafiek stuk. Controleer dus eerst op een lege lijst, en toon dan een bericht.

## Zie je dit, dan is het
**`viewBox`?** Dat is het coördinatenstelsel van de tekening: de linkerrand, de bovenrand, de breedte en de hoogte. Zonder dit schaalt een SVG niet goed.

**Een `path` met een lange tekst die met M begint?** Dat is een vrije vorm. M verplaatst de pen, L tekent een lijn, C tekent een kromme en Z sluit de vorm. Hoofdletters gebruiken absolute posities, en kleine letters zijn relatief tegenover het huidige punt.

**`stroke-dasharray`{stroke dash array} op een cirkel?** Dat is vaak een voortgangsring. De streep is even lang als de cirkel, en een verschuiving verbergt een deel ervan. De omtrek is twee keer pi keer de straal.

**`currentColor`?** Dat is de tekstkleur van het element eromheen. Een icoon met deze waarde verandert mee met zijn knop.

## Grafieken voor iedereen
Geef de SVG de rol "img" en een titel die de hoofdboodschap vertelt. Zet bij een grafiek met veel waarden dezelfde gegevens in een tabel eronder, of achter een knop. Dat helpt ook mensen die de grafiek zien, maar het exacte getal nodig hebben.

Laat kleur de betekenis niet alleen dragen. Zet labels naast de lijnen, of gebruik een ander streepjespatroon. Zulke labels lees je ook sneller dan een legende, want het oog hoeft niet heen en weer te gaan.

## Klopt dit?
**Q.** De as van mijn staafdiagram begint bij vijftig, zodat je het verschil beter ziet. Is dat goed?

Nee. De lengte van een staaf is de boodschap. Begint de as bij vijftig, dan lijkt een staaf voor zestig twee keer zo lang als een staaf voor vijfenvijftig. Staven beginnen bij nul. Voor een lijndiagram mag je een ander begin kiezen, want mensen lezen de helling. Maak de as dan wel duidelijk.

**Q.** Diepte toevoegen maakt een grafiek professioneler. Klopt dat?

Het maakt ze moeilijker te lezen. Door het perspectief lijken de voorste delen groter. Elke lijn die geen gegevens toont, leidt af van de lijnen die dat wel doen.

**Q.** Een SVG is altijd beter dan een PNG. Klopt dat?

Voor iconen, logo's en grafieken bijna altijd. Hij blijft scherp en hij is klein. Voor een foto gebruik je een formaat zoals WebP of AVIF, want een foto bestaat niet uit vormen.

## Waar hoort de wijziging?
**Q.** De klant wil de grafiek laten wisselen tussen week en semester. Wat verandert er in de code?

Alleen de gegevens die de grafiek binnengaan, en haar beschrijving. Hou één grafiekcomponent die waarden en labels krijgt. Een knop beslist welke reeks hij krijgt. Werk ook het tekstalternatief bij, anders beschrijft een schermlezer nog altijd de week.

**Q.** Voeg een lijn toe op de grens om te slagen. Waar bereken je de plaats?

Met dezelfde schaal als de staven. Stuur de grens door de y-functie en teken een lijn op die hoogte. Bereken je ze apart, dan staat de lijn verkeerd zodra het maximum verandert. Zorg ook dat het maximum minstens zo hoog is als de grens.

**Q.** Op een telefoon overlappen de labels onder de staven. Wat zijn je opties?

Verkort ze, bijvoorbeeld tot de eerste letters van de dag. Toon alleen elk tweede label. Of leg de grafiek op haar zij, zodat de labels naast horizontale staven staan. Draai tekst niet 90 graden, want niemand leest graag met een scheef hoofd.

```quiz
? Een staafdiagram moet bij nul beginnen. Waarom?
+ De lengte van de staaf stelt de hoeveelheid voor
- SVG ondersteunt geen andere waarden
- Een lijndiagram heeft dezelfde as nodig
! Snij je het begin weg, dan klopt de verhouding tussen de lengtes niet meer met die tussen de hoeveelheden.
? In SVG is een tekening 60 hoog en een staaf 45 hoog. Wat is zijn y?
+ 15
- 45
- 60
! Nul staat bovenaan. De staaf begint bij de totale hoogte min zijn eigen hoogte.
? Welke grafiek past bij "mijn punten stijgen sinds oktober"?
+ Een lijndiagram
- Een taartdiagram
- Eén getal
! De zin gaat over een verandering in de tijd, en een lijn toont de helling.
? Wat doet `currentColor` in een icoon?
+ Het gebruikt de tekstkleur van het element eromheen
- Het neemt de meest gebruikte kleur op de pagina
- Het houdt het icoon zwart
! Het icoon volgt dan hovertoestanden en thema's zonder extra regels.
```
