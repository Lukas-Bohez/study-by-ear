# Eén rit, van begin tot einde
% Back-end oefenen in .NET: één functie van begin tot einde
> Een klant ontgrendelt een fiets, rijdt tien minuten en betaalt twee euro vijftig. Volg die rit door de hele back-end, en zie waar elke eerdere les past.

## Ontgrendelen
De app stuurt een post met het nummer van de fiets. Het verzoek gaat voorbij de exception handler, de rate limiter en de authenticatie. Het token is geldig, dus de server weet welke klant dit is.

Het endpoint valideert de invoer en roept de service aan. De service vraagt de database of de fiets vrij is. Ze maakt een rit met een starttijd uit de klok en markeert de fiets als bezet. Beide wijzigingen worden in één transactie bewaard.

Wat als twee mensen op hetzelfde moment dezelfde fiets scannen? Beide zien dat ze vrij is. Daarom heeft de database een unieke regel: hoogstens één lopende rit per fiets. De tweede keer bewaren mislukt. De service vertaalt dat naar een conflict, en de app zegt dat iemand je net voor was.

## Onderweg
Het slot stuurt zijn batterijniveau naar het platform met zijn eigen sleutel, over gRPC. De service bewaart de metingen in een collection voor sensorgegevens. Zakt het niveau onder vijftien procent, dan gaat er via SignalR een bericht naar de mecaniciens.

Let op wat er niet gebeurt. De rit wacht niet op deze berichten. Ligt het kanaal voor de mecaniciens plat, dan kan de klant gewoon verder rijden.

## Terugbrengen
```csharp
public async Task<EndResult> EndAsync(int rideId, int customerId, CancellationToken ct)
{
    var ride = await db.Rides.Include(r => r.Bike)
        .SingleOrDefaultAsync(r => r.Id == rideId && r.CustomerId == customerId, ct);
    if (ride is null) return EndResult.NotFound;
    if (ride.EndedAt is not null) return EndResult.AlreadyEnded(ride.Price);

    ride.EndedAt = clock.GetUtcNow();
    ride.Price = prices.For(ride.EndedAt.Value - ride.StartedAt);
    ride.Bike.IsFree = true;
    db.Outbox.Add(OutboxMessage.For(new RideEnded(ride.Id, ride.Price)));
    await db.SaveChangesAsync(ct);
    return EndResult.Ok(ride.Price);
}
```

Lees het in stappen. De query zoekt tegelijk naar het id en de eigenaar. De rit van een vreemde wordt dus gewoon niet gevonden. Is de rit al beëindigd, dan geeft de methode de eerdere prijs terug. Daarna stelt ze de eindtijd in, berekent ze de prijs en maakt ze de fiets vrij. Ten slotte bewaart ze alles in één keer, samen met een bericht.

## De outbox
Dat bericht verdient aandacht. Na de rit moet er een factuur verstuurd worden. Dat kun je doen meteen na het bewaren. Maar stopt de server precies ertussenin, dan is de rit voorbij en komt de factuur nooit.

Met een outbox bewaar je het bericht in dezelfde transactie als de rit. Een achtergrondproces leest de tabel en verstuurt de berichten. Het kan gebeuren dat een bericht twee keer verstuurd wordt, dus de ontvanger moet het id herkennen. Twee keer versturen en één keer verwerken is veiliger dan hopen dat het goed gaat.

## Opnieuw doen zonder schade
De telefoon verliest zijn verbinding net nadat de klant op terugbrengen tikt. Kwam het aan? De app weet het niet, dus ze probeert opnieuw. Het tweede verzoek vindt een rit die al beëindigd is en geeft dezelfde prijs terug. De klant betaalt geen twee keer.

Een actie die je kunt herhalen zonder extra effect heet idempotent. Lezen en verwijderen zijn dat meestal vanzelf. Bij een betaling laat je de client een unieke sleutel sturen, en bewaar je het resultaat met die sleutel.

## Zie je deze melding, kijk dan hier
**401 op elk verzoek?** Kijk naar het token. Is het vervallen, klopt de audience, en staat authenticatie voor autorisatie?

**Een 400 voor je breekpunt bereikt wordt?** De body kon niet gelezen worden. Kijk naar de namen en types in de JSON.

**"A second operation was started on this context"?** Ergens ontbreekt een await, of je gebruikt één context tegelijk op meerdere plekken.

**"Cannot consume scoped service from singleton"?** Een object dat lang leeft, vraagt iets dat maar één verzoek leeft. Verander de levensduur, of maak een scope.

