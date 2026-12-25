# GraphQL in .NET
% GraphQL in .NET: query's, mutations en data loaders
> Met GraphQL kiezen clients hun eigen velden. In .NET bouw je dit met Hot Chocolate. Je leert de code lezen, ze snel houden, en de gaten dichten die zoveel vrijheid maakt.

## Van klasse naar schema
```csharp
builder.Services
    .AddGraphQLServer()
    .AddQueryType<Query>()
    .AddMutationType<Mutation>()
    .AddProjections()
    .AddFiltering()
    .AddSorting();

app.MapGraphQL();

public class Query
{
    [UsePaging]
    [UseProjection]
    [UseFiltering]
    [UseSorting]
    public IQueryable<Bike> GetBikes(BikeContext db) => db.Bikes;
}
```

De methode heet "get bikes", en in het schema wordt dat "bikes". Ze geeft een vraag voor de database terug die nog niet gesteld is. De attributen vullen die vraag aan: een pagina, alleen de gevraagde kolommen, een filter en een volgorde. Pas daarna gaat ze naar de database.

De volgorde van de attributen telt. Eerst paging, dan projection, dan filtering, dan sorting. In een andere volgorde klopt het schema of het resultaat niet.

Een query van een client ziet er dan zo uit.

```graphql
query FreeBikes($station: Int!) {
  bikes(first: 20, where: { stationId: { eq: $station }, isFree: { eq: true } }) {
    nodes { id name }
    pageInfo { hasNextPage endCursor }
  }
}
```

De client vraagt hoogstens twintig vrije fietsen aan één station. Van elke fiets wil hij het id en de naam. De page info vertelt of er nog meer is, en vanaf welk punt je verdergaat.

## Mutations
Een mutation verandert iets. Geef ze één inputobject, en geef het gewijzigde object terug. De client kan zijn scherm dan meteen bijwerken.

Verwachte fouten horen ook in het schema. "Deze fiets is al in gebruik" is geen crash, maar een normale uitkomst. Zet je die in het type van het antwoord, dan weet de client welke uitkomsten hij moet opvangen.

## Zie je dit, dan is het
**`[UseProjection]`{use projection}?** Dan worden alleen de gevraagde kolommen opgehaald, in plaats van de hele rij.

**`[Parent]`{parent}?** Dat is het object waar dit veld bij hoort. Vanaf de fiets kom je bij haar station.

**Een `BatchDataLoader`?** Dat verzamelt ids en haalt ze op in één query. Het voorkomt één query per rij.

**`[Authorize]`{authorize} op een veld?** Dan is alleen dat veld beschermd. De rest van het object blijft beschikbaar.

**`__schema`{schema} of `__type`{type} in een query?** Dat is introspection. De client vraagt de API om zichzelf te beschrijven. Hulpmiddelen gebruiken dit voor automatische aanvulling.

**Twee keer hetzelfde veld, met een naam en een dubbelepunt ervoor?** Dat is een alias. Je kunt het eerste en het tweede station in één query opvragen.

**`@include(if: $details)`{include, if details}?** Dat is een directive. Het veld wordt alleen gestuurd als de variabele true is.

## Vrijheid heeft een prijs
Een REST-client kan alleen vragen wat jij bouwde. Een GraphQL-client kan dingen combineren. Een fiets heeft een station, een station heeft fietsen, en elke fiets heeft weer een station. Met tien niveaus diep kan één kleine query je server platleggen.

Stel dus grenzen. Beperk de diepte, de grootte van een pagina en de kost van een query. Voor je eigen app kun je verder gaan en alleen queries aanvaarden die je vooraf registreerde.

Beveiliging werkt per veld, en niet per adres. Er is maar één adres, dus een regel op het adres beschermt niets in het bijzonder.

## Klopt dit?
**Q.** GraphQL is sneller dan REST. Klopt dat?

