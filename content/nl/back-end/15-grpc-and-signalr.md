# gRPC en SignalR
% gRPC of SignalR? Wanneer gebruik je wat in .NET
> Niet elk gesprek past in een vraag en een antwoord in JSON. Services willen iets dat snel en streng is. Browsers willen nieuws zonder te vragen. Voor elk is er een hulpmiddel.

## gRPC: een methode op een andere machine aanroepen
Met gRPC roept de ene service een methode van de andere aan, bijna alsof ze in hetzelfde programma zit. Eerst schrijf je een contract, in een proto-bestand.

```proto
syntax = "proto3";

service Pricing {
  rpc Calculate (PriceRequest) returns (PriceReply);
  rpc FollowBattery (BikeRef) returns (stream BatteryLevel);
}

message PriceRequest {
  int32 minutes = 1;
  string city = 2;
}
message PriceReply { int64 cents = 1; }
message BikeRef { string id = 1; }
message BatteryLevel { int32 percent = 1; }
```

Het contract beschrijft een service met twee methodes. De eerste geeft één antwoord op één vraag. De tweede geeft een stroom terug: één verzoek, en daarna een nieuw bericht telkens als de batterij verandert.

Uit dit bestand maken hulpmiddelen code voor beide kanten, ook in verschillende talen. Klopt het contract niet, dan merk je dat tijdens het compileren en niet in productie.

De getallen achter de velden zijn geen waarden. Het zijn de namen van de velden in het binaire bericht. Daarom zijn de berichten zo klein, en daarom mag je een getal nooit opnieuw gebruiken voor iets anders.

## Vier vormen
- Unary: één verzoek, één antwoord.
- Server streaming: één verzoek, veel antwoorden.
- Client streaming: veel verzoeken, één antwoord op het einde.
- Bidirectional: beide kanten sturen wanneer ze willen.

gRPC loopt over HTTP/2. Een browser kan het niet rechtstreeks gebruiken. Voor een webpagina heb je een vertaallaag nodig, met de naam gRPC-Web, of gewoon een normale API.

## SignalR: nieuws voor de browser
```csharp
public class StationHub : Hub
{
    public Task Follow(int stationId) =>
        Groups.AddToGroupAsync(Context.ConnectionId, $"station-{stationId}");
}

public class RideEvents(IHubContext<StationHub> hub)
{
    public Task BikeReturned(int stationId, int free) =>
        hub.Clients.Group($"station-{stationId}").SendAsync("freeBikes", stationId, free);
}
```

Een hub is het ontmoetingspunt. De client roept de methode "follow" aan, en wordt toegevoegd aan een groep voor één station. Ergens anders in de app wordt een fiets teruggebracht. Via de hubcontext gaat er een bericht naar iedereen in die groep.

In de browser maak je een verbinding, registreer je een functie voor "free bikes", en start je. SignalR kiest zelf het beste transport. Meestal is dat een WebSocket, en anders valt het terug op iets eenvoudigers.

## Zie je dit, dan is het
**`Clients.All`, `Clients.Group` of `Clients.Caller`?** Dat is het publiek: iedereen, één groep, of alleen wie de aanroep deed.

**`OnConnectedAsync`?** Dat loopt als iemand verbinding maakt. Na een nieuwe verbinding is het connection id nieuw, dus de client moet opnieuw bij zijn groepen.

**`withAutomaticReconnect()`?** Dat laat de client opnieuw proberen na een verloren verbinding. Standaard stopt het na vier pogingen.

**`RpcException` met een statuscode?** Dat is een fout in gRPC. Het heeft zijn eigen lijst codes, zoals not found, invalid argument en deadline exceeded.

**Een `deadline` op een aanroep?** Dat is het moment waarna de aanroeper niet langer wacht. Stel er altijd een in. Anders maakt een trage service ook jou traag.

**`reserved 2;`{reserved 2} in een bericht?** Dan werd nummer twee vroeger gebruikt, en mag niemand het opnieuw gebruiken.

## Klopt dit?
**Q.** Ik verwijder een veld uit het bericht en geef zijn nummer aan een nieuw veld. De code compileert, dus het is goed. Klopt dat?

Nee. Een oudere client stuurt onder dat nummer nog de oude betekenis, en je nieuwe service leest het als iets anders. Neem een nieuw nummer, en markeer het oude als reserved.

