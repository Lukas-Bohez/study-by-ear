# Het verschil tussen twee dingen
% Vragen over UX en UI: 16 verschillen uitgelegd
> Ontwerpers gebruiken veel woorden die op elkaar lijken. Hier zijn zestien paren, telkens met één duidelijk verschil en een voorbeeld. Daarna kun je je keuzes verdedigen.

## Hoe je antwoordt
Een leerkracht wil geen definitie uit een boek. Zeg wat de twee gemeen hebben, noem het ene verschil, en wijs een plek aan in je eigen ontwerp. Probeer het hardop voor je verder luistert.

## Eerst de mens
**Q.** Wat is het verschil tussen gebruikerservaring en gebruikersinterface?

De interface is wat je ziet en aanraakt: de knoppen, de tekst en de kleuren. De ervaring is alles eromheen: ging het vlot, werkte het, kom je terug? Een mooi formulier met twintig overbodige vragen heeft een goede interface en een slechte ervaring.

**Q.** Wat is het verschil tussen een wireframe en een prototype?

Allebei tonen ze een ontwerp voor het gebouwd is. Een wireframe is een eenvoudige tekening van wat waar komt. Een prototype reageert als je klikt, zodat iemand er een taak mee kan doen. Een wireframe bespreek je, en een prototype test je.

**Q.** Wat is het verschil tussen een interview en een gebruikerstest?

In een interview luister je naar wat mensen vertellen over hun werk en hun problemen. In een gebruikerstest kijk je wat ze doen met je ontwerp. Je hebt allebei nodig, want mensen doen vaak iets anders dan ze zeggen.

## Wat je ziet
**Q.** Wat is het verschil tussen padding en margin?

Allebei zijn het lege ruimte rond iets. Padding zit binnen de rand, en krijgt de achtergrondkleur van het element. Margin zit erbuiten, en houdt de buren op afstand. Padding is de voering van je jas, en margin de ruimte tot de volgende persoon.

**Q.** Wat is het verschil tussen een maat in pixels en een maat in rem?

Een maat in pixels blijft gelijk als iemand in de browser grotere tekst kiest. Een maat in rem groeit mee, want ze rekent vanaf die basisgrootte van de tekst. Gebruik voor tekst dus rem.

**Q.** Wat is het verschil tussen een staafdiagram en een lijndiagram?

Staven vergelijken aparte dingen, zoals de punten van vijf vakken. Een lijn toont hoe één ding verandert in de tijd. De lijn tussen twee punten laat denken dat er iets tussen ligt, dus gebruik ze niet voor aparte vakken.

## Voor iedereen
**Q.** Wat is het verschil tussen een knop en een link?

Een link brengt je ergens heen, en een knop doet iets. Daarom kun je een link openen in een nieuw tabblad. Bewaren is een knop, en naar je profiel gaan is een link, hoe ze er ook uitzien.

**Q.** Wat is het verschil tussen een label en een placeholder?

Allebei zeggen ze iets over een veld. Een label blijft zichtbaar, en het is verbonden met het veld, zodat een schermlezer het voorleest. Een placeholder verdwijnt zodra je typt. Gebruik hem hoogstens voor een voorbeeld, en nooit in plaats van het label.

**Q.** Wat is het verschil tussen een lege alternatieve tekst en geen alternatieve tekst?

Een lege tekst zegt: dit beeld is versiering, sla het over. Ontbreekt de tekst helemaal, dan weet een schermlezer dat niet, en leest hij misschien de bestandsnaam voor. Leeg laten is dus een keuze, en vergeten is een fout.

## In CSS
**Q.** Wat is het verschil tussen flexbox en grid?

Allebei verdelen ze ruimte. Flexbox werkt in één richting, een rij of een kolom, en de inhoud beslist. Grid werkt tegelijk in rijen en kolommen, en jij bepaalt vooraf het plan. Een menu is flexbox, en een hele pagina is grid.

**Q.** Wat is het verschil tussen een media query en een container query?

Een media query kijkt naar het venster. Een container query kijkt naar de doos waarin het component staat. Dezelfde kaart kan smal zijn in een zijbalk op een breed scherm. Alleen een container query merkt dat.

**Q.** Wat is het verschil tussen een transition en een animation?

Allebei veranderen ze iets geleidelijk. Een transition gaat van de ene toestand naar de andere, en heeft een aanleiding nodig, zoals een knop aanwijzen. Een animation heeft eigen stappen, en kan vanzelf starten en zich herhalen.

**Q.** Wat is het verschil tussen ease in en ease out?

Ease in begint traag en eindigt snel. Ease out begint snel en eindigt traag. Iets dat verschijnt, krijgt meestal ease out, want het reageert meteen en komt dan tot rust. Iets dat voorgoed vertrekt, mag ease in krijgen.

## In React
**Q.** Wat is het verschil tussen props en state?

Allebei bepalen ze wat een component toont. Props komen van de ouder, en het component mag ze alleen lezen. State hoort bij het component zelf, en het wijzigt die met een setter. Mijn naam is een prop, en of mijn menu open staat, is state.

**Q.** Wat is het verschil tussen een controlled en een uncontrolled veld?

Bij een controlled veld houdt React de tekst bij, en gaat elke toets langs de state. Bij een uncontrolled veld doet de browser dat, en lees je de tekst bij het versturen. Controlled is handig als je wilt reageren terwijl iemand typt.

**Q.** Wat is het verschil tussen een waarde berekenen en een effect gebruiken?

Wat je uit props en state kunt afleiden, bereken je tijdens het tekenen. Een effect is voor contact met de wereld buiten React, zoals een timer of een verbinding. Een effect dat alleen een andere state invult, is bijna altijd te veel.

```quiz
? Dezelfde kaart is breed op de pagina, maar zit krap in een zijbalk. Wat gebruik je?
+ Een container query
- Een media query
- Een tweede kaart
! Het venster is hetzelfde, alleen de doos verschilt.
? Welke tekst moet zichtbaar blijven terwijl iemand typt?
+ Het label
- De placeholder
- Geen van beide
! Zonder label vergeet je halverwege waarvoor het veld diende.
? Je klikt op "Wijzigingen bewaren". Welk element is dat?
+ Een knop
- Een link
- Een kop
! Het doet iets, en het brengt je nergens heen.
```
