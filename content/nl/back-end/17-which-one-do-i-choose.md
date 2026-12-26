# Welke kies ik?
% SignalR, WebSocket, gRPC of GraphQL: wanneer gebruik je wat
> Je weet nu wat op wat staat. De volgende vraag is een praktische. Welke zijn echt alternatieven voor elkaar, welke werken samen, en wat antwoord je als iemand vraagt waarom?

## Eerst: wie zijn de rivalen?
Twee hulpmiddelen zijn alleen rivalen als ze hetzelfde probleem oplossen. Sorteer ze dus per probleem, en de meeste twijfel verdwijnt.

- De client vraagt iets en krijgt één antwoord: REST, GraphQL of gRPC.
- De server heeft nieuws voor een browser: SignalR, GraphQL subscriptions, server-sent events of een kale WebSocket.
- De ene service roept de andere aan: gRPC, of gewoon HTTP met JSON.
- Werk dat niet verloren mag gaan, ook als er niemand luistert: een berichtenwachtrij.

Kijk waar SignalR staat, en waar gRPC staat. Ze staan niet op dezelfde rij. Daarom is "SignalR of gRPC" meestal geen keuze tussen twee antwoorden. Het zijn antwoorden op twee verschillende vragen.

## SignalR of een kale WebSocket?
Begin met SignalR als je server op .NET draait en je zijn client kunt gebruiken. Je krijgt namen, groepen, opnieuw verbinden en een terugval cadeau.

Neem een kale WebSocket als de andere kant geen SignalR-client kan gebruiken. Denk aan een klein toestel, een programma in een taal zonder client, of een openbaar adres waar iedereen met zijn eigen hulpmiddelen verbindt. Ook in een spel, waar je zelf over elke byte beslist.

Wie de kale lijn neemt, schrijft de rest. Hoe zie ik wat voor bericht dit is? Wat als de lijn wegvalt? Hoe vind ik iedereen in één kamer? Je bouwt uiteindelijk je eigen kleine SignalR.

## SignalR of GraphQL subscriptions?
Deze twee zijn wel echt rivalen. Beide brengen nieuws naar een browser over een open lijn. Kijk dus naar wat je al hebt.

Spreekt je front-end al GraphQL, neem dan een subscription. Het nieuws heeft dan dezelfde types als je queries, de client vraagt alleen de velden die hij nodig heeft, en de cache van de client kan de wijziging meteen opnemen.

Spreekt je front-end REST, neem dan SignalR. Een heel schema toevoegen voor een paar live getallen is veel meubels voor een kleine kamer.

SignalR heeft ook iets wat een subscription niet heeft. De client kan methodes op de hub aanroepen, over dezelfde lijn. Voor een chat, een spel of samen tekenen is dat prettig, omdat beide kanten de hele tijd praten. Een subscription luistert alleen. Om iets te zeggen, stuur je een mutation.

## SignalR of server-sent events?
Spreekt alleen de server, dan zijn server-sent events misschien genoeg. Een voortgangsbalk, een nieuwsbalk, de tekst van een AI-assistent die woord voor woord verschijnt. Het is gewone HTTP, en de browser verbindt vanzelf opnieuw.

Spreken beide kanten, of heb je groepen nodig, neem dan SignalR.

## Streamen met gRPC of SignalR?
Vraag wie er aan de andere kant zit. Is het een service van jezelf? Dan gRPC. Het contract is streng, en beide kanten krijgen gemaakte code. Is het een browser? Dan SignalR.

Een voorbeeld. Driehonderd fietsen sturen hun batterijniveau naar je platform. Een tussenstation verzamelt ze en streamt ze naar je service met gRPC. Je service bewaart de waarden, en stuurt de kaart in de browser een update via SignalR. Hetzelfde nieuws reist over twee wegen, omdat de luisteraars verschillen.

## SignalR of een wachtrij?
Ze lijken op elkaar, omdat beide berichten bezorgen. Maar denk aan een radio en een brievenbus. SignalR is een radio. Wie luistert hoort het, wie niet luistert heeft het gemist. Een wachtrij is een brievenbus. De brief wacht tot iemand hem eruit haalt en ermee klaar is.

Dus de factuur na een rit gaat in de wachtrij. Het aantal vrije fietsen gaat over de radio.

