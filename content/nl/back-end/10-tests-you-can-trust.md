# Tests die je kunt vertrouwen
% Unit- en integratietests in .NET uitgelegd
> Een test is een belofte die je morgen opnieuw kunt controleren. Je leert wat je test, hoe je het schrijft, en hoe een test tegen je kan liegen.

## Arrange, act, assert
```csharp
public class PriceCalculatorTests
{
    [Theory]
    [InlineData(0, 1.00)]
    [InlineData(10, 2.50)]
    [InlineData(200, 20.00)]
    public void Price_follows_the_duration(int minutes, double expected)
    {
        var calculator = new PriceCalculator(start: 1.00m, perMinute: 0.15m, max: 20.00m);

        var price = calculator.For(TimeSpan.FromMinutes(minutes));

        Assert.Equal((decimal)expected, price);
    }
}
```

De test heeft drie delen. Je zet een berekening klaar met een startprijs, een prijs per minuut en een maximum. Je doet één ding: berekenen. En je vergelijkt het resultaat met wat je verwacht.

De theory loopt drie keer, met verschillende waarden. Nul minuten kost de startprijs. Tien minuten kost twee euro vijftig. Tweehonderd minuten zou eenendertig euro kosten, maar het maximum is twintig. Je test bewust de randen, want daar zitten fouten.

## Welke test waarvoor
Denk aan een piramide. Onderaan staan veel unittests. Ze controleren regels, zonder database, en ze duren milliseconden. In het midden staan minder integratietests. Ze controleren of endpoint, service en database samen passen. Bovenaan staan enkele tests door de hele app.

Test het framework niet. Dat een lijst een item kan toevoegen, is de taak van iemand anders. Test je eigen beslissingen.

## Nabootsingen
Een unittest mag niet afhangen van een betaaldienst of van de klok. Dus vervang je dat deel. Een stub geeft een vast antwoord. Een mock onthoudt ook hoe hij aangeroepen werd, zodat je kunt controleren of er een factuur verstuurd is. Een fake is een eenvoudige maar werkende versie, zoals een lijst in het geheugen.

```csharp
var clock = new FakeTimeProvider(new DateTimeOffset(2027, 3, 1, 9, 0, 0, TimeSpan.Zero));
var service = new RideService(rides, prices, clock);

var ride = await service.StartAsync(bikeId, default);
clock.Advance(TimeSpan.FromMinutes(10));
var result = await service.EndAsync(ride.Id, default);

Assert.Equal(2.50m, result.Price);
```

Deze test wacht geen tien minuten. De klok is een parameter, dus de test zet ze vooruit. Had de service zelf de systeemtijd gelezen, dan kon je dit niet goed testen.

## Integratietests
Met een web application factory start je je echte API in de test en stuur je echte HTTP-verzoeken. Je vervangt alleen wat erbuiten ligt, zoals de betaaldienst.

Gebruik dezelfde soort database als in productie, bijvoorbeeld in een tijdelijke container. De in memory provider van EF controleert geen relaties of unieke regels, en hij voert geen SQL uit. Een test kan daar groen zijn terwijl de echte database weigert.

## Zie je dit, dan is het
**`[Fact]`{fact}?** Dat is een test zonder parameters. Een theory heeft ze wel.

**`Mock<IPriceCalculator>`{mock van I price calculator} met `Setup`?** Dat vertelt de mock welk antwoord hij geeft.

**`Verify` met `Times.Once`?** Dat controleert of een methode precies één keer aangeroepen werd. Gebruik het voor effecten, zoals een mail versturen, en niet voor elke interne stap.

**`Assert.ThrowsAsync`?** Dat verwacht een fout van een bepaald type. Vergeet de await ervoor niet, anders is de test klaar voor er iets gebeurt.

**`IClassFixture`?** Dat deelt een dure start, zoals de testserver, tussen de tests in een klasse.

## Klopt dit?
**Q.** We hebben 90 procent coverage, dus er zijn weinig bugs. Klopt dat?