**Q.** gRPC is sneller, dus onze openbare API moet het ook gebruiken. Klopt dat?

Meestal niet. Andere mensen willen je API proberen met een browser of een eenvoudig hulpmiddel, en ze verwachten JSON. gRPC is op zijn best tussen je eigen services, waar je beide kanten beheert.

**Q.** Een bericht dat via SignalR verstuurd wordt, komt altijd aan. Klopt dat?

Nee. Wie op dat moment geen verbinding had, mist het. SignalR bewaart geen berichten voor later. Gebruik een bericht dus als signaal, en bewaar de waarheid in de database. Na een nieuwe verbinding vraagt de client de huidige toestand op.

## Meer dan één server
Een verbinding leeft op één server. Met twee servers bereikt een bericht dat op de eerste verstuurd wordt, de mensen op de tweede niet. Een backplane, zoals Redis, geeft berichten door tussen de servers. Een beheerde dienst kan hetzelfde doen.

## Waar hoort de wijziging?
**Q.** De prijsberekening moet ook weten of de klant een abonnement heeft. Wat verander je in het contract?

Voeg een nieuw veld toe met het volgende vrije nummer. Oudere clients sturen het niet, en dan heeft het zijn standaardwaarde, false. Kies dus een naam waarvoor false het oude gedrag betekent. Werk eerst de service bij, en daarna de clients. Niets hoeft te stoppen.

**Q.** Alleen medewerkers mogen het batterijniveau van een fiets volgen. Waar controleer je dat?

Op de server, bij de hub of bij de methode, met een authorization policy. Een browser kan bij een WebSocket geen eigen header sturen, dus SignalR geeft het token door in de querystring. Dat moet je in de configuratie uitdrukkelijk toelaten. En controleer ook of deze medewerker bij die stad hoort.

**Q.** De kaart moet de positie van driehonderd fietsen tonen. Elke fiets stuurt elke seconde haar positie. Hoe voorkom je overbelasting?

Verzamel de posities en stuur om de paar seconden één bericht. Gebruik groepen per gebied, zodat een client alleen krijgt wat op zijn kaart zichtbaar is. Een positie die te laat komt, mag wegvallen, want de volgende is toch nieuwer.

## Als de leerkracht het vraagt
**Q.** Wat is gRPC, en wanneer gebruik je het?

Met gRPC roept een service een methode van een andere aan, via een streng contract in een proto-bestand. De berichten zijn binair, dus klein en snel. Ik gebruik het tussen mijn eigen services, en niet voor een publieke API of een browser.

**Q.** Wat is SignalR?

Een bibliotheek waarmee de server berichten naar de browser kan sturen, zonder dat de browser erom vraagt. Ze werkt meestal via een WebSocket. Ik gebruik ze voor live updates, zoals het aantal vrije fietsen. De waarheid blijft in de database, want gemiste berichten komen niet opnieuw.

**Q.** Wat is het verschil tussen een WebSocket en een gewoon verzoek?

Een gewoon verzoek is een brief: één vraag, één antwoord, en het is voorbij. Een WebSocket is een telefoongesprek. De lijn blijft open, en beide kanten kunnen praten wanneer ze willen.

```quiz
? Wat betekent het getal achter een veld in een proto-bestand?
+ De identiteit van het veld in het binaire bericht
- De standaardwaarde
- De maximale lengte
! De naam wordt niet verstuurd. Het getal wel, dus het mag nooit een andere betekenis krijgen.
? Welk hulpmiddel stuurt live updates naar een webpagina?
+ SignalR
- Een unary gRPC-aanroep
- Een EF Core-migratie
! Een browser kan gRPC niet rechtstreeks gebruiken, en hij wil ontvangen zonder te vragen.
? Een client maakt opnieuw verbinding. Wat moet hij doen?
+ Opnieuw bij zijn groepen gaan en de huidige toestand ophalen
- Niets, gemiste berichten worden geleverd
- Een nieuw gebruikersaccount vragen
! Het connection id is nieuw en berichten worden niet bewaard.
? Waarom stel je een deadline in op een gRPC-aanroep?
+ Een trage service mag je niet eeuwig laten wachten
- Het bericht wordt er kleiner door
- De server weigert aanroepen zonder deadline
! Na de deadline kun je zelf een antwoord geven, in plaats van ook vast te lopen.
```