Niet vanzelf. Het kan verzoeken uitsparen, want één query brengt alles mee. Maar een ongelukkige query is trager dan een goed gemaakt endpoint. En cachen op adres werkt niet, want alle queries gaan naar hetzelfde adres. Kies GraphQL als veel verschillende clients andere velden nodig hebben.

**Q.** Het antwoord heeft status 200, dus ik kan de gegevens gebruiken. Klopt dat?

Niet altijd. GraphQL kan een deel van de gegevens teruggeven samen met een lijst fouten. Een veld dat mislukte, is null, en de fout vertelt welk. Kijk altijd naar beide.

**Q.** Ik zet het attribuut authorize op de query voor fietsen. De onderhoudskosten zijn nu ook overal beschermd. Klopt dat?

Nee. Een station heeft ook fietsen, en langs die weg zijn de kosten nog zichtbaar. Zet de regel op het veld voor de kosten zelf. Dan maakt het niet uit hoe de client er kwam.

## Waar hoort de wijziging?
**Q.** Een fiets moet het aantal ritten tonen. Hoe doe je dat zonder de lijst te vertragen?

Voeg een veld toe dat pas berekend wordt als een client erom vraagt. Gebruik een DataLoader die de ritten voor alle gevraagde fietsen in één keer telt, gegroepeerd per fiets. Geef nul terug voor fietsen zonder ritten, want die komen niet voor in de groepen.

**Q.** De naam van een veld is fout, maar apps bij gebruikers gebruiken hem. Wat doe je?

Voeg het nieuwe veld toe naast het oude, en markeer het oude als deprecated, met een reden. Hulpmiddelen waarschuwen dan ontwikkelaars. Verwijder het pas als je ziet dat niemand het nog gebruikt. GraphQL heeft meestal geen versienummer, want het schema groeit op deze manier.

**Q.** De klant wil een live lijst met vrije fietsen. Welk deel voeg je toe?

Een subscription. De service publiceert een event als een rit begint of eindigt. De client laadt eerst de lijst met een query, en volgt daarna de wijzigingen. Na een verloren verbinding laadt hij de lijst opnieuw.

## Als de leerkracht het vraagt
**Q.** Wat is GraphQL?

Een vraagtaal voor een API. Er is één adres, en de client zegt precies welke velden hij wil. Het schema beschrijft wat mogelijk is, met types. Dat is handig als verschillende clients andere gegevens nodig hebben.

**Q.** Wat zijn een query, een mutation en een subscription?

Een query leest, een mutation wijzigt iets, en een subscription houdt de lijn open, zodat de server nieuws kan sturen. In REST-termen zijn het een get, een post, en een live verbinding.

**Q.** Wat lost een data loader op?

Het N plus één probleem. Vragen twintig fietsen elk hun station op, dan verzamelt de data loader eerst alle id's, en haalt hij de stations daarna op in één query. Hij onthoudt ze ook tijdens dat verzoek.

```quiz
? Wat voorkomt `[UseProjection]`?
+ Dat ongebruikte kolommen uit de database opgehaald worden
- Dat een client te veel rijen vraagt
- Dat een veld null is
! Het aantal rijen beperken is de taak van paging.
? Waar bescherm je een gevoelig veld in GraphQL?
+ Op het veld zelf
- Op het adres `/graphql`
- In de query van de client
! Er kunnen meerdere wegen naar hetzelfde veld zijn. De regel hoort bij de bestemming.
? Waarom beperk je de diepte van een query?
+ Geneste relaties kunnen één kleine query heel duur maken
- GraphQL ondersteunt drie niveaus
- Diepe queries zijn geen geldige JSON
! Een fiets heeft een station, dat fietsen heeft, die een station hebben, enzovoort.
? Hoe hernoem je een veld dat anderen gebruiken?
+ Het nieuwe toevoegen en het oude als deprecated markeren
- Het hernoemen en een mail sturen
- Een tweede server starten
! Beide werken naast elkaar tot niemand het oude nog gebruikt.
```
