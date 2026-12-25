# Een snelle API
% Een snelle API: caching, paginering en async
> Snelheid gaat vooral over werk niet doen: minder rijen, minder bytes, minder queries en minder wachten. Eerst meet je, dan kies je het juiste middel.

## Meet eerst
Een gevoel is geen meting. Neem één traag verzoek en zoek uit waar de tijd naartoe gaat. Hoeveel queries stuurt het? Hoeveel rijen komen er terug? Hoe groot is het antwoord? Hoelang heeft de database nodig?

Kijk naar de trage kant en niet alleen naar het gemiddelde. Is het gemiddelde 80 milliseconden, maar duurt één op de twintig verzoeken drie seconden, dan hebben veel mensen een slechte ervaring. Daarom kijken teams naar het 95e percentiel: de tijd waarbinnen 95 procent van alle verzoeken klaar is.

## Async gaat over wachten
Een thread die op de database wacht, doet niets nuttigs. Met await gaat hij terug naar de pool en helpt hij intussen een ander verzoek. Eén verzoek wordt niet sneller. De server kan er meer tegelijk aan.

```csharp
app.MapGet("/api/stations/{id:int}", async (int id, BikeContext db, CancellationToken ct) =>
    await db.Stations.AsNoTracking()
        .Where(s => s.Id == id)
        .Select(s => new StationDetail(s.Id, s.Name, s.Bikes.Count(b => b.IsFree)))
        .FirstOrDefaultAsync(ct)
        is { } station ? Results.Ok(station) : Results.NotFound());
```

De laatste parameter, c t, is het cancellation token. Dat is een signaal dat de client weg is. Je geeft het door aan de query, want de database kan dat niet zelf weten. Dan stopt de query ook, in plaats van voor niemand door te werken.

## Pagina's
Geef nooit een hele tabel terug. Vraag een paginanummer en een grootte, en beperk de grootte. Anders vraagt iemand een miljoen rijen.

Met skip en take spring je over de eerdere rijen. De database moet er nog altijd voorbij. Pagina drie is goed, pagina tienduizend is traag. Gebruik voor lange lijsten een cursor: geef me twintig ritten die ouder zijn dan deze. De database vindt die plek rechtstreeks via de index.

Sorteer altijd op iets unieks. Hebben twee ritten dezelfde starttijd, dan kan hun volgorde per verzoek verschillen. Een rij verschijnt dan twee keer, of helemaal niet. Voeg het id toe als tweede sorteersleutel.

## Caching
Een cache bewaart een antwoord, zodat je het niet opnieuw hoeft te berekenen. De moeilijke vraag is altijd: wanneer klopt het niet meer?

- In de browser, met een cache control header. Goed voor afbeeldingen en lijsten die zelden veranderen.
- In het geheugen van de server. Heel snel, maar elke kopie van de server heeft haar eigen cache.
- In een gedeelde cache zoals Redis. Alle kopieën zien hetzelfde, in ruil voor een korte rit over het netwerk.

Een ETag is een vingerafdruk van het antwoord. De browser stuurt hem de volgende keer mee. Is er niets veranderd, dan antwoordt de server met 304 en een lege body. De vraag gaat nog altijd naar de server, maar de gegevens hoeven niet opnieuw te reizen.

## Zie je dit, dan is het
**`.Result` of `.Wait()` op een task?** Dat blokkeert de thread. Bij veel verkeer kunnen alle threads staan te wachten. Gebruik await helemaal tot boven.

**`AddResponseCompression`?** Dat maakt tekst zoals JSON kleiner. Voor kleine antwoorden en voor afbeeldingen brengt het niets op.

**`AddRateLimiter`?** Dat beperkt hoeveel verzoeken iemand in een bepaalde tijd mag sturen. Wie er te veel stuurt, krijgt een 429.

**`Cache-Control: private`?** Dan mag alleen de browser van deze gebruiker het antwoord bewaren. Een gedeelde cache ertussen niet.

**`Task.WhenAll`?** Dat start meerdere taken en wacht tot ze allemaal klaar zijn. Gebruik het niet met één databasecontext, want die kan maar één ding tegelijk.

## Klopt dit?
**Q.** Het endpoint met het profiel van de ingelogde gebruiker is traag, dus ik zet het in een gedeelde cache met het adres als sleutel. Wat gaat er mis?

