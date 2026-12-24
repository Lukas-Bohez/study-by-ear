# Realtime: de server spreekt eerst
% Realtime updates met WebSockets en subscriptions
> Normaal vraagt de browser en antwoordt de server. Bij realtime stuurt de server zelf nieuws. Je leert hoe dat werkt, en wat je doet als de verbinding wegvalt.

## Drie manieren om bij te blijven
Bij polling vraagt de client om de paar seconden opnieuw. Dat is eenvoudig en stevig, maar de meeste antwoorden zijn "niets nieuws".

Bij server-sent events opent de client één verbinding, en de server blijft daar berichten over sturen. Het werkt in één richting, over gewone HTTP.

Bij een WebSocket is er één open verbinding waarop beide kanten op elk moment kunnen spreken. Ze begint als een HTTP-verzoek en wordt dan omgezet. GraphQL-subscriptions lopen daar meestal bovenop.

Kies de eenvoudigste die goed genoeg is. Een getal dat een minuut oud mag zijn, heeft geen open verbinding nodig.

## Publiceren en abonneren
Het deel dat een defect bewaart, hoeft niet te weten wie er kijkt. Dus zet je er een kanaal tussen. De ene kant publiceert een event met een naam. De andere kant abonneert zich op die naam.

```ts
@Mutation(() => Defect)
async reportDefect(@Args('input') input: ReportDefectInput) {
  const defect = await this.defects.report(input)
  await this.pubSub.publish('defectReported', { defectReported: defect })
  return defect
}

@Subscription(() => Defect, {
  filter: (payload, variables) =>
    payload.defectReported.companyId === variables.companyId,
})
defectReported(@Args('companyId') companyId: string) {
  return this.pubSub.asyncIterableIterator('defectReported')
}
```

De mutation bewaart eerst, en publiceert pas daarna. De subscription geeft een stroom van events terug. De filter loopt voor elk event en elke luisteraar. Hij laat een defect alleen door als het hoort bij het bedrijf waar deze client om vroeg.

Let op: de filter kiest wat relevant is. Hij controleert niet of je dat bedrijf mag zien. Daarvoor heb je dezelfde guards en controles nodig als overal.

## Zie je dit, dan is het
**Een adres dat begint met `ws`{wee es} of `wss`{wee es es}?** Dat is een WebSocket. De tweede is versleuteld, zoals HTTPS. Gebruik in productie alleen die.

**`split` in de Apollo-client?** Dat is een splitsing in de weg. Subscriptions gaan over de WebSocket, en queries en mutations gaan over HTTP.

**`connectionParams`?** Daar gaat het token in. Een browser kan geen eigen headers toevoegen aan een WebSocket, dus het token gaat mee in het eerste bericht.

**`onUnmounted` met een stopfunctie?** Dat sluit de subscription als de component verdwijnt. Zonder dit blijft de oude lopen, en na enkele bezoeken komt elk bericht vijf keer aan.

**`RedisPubSub`?** Dat is een kanaal buiten je proces. Je hebt het nodig zodra er meer dan één kopie van de API draait.

## Meer dan één server
Het eenvoudige kanaal leeft in het geheugen van één proces. Start nu een tweede kopie van de API achter een load balancer. De mutation komt aan bij kopie één, en de luisteraar is verbonden met kopie twee. Het event raakt daar nooit.

Redis lost dit op. Elke kopie publiceert naar Redis en luistert naar Redis. De code van de resolver blijft gelijk. Alleen het kanaal dat geïnjecteerd wordt, verandert.

## Klopt dit?
**Q.** We hebben subscriptions, dus we hebben de gewone query niet meer nodig. Klopt dat?

Nee. Een subscription vertelt alleen wat er vanaf nu gebeurt. De query geeft je wat al bestaat. Laad eerst de lijst, en hou ze daarna bij met events.

**Q.** De verbinding was tien seconden weg en kwam terug. Nu is alles bijgewerkt. Klopt dat?

Nee. De events van die tien seconden zijn verloren, want zo'n kanaal bewaart niets. Laad na een nieuwe verbinding de lijst opnieuw.

**Q.** De client krijgt een event voor een defect dat al in de lijst staat. Is dat een bug?

Het is normaal, dus wees erop voorbereid. De gebruiker die het defect meldde, krijgt het antwoord op de mutation en ook het event. Zoek het id op in de lijst. Staat het er, vervang het dan. Zo niet, voeg het toe.

## Realtime testen
Test niet met een vaste wachttijd. Een test die twee seconden wacht, is traag op een goede dag en mislukt op een slechte. Wacht op het bericht zelf, met een grens van enkele seconden.

Open twee browservensters voor een controle met de hand. Meld een defect in het eerste, en kijk naar het tweede. Zet daarna in één venster het netwerk uit, wijzig iets in het andere, en zet het weer aan. Die laatste test vergeten de meeste mensen.

## Waar hoort de wijziging?
**Q.** Collega's moeten het ook live zien als een defect opgelost is. Wat voeg je toe?

Publiceer een event in de methode die het oplost. Je kunt een tweede subscription maken, of één event met een type, zoals aangemaakt of opgelost. In de store verwerk je het nieuwe type door het defect met hetzelfde id te vervangen. Test het met twee vensters.

**Q.** Medewerkers van bedrijf A kunnen events van bedrijf B zien door een ander id in te vullen. Hoe herstel je dat?

Vertrouw het argument niet. Neem het bedrijf van de gebruiker, die herkend werd toen de verbinding openging. Mag iemand meerdere bedrijven volgen, controleer dan of het gevraagde bedrijf erbij zit. Doe dat voor de stroom begint.

**Q.** De robots sturen elke seconde hun positie, en het scherm begint te haperen. Wat doe je?

Stuur minder, of teken minder. De server kan posities samenvoegen en om de paar seconden publiceren. De client kan de laatste positie bewaren en het scherm in een vast ritme bijwerken. Vraag ook aan de klant of iemand echt elke seconde een nieuwe positie nodig heeft.

```quiz
? Waarom laad je een query naast een subscription?
+ Een subscription meldt alleen wat er vanaf nu gebeurt
- Een subscription kan geen objecten teruggeven
- Een query is nodig om de WebSocket te openen
! De query geeft het beginpunt, de events houden het actueel.
? De API draait in drie kopieën. Wat gaat er mis met een kanaal in het geheugen?
+ Luisteraars op een andere kopie missen het event
- Elk event komt drie keer aan
- De WebSocket is niet meer versleuteld
! Elk proces heeft zijn eigen geheugen. Een gedeeld kanaal zoals Redis verbindt ze.
? Wat doe je als een verloren verbinding terugkomt?
+ De huidige gegevens opnieuw laden
- Niets, gemiste events worden opnieuw gestuurd
- De gebruiker vragen om in te loggen
! Een eenvoudig kanaal om te publiceren en te abonneren bewaart geen oude berichten.
? Wat beslist de `filter` van een subscription?
+ Welke events relevant zijn voor deze luisteraar
- Of de gebruiker ingelogd is
- In welke volgorde events aankomen
! Relevant is niet hetzelfde als toegelaten. Toegang heeft een eigen controle nodig.
```
