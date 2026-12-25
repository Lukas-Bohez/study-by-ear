# Wat doet mijn server?
% Logging, metrics, tracing en health checks in .NET
> Het is vrijdagavond, en een klant zegt: het werkt niet. Je kunt geen debugger aan vorige vrijdag hangen. Wat je vooraf opschreef, is alles wat je hebt.

## De dokter
Een dokter gebruikt drie dingen. Je verhaal: wat gebeurde er, en wanneer. Je cijfers: temperatuur, hartslag en bloeddruk. En een scan die iets door je lichaam volgt.

Een server heeft dezelfde drie. Logs zijn het verhaal. Metrics zijn de cijfers. Een trace is de scan: één verzoek, gevolgd door alle services. Samen heten ze observability.

## Een log waarin je kunt zoeken

```csharp
logger.LogInformation($"Ride {ride.Id} ended, price {ride.Price}");              // text only

logger.LogInformation("Ride {RideId} ended, price {Price}", ride.Id, ride.Price); // text and data
```

De twee regels zien er op het scherm hetzelfde uit. Maar in de eerste verdwijnt het getal in de tekst. In de tweede wordt het id van de rit als apart veld bewaard. Je kunt dan alles over rit 42 opvragen. Dit heet structured logging.

## Hoe luid?

- Information: er gebeurde iets normaals en belangrijks. Een rit is afgelopen.
- Warning: vreemd, maar we gaan door. De weerservice was traag, dus lieten we het weer weg.
- Error: dit ene verzoek mislukte, en iemand moet ernaar kijken.
- Critical: de hele app is in gevaar. Maak iemand wakker.

Een klant die een fout wachtwoord typt, is geen error. Noem je alles een error, dan kijkt niemand nog als er een echte is.

Schrijf nooit wachtwoorden, tokens of bankgegevens in een log. Een log wordt gekopieerd, verstuurd en lang bewaard.

## Volg één verzoek
Eén klik van een klant gaat door de API, de prijsservice en de betaalservice. Elk schrijft een eigen log. Hoe weet je welke regels bij elkaar horen?

Elk verzoek krijgt aan de ingang een nummer, het trace id. Dat reist in een header mee naar elke volgende service, en staat in elke logregel. Zoek je op dat nummer, dan zie je de hele reis op volgorde. OpenTelemetry is de standaard hiervoor, en .NET ondersteunt die.

## Gaat het?

```csharp
builder.Services.AddHealthChecks().AddDbContextCheck<BikeContext>("database", tags: ["ready"]);

app.MapHealthChecks("/health/live", new() { Predicate = _ => false });
app.MapHealthChecks("/health/ready", new() { Predicate = check => check.Tags.Contains("ready") });
```

Een health check is een adres waar een machine kan vragen hoe het met je gaat. Er zijn twee vragen, en ze zijn niet hetzelfde.

Live betekent: adem je nog? Zo niet, herstart me. Ready betekent: kun je nu werk aan? Is de database even weg, dan leef je wel, maar ben je niet klaar. Dan krijg je geen nieuwe verzoeken, maar niemand herstart je.

Haal je ze door elkaar, dan laat een kort probleem met de database al je servers tegelijk herstarten.

## Zie je dit, dan is het
**`BeginScope`?** Dat voegt iets toe aan elke logregel binnen een blok, zoals het id van de klant.

**P95?** De tijd waarbinnen 95 procent van de verzoeken klaar is. De traagste vijf procent zit erboven.

**Een span?** Dat is één stap in een trace, zoals één query, met haar start en haar duur.

## Klopt dit?
**Q.** Hoe meer ik log, hoe beter. Klopt dat?

Nee. Veel loggen kost geld en tijd, en verstopt de regel die je nodig hebt. Log de belangrijke momenten, met de id's om ze terug te vinden.

**Q.** Het gemiddelde antwoord duurt 90 milliseconden, dus iedereen is tevreden. Klopt dat?

Dat weet je niet. Enkele heel trage verzoeken verdwijnen in een gemiddelde. Kijk naar het 95ste percentiel, en naar het aantal fouten.

## Als de leerkracht het vraagt
**Q.** Wat is het verschil tussen logs, metrics en traces?

Logs vertellen wat er gebeurde, regel voor regel. Metrics zijn cijfers in de tijd, zoals verzoeken per seconde. Een trace volgt één verzoek door alle services. Metrics zeggen me dat er iets mis is, een trace toont me waar, en de logs zeggen me waarom.

**Q.** Wat is structured logging?

Ik bewaar de waarden in een logregel als aparte velden, met een naam, in plaats van ze in de tekst te plakken. Dan kan ik erop zoeken en filteren, bijvoorbeeld op het id van één rit. In .NET doe ik dat met namen tussen accolades in het bericht.

**Q.** Wat is het verschil tussen liveness en readiness?

Liveness vraagt of de app nog werkt. Zo niet, dan wordt ze herstart. Readiness vraagt of ze nu verzoeken aankan, bijvoorbeeld of de database bereikbaar is. Zo niet, dan krijgt ze even geen verkeer, maar wordt ze niet herstart.

```quiz
? In welke regel kun je zoeken op het id van de rit?
+ Die met een veld met een naam in het bericht
- Die met een dollarteken voor de tekst
- In allebei even goed
! Met het dollarteken lost het getal op in de tekst.
? De database is even weg. Wat moet er gebeuren?
+ Niet ready, maar wel live
- Alle servers herstarten
- Niets, health checks negeren de database
! Je app herstarten repareert geen database.
? Wat verbindt een trace id?
+ Alle logregels van één verzoek, over alle services heen
- Alle verzoeken van één dag
- Alle gebruikers met dezelfde rol
! Eén nummer, en je ziet de hele reis.
```
