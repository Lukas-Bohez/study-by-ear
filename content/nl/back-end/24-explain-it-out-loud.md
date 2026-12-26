# Leg het hardop uit
% Code uitleggen op een mondeling examen, met voorbeelden
> Je weet het, maar de woorden komen niet. Dat is geen gebrek aan kennis, maar aan oefening in praten. Hier is een methode, en daarna tien vragen om ze op te proberen.

## Vier stappen

- Wat: één zin met wat het is.
- Waarom: welk probleem het oplost.
- Waar: een plaats in je eigen project waar je het gebruikt.
- Maar: wanneer het misgaat, of wanneer je het niet gebruikt.

Wat, waarom, waar, maar. De laatste stap is het meest waard. Wie het vanbuiten leerde, weet wat het is. Wie het begrijpt, weet ook wanneer je het niet gebruikt.

## Een voorbeeld
De leerkracht wijst naar een regel en vraagt: wat is die c t? Luister naar de vier stappen.

Wat: het is een cancellation token, een signaal dat werk mag stoppen.

Waarom: als de klant de pagina sluit, zou de server anders voor niemand blijven werken.

Waar: hier ontvang ik het in het endpoint, en ik geef het door aan de query in de service.

Maar: bij het bewaren van een betaling geef ik het niet door, want halverwege stoppen zou daar erger zijn.

Dat duurde twintig seconden, en er valt niets meer te vragen.

## Als je het niet weet
Zeg wat je wel weet, en hoe je het zou uitzoeken. Bijvoorbeeld: ik ken deze methode niet, maar ze geeft een task terug en neemt een token, dus ik denk dat ze met iets buiten de app praat. Ik zou in de documentatie kijken, of hier een breakpoint zetten.

Dat is een goed antwoord. Gokken met een stevige stem niet, want de volgende vraag brengt het uit.

## Een stuk code lezen
Lees niet de tekens voor. Vertel het verhaal van buiten naar binnen. Wat komt er binnen? Wat gaat er buiten? Wat kan er onderweg misgaan? Ga pas daarna de regels in.

## Tien vragen, hardop
**Q.** Waarom is deze methode async?

Omdat ze op de database wacht. In die tijd is de thread vrij voor andere verzoeken. Als ze alleen iets berekende, zou async niets opleveren.

**Q.** Waarom vraagt deze klasse een interface, en niet de klasse zelf?

Dan hangt ze niet vast aan één implementatie. In een test geef ik een nepversie, en later kan ik de echte vervangen zonder deze klasse te wijzigen.

**Q.** Waarom is de context scoped?

Hij onthoudt de objecten van één verzoek, en hij kan geen twee dingen tegelijk. Deelden alle verzoeken hem, dan zouden ze elkaar in de weg zitten.

**Q.** Waarom geef je hier een DTO terug, en niet de entity?

Zodat ik beslis wat de API verlaat. Een nieuwe kolom in de tabel wordt niet vanzelf zichtbaar, en de client breekt niet als ik de tabel wijzig.

**Q.** Wat gebeurt hier als twee mensen dit tegelijk doen?

Allebei kunnen ze voorbij de controle in de code. De unieke index in de database weigert de tweede. Die fout maak ik tot een 409 met een duidelijke melding.

**Q.** Hoe weet je dat dit werkt?

Ik heb een unit test voor de regel, met de randgevallen, en een integratietest voor de hele weg van het verzoek tot de database. Ik heb de test ook zien mislukken, door de code expres stuk te maken.

**Q.** Wat zou je anders doen met duizend keer zoveel gebruikers?

Eerst zou ik meten waar de tijd heen gaat. Dan zou ik kijken naar de queries en indexen, dan naar een cache voor wat vaak gelezen wordt, en daarna naar meer kopieën van de server. Met dat laatste zou ik niet beginnen.

**Q.** Waarom staat deze regel in de service, en niet in het endpoint?

Omdat het een regel van het bedrijf is, die niets met HTTP te maken heeft. Hier kan ik hem testen zonder server, en een achtergrondtaak kan hem ook gebruiken.

**Q.** Wat zou een aanvaller hier kunnen proberen?

Het id in het adres veranderen, om de rit van iemand anders te zien. Daarom kijkt de query ook naar de eigenaar uit het token. En vreemde invoer sturen, dus die controleer ik aan de grens.

**Q.** Waar ben je het minst tevreden over?

Noem één echt punt, en wat je eraan zou doen. Bijvoorbeeld: de factuur wordt nog tijdens het verzoek verstuurd. Met meer tijd zou ik die op een queue zetten. Wie de zwakke plek van het eigen werk kent, begrijpt het.

```quiz
? Welke vier stappen maken een antwoord volledig?
+ Wat, waarom, waar, maar
- Wie, wanneer, hoeveel, bedankt
- Naam, datum, versie, auteur
! De "maar" toont dat je de grenzen kent.
? Je kent een methode niet. Wat doe je?
+ Zeggen wat je wel ziet, en hoe je het zou uitzoeken
- Gokken met een stevige stem
- Niets zeggen
! Uitzoeken is precies waar het vak om draait.
? Hoe begin je als je een stuk code uitlegt?
+ Met wat er binnenkomt en wat er buitengaat
- Met de eerste accolade
- Met de naam van het bestand
! Van buiten naar binnen, zoals in een verhaal.
```
