# Wat staat op wat
% Is SignalR een WebSocket? Hoe SignalR, gRPC, GraphQL en HTTP samenhangen
> SignalR, WebSocket, gRPC, GraphQL en HTTP worden vaak in één adem genoemd, alsof je een van de vijf moet kiezen. Maar het zijn geen vijf dezelfde dingen. Sommige staan boven op de andere. In deze les bouw je de stapel op, vanaf de kabel.

## Drie vragen die de mist wegblazen
Stel bij elke naam die je hoort drie vragen. Wat draagt het? Wat voegt het toe? En wie kan het spreken?

Vergelijk het met bellen naar een bedrijf. Er is een telefoonlijn. Er is een manier om die te gebruiken, zoals een gesprek of een sms. En er is wat je zegt, misschien met een onthaal dat je met de juiste kamer verbindt. Niemand vraagt of je het onthaal moet kiezen of de telefoonlijn. Het onthaal gebruikt de lijn.

Hier is het net zo. HTTP en WebSocket zijn manieren om de lijn te gebruiken. SignalR is het onthaal. GraphQL is een manier van vragen. En gRPC is een eigen lijn tussen kantoren, met vaste formulieren.

## Onderaan: een verbinding
Onderaan is er een verbinding tussen twee machines. Voor het grootste deel van het web is dat TCP. Dat belooft één ding: de bytes komen aan, en in de juiste volgorde. Het weet niet wat een verzoek is, of een bericht. Het verplaatst alleen bytes.

Dus elk hulpmiddel daarboven moet twee dingen afspreken. Waar begint en eindigt een bericht? En wie mag wanneer spreken? Zo'n geheel van afspraken heet een protocol.

## HTTP: jij vraagt, ik antwoord
HTTP is het protocol van het web. De client stuurt een verzoek, met een methode, een adres, headers en soms een body. De server stuurt één antwoord, met een statuscode. Dan is dat gesprek voorbij.

De belangrijke regel is dat de client altijd begint. De server kan niet plots iets zeggen. Wordt er een fiets teruggebracht, en vraagt niemand ernaar, dan hoort niemand het.

Er zijn versies. In HTTP/1.1 wachten de verzoeken op één verbinding op elkaar. In HTTP/2 delen er veel tegelijk één verbinding, elk in zijn eigen stroom. Onthoud dat woord, stroom. gRPC heeft het straks nodig.

## WebSocket: de lijn blijft open
Een WebSocket is ook een protocol, naast HTTP. Het lost dat ene probleem op: beide kanten kunnen spreken, op elk moment, zolang de lijn open is.

Het begint wel met HTTP. De browser stuurt een gewoon verzoek, met een header die om een upgrade vraagt.

```http
GET /live HTTP/1.1
Host: bikes.example
Upgrade: websocket
Connection: Upgrade
```

Het verzoek vraagt de server om verder te gaan als WebSocket. Gaat de server akkoord, dan antwoordt hij met status 101, wisselen van protocol. Vanaf dan spreekt dezelfde verbinding geen HTTP meer. Daarom raakt ze door de meeste bedrijfsnetwerken, en daarom kan ze dezelfde poort gebruiken als je website.

Merk nu op hoe weinig je krijgt. Een WebSocket draagt berichten met tekst of bytes. Dat is alles. Hij weet niet wat een methode is, of een groep, of een gebruiker. Na een tunnel komt hij niet vanzelf terug. Dat moet je allemaal zelf bouwen, of je neemt iets dat het al gebouwd heeft.

## SignalR: een bibliotheek daarbovenop
En dat iets is SignalR. Dus, is SignalR een WebSocket? Nee. SignalR is een bibliotheek van Microsoft die een WebSocket gebruikt. Ze bestaat uit twee helften: een in je .NET-server, en een in de client, bijvoorbeeld een pakket voor JavaScript.

Wat voegt ze toe aan de kale lijn? Namen voor methodes, zodat de server bij de client "free bikes" kan aanroepen, met argumenten. Groepen, zodat je iedereen bereikt die één station volgt. Een connection id, en de gebruiker die erbij hoort. Opnieuw verbinden, als je dat aanzet. En een plan B.