En gewoon elke tien seconden opnieuw vragen? Dat is polling, en dat is geen schande. Mag het getal tien seconden oud zijn, en zijn er weinig gebruikers, dan is het het eenvoudigste dat werkt. Niemand moet een open verbinding beheren.

## Ze werken samen
In een echte toepassing vind je er vaak meerdere. Dit is één programma met vier deuren.

```csharp
builder.Services.AddGrpc();
builder.Services.AddSignalR();
builder.Services.AddGraphQLServer().AddQueryType<Query>();

app.MapGet("/stations", (StationService s) => s.AllAsync());
app.MapGraphQL();
app.MapHub<StationHub>("/live");
app.MapGrpcService<PricingService>();
```

Eerst worden de drie hulpmiddelen geregistreerd. Dan gaan de deuren open: een gewoon adres voor de stations, een voor GraphQL, een voor de hub, en een voor de gRPC-service. Achter elke deur staat dezelfde code voor de bedrijfsregels. De regel voor de prijs bestaat dus één keer, en niet vier keer.

Eén praktisch punt. gRPC heeft HTTP/2 nodig, en een WebSocket begint meestal met HTTP/1.1. Met HTTPS spreken client en server de versie vanzelf af, en is één poort genoeg. Zonder versleuteling, op je eigen computer, gebeurt die afspraak niet. Geef gRPC dan een eigen poort.

## Dezelfde fiets door elke deur
Volg één gebeurtenis. Een fiets wordt teruggebracht aan het station.

De app van de klant stuurt een post. Dat is REST, want het is één actie met één antwoord. De service vraagt het bedrag aan de prijsservice. Dat is gRPC, want beide zijn van jou en het moet snel. De rit wordt bewaard. De factuur gaat in een wachtrij, want die mag niet verloren gaan. En iedereen die naar de kaart kijkt, hoort "één vrije fiets meer", via SignalR.

Vier hulpmiddelen, en niemand moest winnen. Elk heeft het werk waar het goed in is.

## En buiten .NET?
SignalR hoort bij .NET, maar het idee bestaat overal. In Node gebruiken veel projecten Socket.IO. Dat is ook een bibliotheek, ook boven op een WebSocket, ook met kamers, en ook met long polling als reserve. De twee verstaan elkaar niet, omdat elk zijn eigen formaat heeft. In Go of Python zie je vaak een kale WebSocket met een kleine bibliotheek.

gRPC en GraphQL horen niet bij één taal. Dat is een van hun sterke punten. Een service in Go kan er een in C# aanroepen, vanuit hetzelfde proto-bestand.

## Veiligheid, voor allemaal
Een open lijn is geen reden om minder te controleren. De vraag wie je bent, wordt één keer gesteld, als de lijn opengaat. Wat je mag, moet bij elke aanroep gecontroleerd worden.

Een browser kan geen eigen headers aan een WebSocket toevoegen. Dus zet SignalR het token in het adres als het de lijn opent. GraphQL stuurt het in het eerste bericht. gRPC heeft eigen headers, met de naam metadata, en stuurt het bij elke aanroep mee.

Er is één valkuil. Een lijn kan langer open blijven dan een token geldig is. Iemand die om twaalf uur ontslagen werd, luistert om één uur misschien nog mee. Beperk dus hoelang een lijn mag duren, of sluit ze als iemand zijn toegang verliest.

## Zie je dit, dan is het
**`invoke` of `send` in de SignalR-client?** Met `invoke` wacht je op een antwoord van de hub. Met `send` niet.

**`IHubContext`?** Zo stuurt code buiten de hub een bericht, bijvoorbeeld een service die net een rit heeft bewaard.

**`[Subscribe]` en `ITopicEventSender` in .NET?** Dat is een GraphQL subscription. De eerste luistert naar een onderwerp, de tweede publiceert erop.

**`AddStackExchangeRedis` na `AddSignalR`?** Dat is de backplane. Die geeft berichten door tussen meerdere servers.

**`SkipNegotiation`?** Dan gaat de client meteen naar een WebSocket, zonder eerst te vragen. Er is dan geen terugval meer.

**`CloseOnAuthenticationExpiration`?** Dat sluit de lijn van SignalR op het moment dat het token vervalt. Standaard blijft ze open.