**Alles is traag, maar alleen als het druk is?** Zoek naar geblokkeerde threads, een volle connection pool, of één query per rij.

## Klopt dit?
**Q.** Ik bereken de prijs in de app en stuur hem mee als de fiets terugkomt. Dat spaart de server werk uit. Goed idee?

Nee. De client kan alles sturen, ook nul. De app mag een schatting tonen. De server berekent het bedrag, met zijn eigen klok en zijn eigen prijzen.

**Q.** Ik bewaar de starttijd in lokale tijd. Alle fietsen staan in hetzelfde land, dus dat is goed. Klopt dat?

Tot de nacht waarin de klok teruggaat. Dan komt halfdrie twee keer voor, en kan een rit een negatieve tijd duren. Bewaar momenten in UTC, en zet ze op het scherm om naar lokale tijd.

**Q.** De betaaldienst is traag, dus een rit beëindigen duurt acht seconden. Is dat onvermijdelijk?

Nee. Beëindig de rit meteen, en laat de betaling volgen via de outbox. Toon de klant dat de betaling verwerkt wordt. Stel voor aanroepen waarop je echt moet wachten een tijdslimiet in, en probeer alleen opnieuw als herhalen veilig is.

## Waar hoort de wijziging?
**Q.** Ritten in het weekend krijgen tien procent korting. Welke bestanden raak je aan?

De prijsberekening, want de regel leeft daar. Het percentage gaat in de options. Beslis met de klant welk moment telt, het begin of het einde. Voeg tests toe voor vrijdagnacht en voor de maximumprijs. Het endpoint en de database veranderen niet. Wil je de korting op de factuur tonen, dan moet je ze wel bewaren.

**Q.** Een klant mag een rit tien minuten pauzeren. Wat verandert er?

Meer dan het lijkt. Een rit krijgt pauzes, met een begin en een einde, dus er is een tabel en een migratie. Er zijn twee nieuwe endpoints. De prijsberekening moet de pauzes kennen. De fiets blijft bezet. En wat als iemand de pauze nooit beëindigt? Een achtergrondtaak moet dat opvangen. Zeg dit voor je een datum belooft.

**Q.** Hoe leg je deze back-end in twee minuten uit?

Vertel het verhaal van één rit, in de volgorde van deze les. Noem bij elke stap één beslissing en de reden ervoor: de unieke regel voor twee klanten tegelijk, de eigenaar in de query, de klok voor de tests en de outbox voor de factuur. Toon dan één verzoek dat lukt en één dat geweigerd wordt. Mensen onthouden een verhaal met redenen beter dan een lijst technologieën.

## Als de leerkracht het vraagt
**Q.** Wat is het outbox-patroon?

Ik bewaar het bericht dat verstuurd moet worden in dezelfde transactie als de wijziging zelf. Een achtergrondproces verstuurt het daarna. Een crash ertussen kan het bericht dus niet laten verdwijnen.

**Q.** Wat betekent idempotent?

Dat een actie herhalen geen extra effect heeft. Twee keer op de knop van een lift drukken, brengt geen twee liften. Het is belangrijk omdat een netwerk kan uitvallen nadat het werk gedaan is, en de client dan opnieuw probeert.

**Q.** Waarom berekent de server de prijs, en niet de app?

Omdat ik niets kan vertrouwen dat van de client komt. Iemand kan de app veranderen, of een verzoek sturen zonder de app. Alles wat geld kost of toegang geeft, beslist dus de server.

```quiz
? Twee klanten ontgrendelen op hetzelfde moment dezelfde fiets. Wat voorkomt twee ritten?
+ Een unieke regel in de database
- Een controle in de app
- Een snellere server
! Beide kunnen een controle in code passeren voor een van hen bewaard heeft. De database beslist.
? Waarom wordt het bericht voor de factuur in dezelfde transactie als de rit bewaard?
+ Ofwel worden beide bewaard, ofwel geen van beide
- De factuur wordt er goedkoper door
- Een database kan later geen berichten sturen
! Een crash tussen bewaren en versturen kan de factuur dan niet meer doen verdwijnen.
? Wat betekent idempotent?
+ De actie herhalen heeft geen extra effect
- De actie kan nooit mislukken
- De actie loopt op de achtergrond
! Daardoor is het veilig om opnieuw te proberen na een verloren verbinding.
? Waarom bevat de query het id van de klant?
+ De rit van iemand anders wordt dan gewoon niet gevonden
- Het id wordt er korter door
- EF Core eist twee voorwaarden
! De controle op de eigenaar is deel van de vraag, dus niemand kan ze achteraf vergeten.
```