Dat plan B telt. Als een client verbinding maakt, vraagt SignalR eerst aan de server wat er kan. Die stap heet onderhandelen. Werkt een WebSocket, dan neemt het die. Zo niet, dan gebruikt het server-sent events, waarbij de server één HTTP-antwoord openhoudt en erin blijft schrijven. En lukt zelfs dat niet, dan gebruikt het long polling. Dan vraagt de client, wacht de server tot er nieuws is, en vraagt de client opnieuw.

Je code verandert niet. Je schrijft "stuur dit naar de groep", en SignalR beslist hoe het reist.

Er is één gevolg dat mensen verrast. Een gewone WebSocket-client kan niet zomaar met een SignalR-hub praten. SignalR zet zijn eigen kleine formaat in de berichten, met de naam van de methode en de argumenten. Aan de andere kant heb je dus ook een SignalR-client nodig.

## GraphQL: een manier van vragen
GraphQL is een ander soort ding. Het is geen lijn, en ook geen protocol voor een lijn. Het is een taal om gegevens te vragen, met een schema dat zegt wat er bestaat. Hoe de vraag reist, maakt het nauwelijks uit.

Een query en een mutation gaan meestal als een gewoon HTTP-verzoek. Je vraagt één keer, je krijgt één antwoord.

Een subscription is anders. Daar is het antwoord een reeks: zeg het me telkens als er een fiets terugkomt. Daarvoor heb je een lijn nodig die open blijft. Dus zet GraphQL zijn subscriptions meestal op een WebSocket, of op server-sent events.

Dit is dus het verband dat je zocht. "GraphQL over een WebSocket" en "SignalR over een WebSocket" zijn buren. Ze gebruiken dezelfde soort lijn. Op die lijn spreekt elk zijn eigen taal. GraphQL stuurt resultaten die in een schema passen. SignalR stuurt aanroepen van een methode.

## gRPC: gebouwd op HTTP/2
En gRPC? Dat gebruikt helemaal geen WebSocket. Het is een framework om een methode op een andere machine aan te roepen. Het contract staat in een proto-bestand, de berichten zijn binair, en alles reist over HTTP/2.

Maar gRPC kan ook streamen, in beide richtingen. Hoe, zonder WebSocket? Via de stromen van HTTP/2. Elke aanroep krijgt zijn eigen stroom, en die mag open blijven terwijl er berichten heen en weer gaan. Dus HTTP/2 geeft aan gRPC wat een WebSocket aan SignalR geeft.

Waarom kan een browser het dan niet gebruiken? Omdat de code in een webpagina niet zo dicht bij HTTP/2 komt. Ze kan een verzoek sturen en een antwoord lezen, maar ze kan de losse frames niet sturen, of de laatste headers lezen die gRPC voor zijn status gebruikt. gRPC-Web vertaalt ertussenin. Dat kan een losse aanroep, en een stroom van de server, maar geen stroom van de client.

## Het hele plaatje
Van onder naar boven gaat het zo.

- TCP verplaatst de bytes, op volgorde.
- HTTP voegt vragen en antwoorden toe.
- Een WebSocket begint als HTTP en blijft dan open voor beide kanten.
- SignalR gebruikt de WebSocket, en voegt methodes, groepen en een plan B toe.
- GraphQL stelt zijn vragen over HTTP, en zet zijn subscriptions op een open lijn.
- gRPC gebruikt HTTP/2, en voegt contracten en binaire berichten toe.

Kun je deze lijst in je eigen woorden zeggen, dan is de mist weg.

## Zie je dit, dan is het
**`MapHub`, `MapGrpcService` en `MapGraphQL` in één `Program.cs`?** Dat is één toepassing met drie deuren. Dat mag, en het is heel gewoon. Ze delen dezelfde services en dezelfde database.

**`/negotiate` in het netwerktabblad?** Dat is SignalR, dat vraagt welke manieren er kunnen. De WebSocket volgt er meteen op.

**Status `101`?** Dat is een upgrade van HTTP naar een WebSocket die gelukt is. Het is geen fout.

**`text/event-stream`?** Dat zijn server-sent events. De server blijft schrijven in één antwoord. Veel antwoorden van AI-assistenten komen zo binnen.