## Klopt dit?
**Q.** We hebben al SignalR, dus de REST-API kan weg. Klopt dat?

Het kan, maar je verliest veel. Een gewoon verzoek heeft een statuscode, een cache, een regel in het logboek en hulpmiddelen die iedereen kent. Gebruik de hub voor wat live is, en de API voor de rest.

**Q.** gRPC is het snelst, dus ik gebruik het overal. Klopt dat?

De tijd gaat meestal naar de database, niet naar de berichten. De winst is echt als je veel kleine aanroepen tussen services doet. Bij één aanroep per klik merkt niemand het verschil, en ben je de eenvoud van JSON kwijt.

**Q.** Ik moet één technologie kiezen voor het hele project. Klopt dat?

Nee. Je kiest per gesprek. Maar elk hulpmiddel moet geleerd, getest en onderhouden worden. Begin dus met het eenvoudigste, en voeg pas een ander toe als je kunt zeggen welk probleem het oplost.

## Als de leerkracht het vraagt
**Q.** Is SignalR een alternatief voor GraphQL?

Alleen voor een deel. GraphQL subscriptions en SignalR sturen allebei live nieuws naar een client, dus daar kies je. Voor queries en mutations is SignalR geen vervanging. Gebruikt de front-end al GraphQL, dan neem ik een subscription. Anders neem ik SignalR.

**Q.** Is SignalR een alternatief voor gRPC?

Meestal niet. gRPC is voor aanroepen tussen mijn eigen services, met een streng contract. SignalR is voor live berichten naar een browser, die gRPC niet rechtstreeks kan gebruiken. In één systeem werken ze vaak samen: gRPC achter de schermen, SignalR naar het scherm toe.

**Q.** Waarom SignalR, en niet gewoon een WebSocket?

Een WebSocket geeft me alleen een open lijn. SignalR geeft me namen van methodes, groepen, opnieuw verbinden en een terugval, en dat hoef ik niet zelf te onderhouden. Ik zou een kale WebSocket nemen als de andere kant geen SignalR-client kan gebruiken.

**Q.** Wanneer gebruik je een wachtrij in plaats van SignalR?

Als het bericht niet verloren mag gaan. SignalR bereikt alleen wie nu verbonden is, en bewaart niets. Een wachtrij houdt het bericht bij tot iemand het verwerkt heeft. Dus de factuur gaat in een wachtrij, en het aantal vrije fietsen gaat via SignalR.

**Q.** Wanneer is polling goed genoeg?

Als het nieuws een paar seconden oud mag zijn en er niet veel clients zijn. Dan is een verzoek om de tien seconden eenvoudig, makkelijk te testen, en moet niemand open verbindingen beheren. Moet het meteen, of zijn de meeste antwoorden leeg, dan neem ik een live verbinding.

```quiz
? Welke twee zijn echt alternatieven voor elkaar?
+ SignalR en GraphQL subscriptions
- SignalR en TCP
- gRPC en HTTP/2
! Beide brengen live nieuws naar een browser. Bij de andere paren is het ene op het andere gebouwd, of staat het er ver boven.
? Je front-end gebruikt al GraphQL en heeft live updates nodig. Wat past het best?
+ Een GraphQL subscription
- Een gRPC-stroom rechtstreeks naar de browser
- Een tweede front-end
! Het nieuws heeft dan dezelfde types als de queries, en de cache neemt het op.
? Na elke rit moet er een factuur verstuurd worden, zonder uitzondering. Wat gebruik je?
+ Een wachtrij
- Een SignalR-bericht
- Server-sent events
! Een wachtrij houdt het bericht bij tot het verwerkt is. SignalR bereikt alleen wie nu luistert.
? Een tussenstation van jezelf streamt meetwaarden naar je service. Wat past?
+ gRPC
- SignalR met een browser ertussen
- Een GraphQL mutation voor elke byte
! Beide kanten zijn van jou, dus een streng contract en een binaire stroom komen hier tot hun recht.
? Iemand verliest zijn toegang terwijl zijn verbinding nog open is. Wat doe je?
+ De lijn sluiten, of beperken hoelang ze mag duren
- Niets, het token lost het op
- De database herstarten
! Het token werd gecontroleerd toen de lijn openging. Daarna moet je zelf opletten.
```