Nee. Coverage zegt dat een regel liep. Ze zegt niet dat iemand het resultaat controleerde. Probeer dit: verander een plus in een min en laat de tests lopen. Blijft alles groen, dan was die regel gedekt maar niet getest.

**Q.** Een test controleert dat de service eerst methode A aanroept, dan B en dan C. Goede test?

Meestal niet. Hij kopieert de binnenkant van de service. Verbeter je de code zonder het gedrag te veranderen, dan breekt de test. Controleer het resultaat, of een effect dat van buiten zichtbaar is.

**Q.** Mijn tests slagen één voor één, maar mislukken samen. Wat is er aan de hand?

Ze delen iets: een rij in de database, een statische variabele of een bestand. Geef elke test zijn eigen gegevens, of herstel de toestand voor elke test. Een test mag nooit van de volgorde afhangen.

## Waar hoort de wijziging?
**Q.** Een klant vindt een bug: een rit voorbij middernacht krijgt een negatieve prijs. Wat doe je eerst?

Schrijf een test die de fout toont, met een rit van tien voor middernacht tot tien erna. Zie hem mislukken. Herstel dan de code en zie hem slagen. De test blijft, dus deze fout kan niet onopgemerkt terugkomen. De waarschijnlijke oorzaak is een berekening met alleen de tijd en niet de datum.

**Q.** Ritten in het weekend krijgen tien procent korting. Welke tests voeg je toe?

Een rit op vrijdag zonder korting, en een op zaterdag met korting. Daarna de randen: een rit die op vrijdag begint en op zaterdag eindigt, en een weekendrit die het maximum bereikt. Voor de randen vraag je eerst wat de klant wil. Een test dwingt je om die beslissing te nemen.

**Q.** Alleen beheerders mogen een fiets verwijderen. Hoe test je dat?

Met een integratietest voor elke soort bezoeker. Zonder login verwacht je 401. Als klant verwacht je 403, en de fiets bestaat nog. Als beheerder verwacht je 204, en de fiets is weg. Met alleen de eerste twee zou je ook tevreden zijn met een endpoint dat altijd weigert.

## Als de leerkracht het vraagt
**Q.** Wat betekenen arrange, act en assert?

Het zijn de drie delen van een test. Eerst zet ik alles klaar, dan doe ik het ene ding dat ik wil testen, en dan controleer ik het resultaat. Heeft een test meerdere acts, dan zijn het meestal meerdere tests.

**Q.** Waarom vervang je de klok in een test?

Anders hangt het resultaat af van het moment waarop de test loopt. Met een nepklok beslis ik hoe laat het is. Zo kan ik tien minuten, of middernacht, testen zonder te wachten.

**Q.** Wat zegt code coverage je, en wat niet?

Het zegt me welke regels door een test uitgevoerd zijn. Het zegt niet of het resultaat gecontroleerd is. Lage coverage is dus een waarschuwing, maar hoge coverage is geen bewijs.

```quiz
? Wat doet een theory met drie rijen gegevens?
+ Ze voert dezelfde test drie keer uit met andere waarden
- Ze herhaalt de test tot hij slaagt
- Ze voert standaard drie tests tegelijk uit
! Het is een korte manier om de randen van een regel te controleren.
? Waarom krijgt de service een klok als parameter?
+ De test kan dan beslissen hoe laat het is
- De systeemklok is niet nauwkeurig genoeg
- De service wordt er een singleton door
! Niet wachten, en geen test die alleen om middernacht mislukt.
? Waarom is de in-memory provider van EF een zwakke keuze voor integratietests?
+ Hij dwingt relaties en unieke regels niet af zoals een echte database
- Hij is trager dan een echte database
- Hij kan geen objecten bewaren
! Je test kan slagen terwijl de echte database zou weigeren.
? Wat doe je eerst met een gemelde bug?
+ Een test schrijven die erdoor mislukt
- De coverage verhogen
- De test verwijderen die hem niet vond
! Dan weet je dat je de bug begrijpt, en dat je herstelling werkt.
```