Iedereen gebruikt hetzelfde adres, dus de tweede gebruiker krijgt het profiel van de eerste. Dat is een datalek, geen kleine bug. Zet het id van de gebruiker in de sleutel, of deel deze cache niet.

**Q.** Ik voeg een index toe aan elke kolom, zodat elke zoekopdracht snel is. Goed plan?

Nee. Elke index neemt plaats in en maakt elke schrijfactie trager. Maak een index voor de vragen die je echt vaak stelt. Kijk in het queryplan of hij gebruikt wordt.

**Q.** Drie aanroepen naar andere services duren elk 200 milliseconden. Async maakt daar in totaal 200 van. Klopt dat?

Alleen als je ze samen start. Wacht je ze één na één af, dan wacht je nog altijd 600. Start ze eerst alle drie en wacht dan samen op ze, zolang ze elkaars resultaat niet nodig hebben.

## Waar hoort de wijziging?
**Q.** De lijst met ritten moet pagina's krijgen. Wat verandert er?

Voeg een paginanummer en een grootte toe aan het endpoint, met een standaardwaarde en een maximum. Weiger een negatieve pagina. Sorteer, sla over, neem, en geef de rijen terug met de informatie die de client nodig heeft, zoals of er een volgende pagina is. Voeg een index toe die past bij de filter en de volgorde. Test de laatste pagina en een lege lijst.

**Q.** De prijzen staan tien minuten in de cache. Een beheerder verandert er een, en klanten blijven de oude zien. Wat doe je?

Haal die waarde uit de cache op het moment dat de prijs bewaard wordt. Hou de tien minuten als vangnet. Draaien er meerdere kopieën van de server, gebruik dan een gedeelde cache, anders maak je er maar één leeg. En bereken het uiteindelijke bedrag altijd met de echte prijs.

**Q.** Iemand probeert duizenden wachtwoorden. Waar zet je de rem?

Een rate limiter op het login-endpoint, strenger dan op de rest. Tel per account en per adres, want een aanvaller kan veel adressen gebruiken. Antwoord met 429 en zeg wanneer een nieuwe poging mag. Verklap niet of het account bestaat.

## Als de leerkracht het vraagt
**Q.** Wat is caching, en wat is er moeilijk aan?

Ik bewaar een antwoord zodat ik het niet opnieuw hoef te maken. Het moeilijke is weten wanneer de kopie niet meer klopt. Dus geef ik haar een levensduur, en verwijder ik haar als het origineel wijzigt.

**Q.** Waarom gebruik je paginering?

Een lijst kan eindeloos groeien. Met pagina's blijft elk antwoord klein, voor de database, het netwerk en de client. Ik stel altijd een maximum in, en ik sorteer op iets unieks, zodat geen rij overgeslagen of dubbel getoond wordt.

**Q.** Wat is een ETag?

Een vingerafdruk van een antwoord. De browser stuurt hem mee met het volgende verzoek. Is er niets gewijzigd, dan antwoordt mijn server met 304 zonder body, zodat de gegevens niet opnieuw hoeven te reizen.

**Q.** Wat is rate limiting?

Een grens op het aantal verzoeken dat iemand in een bepaalde tijd mag sturen. Wie erover gaat, krijgt een 429. Het beschermt een login tegen gokken, en de server tegen overbelasting.

```quiz
? Wat verbetert async?
+ Hoeveel verzoeken de server tegelijk aankan
- De snelheid van één databasequery
- De grootte van het antwoord
! Terwijl één verzoek wacht, kan de thread een ander helpen.
? Waarom is pagina 10.000 traag met skip en take?
+ De database gaat nog altijd voorbij alle overgeslagen rijen
- Het antwoord wordt groter
- De cache is vol
! Een cursor op een kolom met index gaat rechtstreeks naar de juiste plek.
? Een server antwoordt met 304. Wat betekent dat?
+ Je kopie is nog goed, gebruik ze
- De pagina is verhuisd
- Je stuurde te veel verzoeken
! De browser vroeg met een ETag en er is niets veranderd.
? Wat is gevaarlijk aan `/api/me` in een gedeelde cache op adres?
+ De ene gebruiker kan gegevens van de andere krijgen
- De cache aanvaardt geen JSON
- Je kunt het maar één seconde bewaren
! Het adres is voor iedereen gelijk. De sleutel moet de gebruiker bevatten.
```