**`application/grpc`?** Dat is een aanroep van gRPC. In de browser zie je misschien de versie met "web" op het einde, en dan zit er een vertaler tussen.

**`graphql-transport-ws`{graphql transport W S}?** Dat is de naam van de afspraak voor GraphQL over een WebSocket. Beide kanten moeten dezelfde kennen, of de verbinding sluit meteen.

## Klopt dit?
**Q.** SignalR is de Microsoft-versie van WebSocket. Klopt dat?

Nee. WebSocket is een protocol, een open afspraak die elke browser kent. SignalR is een bibliotheek die het gebruikt, samen met twee andere manieren als reserve. Zonder WebSockets werkt SignalR nog steeds, alleen minder vlot.

**Q.** GraphQL vervangt HTTP. Klopt dat?

Nee, het rijdt erop mee. Een query is meestal een post naar één adres, met de vraag in de body. Het vervangt een reeks REST-adressen, niet het protocol eronder.

**Q.** gRPC kan in beide richtingen streamen, dus het gebruikt vanbinnen WebSockets. Klopt dat?

Nee. Het gebruikt de stromen van HTTP/2. Het resultaat voelt hetzelfde, een open gesprek in twee richtingen, maar de weg is een andere.

**Q.** Met een open verbinding heb ik HTTP niet meer nodig. Klopt dat?

Toch wel. De verbinding zelf begint met HTTP. En voor een lijst, een bestand of een login is een gewoon verzoek eenvoudiger: het heeft een statuscode, het kan in een cache, en het is makkelijk te testen.

## Als de leerkracht het vraagt
**Q.** Is SignalR een WebSocket?

Nee, SignalR is een bibliotheek die een WebSocket gebruikt als dat kan. Een WebSocket is alleen een open lijn voor berichten. SignalR voegt namen van methodes toe, groepen, opnieuw verbinden, en een terugval op server-sent events of long polling.

**Q.** Wat is het verband tussen GraphQL en WebSockets?

GraphQL is een taal om gegevens te vragen, en schrijft niet voor hoe die reizen. Queries en mutations gaan meestal over HTTP. Subscriptions hebben een lijn nodig die open blijft, dus die lopen meestal over een WebSocket of server-sent events.

**Q.** Hoe kan gRPC streamen zonder WebSocket?

Het draait op HTTP/2, waar één verbinding veel stromen tegelijk draagt. Elke aanroep heeft zijn eigen stroom, en die kan open blijven terwijl beide kanten berichten sturen. Een browser kan die stromen niet zelf sturen, dus heeft hij gRPC-Web nodig.

**Q.** Wat gebeurt er als een WebSocket opent?

De client stuurt een gewoon HTTP-verzoek met een header die om een upgrade vraagt. De server antwoordt met status 101. Daarna draagt dezelfde verbinding berichten in beide richtingen, tot een van beide kanten ze sluit.

```quiz
? Wat is SignalR?
+ Een bibliotheek die een WebSocket gebruikt als dat kan
- Een ander woord voor WebSocket
- Een protocol dat HTTP vervangt
! Het voegt methodes, groepen en een terugval toe aan de kale lijn.
? Wat draagt een subscription van GraphQL in de meeste projecten?
+ Een WebSocket of server-sent events
- Een proto-bestand
- Elke seconde een nieuw HTTP-verzoek
! Er is een lijn nodig die open blijft. GraphQL zelf schrijft niet voor welke.
? Hoe houdt gRPC een gesprek in beide richtingen gaande?
+ Met de stromen van HTTP/2
- Met een WebSocket vanbinnen
- Met long polling
! Elke aanroep heeft zijn eigen stroom op één verbinding.
? Waarom kan een gewone WebSocket-client niet zomaar met een SignalR-hub praten?
+ SignalR zet zijn eigen formaat in de berichten
- Een hub weigert elke browser
- Een WebSocket kan alleen bytes dragen
! Beide kanten moeten weten hoe de methode en haar argumenten zijn opgeschreven.
? Wat betekent status 101?
+ De verbinding gaat verder als een ander protocol
- De pagina is niet gevonden
- De server heeft het te druk
! Zo begint een WebSocket: als een HTTP-verzoek dat een upgrade krijgt.
```
