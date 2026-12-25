# Databases met EF Core
% EF Core uitgelegd: entities, migraties en query's
> Met Entity Framework Core werk je met tabellen alsof het objecten zijn. Dat is handig, zolang je weet welke SQL het voor je schrijft.

## De context
```csharp
public class BikeContext(DbContextOptions<BikeContext> options) : DbContext(options)
{
    public DbSet<Bike> Bikes => Set<Bike>();
    public DbSet<Ride> Rides => Set<Ride>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Bike>().HasIndex(b => b.FrameNumber).IsUnique();
        model.Entity<Ride>().Property(r => r.Price).HasPrecision(10, 2);
        model.Entity<Ride>()
            .HasOne(r => r.Bike).WithMany(b => b.Rides)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
```

De context is je gesprek met de database. Elke set staat voor een tabel. In de methode eronder schrijf je de regels. Het framenummer is uniek. De prijs heeft tien cijfers, waarvan twee na de komma. En een fiets met ritten kan niet verwijderd worden.

Gebruik decimal voor geld. Een double is binair en kan een getal zoals een tiende niet exact bewaren. De kleine fouten tellen op.

## Lezen
```csharp
var recent = await db.Rides
    .AsNoTracking()
    .Where(r => r.CustomerId == customerId)
    .OrderByDescending(r => r.StartedAt)
    .Select(r => new RideRow(r.Id, r.StartedAt, r.Bike.Name, r.Price))
    .Take(20)
    .ToListAsync(ct);
```

Tot de laatste regel is er nog niets gebeurd. Je bouwt alleen een vraag. To list async stuurt ze naar de database. De select zorgt dat alleen vier kolommen opgehaald worden. De naam van de fiets staat in een andere tabel, dus EF voegt zelf een join toe.

## Volgen en bewaren
Normaal onthoudt de context elk object dat hij laadde. Verander je er een, dan merkt hij dat. Save changes schrijft daarna alle wijzigingen in één transactie: ofwel lukt alles, ofwel gebeurt er niets.

Om alleen te lezen, heb je dat geheugen niet nodig. As no tracking zet het uit, en dat spaart tijd.

## Zie je dit, dan is het
**`Include()`?** Dat laadt ook een verwante tabel. Zonder include, en zonder select, is de navigatie-eigenschap leeg.

**`IQueryable`?** Dat is een vraag die nog niet gesteld is. Je kunt nog voorwaarden toevoegen.

**`IEnumerable` midden in een query?** Vanaf daar gebeurt het werk in het geheugen van je app. Staat dat voor de filter, dan wordt eerst de hele tabel opgehaald.

**`FromSql` met een dollarteken voor de tekst?** Dat is SQL die je zelf schrijft. EF maakt parameters van de waarden, dus deze vorm is veilig.

**`Add-Migration`, of `dotnet ef migrations add`?** Dat vergelijkt je klassen met de laatste snapshot, en schrijft het verschil als code.

**Een `RowVersion`?** Dat is een getal dat bij elke update verandert. Het merkt op dat iemand anders de rij intussen veranderde.

## Relaties
Eén station heeft veel fietsen: één op veel. De fiets bevat het id van het station, de foreign key. Een fiets kan veel labels hebben, en een label veel fietsen: veel op veel. Daar is een tabel tussenin voor nodig. EF kan die tabel voor je maken.

Wat gebeurt er als je de ene kant verwijdert? Met cascade gaan de kinderen mee weg. Met restrict weigert de database. Met set null blijven de kinderen achter zonder ouder. Denk hier goed over na. Verwijder je een fiets, dan mogen de facturen niet verdwijnen.

## Klopt dit?
**Q.** Ik laad alle ritten, en loop er dan doorheen om bij elke rit de fiets te lezen. Is dat een probleem?

Het kan het N plus één probleem zijn. Met lazy loading aan stuurt elke stap van de lus een eigen query. Duizend ritten geven dan duizend en één queries. Gebruik include, of beter, selecteer alleen de velden die je nodig hebt.

**Q.** Ik roep eerst to list aan en filter daarna. Het resultaat is hetzelfde, dus het maakt niet uit. Klopt dat?

Het resultaat is hetzelfde, maar de weg niet. To list haalt de hele tabel op. Je app gooit daarna het meeste weg. Zet de filter voor to list, en de database doet het werk met haar index.

**Q.** Ik bouw SQL door tekst te plakken aan het zoekwoord van de gebruiker. Het werkt. Wat is er mis?

Het staat open voor SQL-injectie. Iemand typt een stuk SQL in plaats van een naam, en je database voert het uit. Gebruik altijd parameters. LINQ doet dat voor jou.

## Relationeel of document?
Een relationele database zoals PostgreSQL is sterk in relaties, regels en transacties. Betalingen en ritten horen daar. Een documentdatabase is sterk in gegevens waarvan de vorm verschilt, of die je altijd als geheel leest, zoals sensormetingen van verschillende soorten fietsen. Je kunt beide in één product gebruiken, maar elke extra database moet ook onderhouden worden. Heb dus een reden.

## Waar hoort de wijziging?
**Q.** Elke fiets krijgt een kleur. Wat zijn je stappen?

Voeg de eigenschap toe aan de klasse. Beslis wat bestaande fietsen krijgen, bijvoorbeeld "onbekend". Maak een migratie en lees ze voor je ze uitvoert. Voeg de kleur toe aan de klassen voor verzoek en antwoord. Pas daarna het endpoint en de test aan. Verander nooit een migratie die al ergens anders gelopen heeft. Maak een nieuwe.

**Q.** Twee medewerkers veranderen dezelfde fiets, en de eerste wijziging gaat verloren. Hoe voorkom je dat?

Voeg een row version toe aan de fiets. De update werkt dan alleen als de versie nog dezelfde is. Is dat niet zo, dan gooit EF een concurrency exception. Geef een 409 terug, en laat de medewerker de nieuwe waarden bekijken voor een nieuwe poging.

**Q.** Een rit starten moet twee dingen veranderen: de rit wordt aangemaakt en de fiets is niet meer beschikbaar. Hoe hou je die samen?

Maak beide wijzigingen in dezelfde context en roep save changes één keer aan. Dat is één transactie. Heb je twee aanroepen nodig, of losse SQL ertussen, start dan zelf een transactie. En laat een regel in de database waken over twee lopende ritten voor één fiets, want twee klanten kunnen op hetzelfde moment tikken.

## Als de leerkracht het vraagt
**Q.** Wat is een ORM?

Een object relational mapper vertaalt tussen tabellen en objecten. Entity Framework is er een. Ik schrijf LINQ in C#, en het maakt er SQL van. Dat spaart veel werk, maar ik moet nog altijd naar de SQL kijken die eruit komt.

**Q.** Wat is een migratie?

Een migratie is een wijziging aan de database, geschreven als code. Ze heeft een weg vooruit en een weg terug. Omdat ze in Git staat, kan elke collega en elke server de database naar dezelfde versie brengen.

**Q.** Wat is een index, en wat kost hij?

Een index is zoals die achteraan in een boek. De database vindt een rij zonder de hele tabel te lezen. De prijs is extra ruimte, en wat meer werk bij elke insert en update. Dus maak ik er een voor vragen die echt vaak gesteld worden.

**Q.** Hoe voorkom je SQL-injectie?

Door invoer nooit in de tekst van een query te plakken. Ik gebruik parameters. Dan behandelt de database de invoer als een waarde, en nooit als een opdracht. LINQ doet dit voor mij.

```quiz
? Wanneer stuurt EF Core deze query naar de database?
+ Bij `ToListAsync()`, of een andere aanroep die het resultaat nodig heeft
- Bij `Where()`
- Zodra de context gemaakt is
! Tot dan beschrijf je alleen de vraag.
? Welk type gebruik je voor een prijs?
+ `decimal`
- `double`
- `float`
! Decimal bewaart decimale breuken exact. De andere zijn binaire benaderingen.
? Wat doet `AsNoTracking()`?
+ De context onthoudt de geladen objecten niet
- Het zet transacties uit
- Het verbergt de query uit de log
! Ideaal om te lezen. Om een object te veranderen en te bewaren, heb je tracking wel nodig.
? Een migratie heeft al in productie gelopen en bevat een fout. Wat doe je?
+ Een nieuwe migratie maken die ze verbetert
- De oude migratie aanpassen
- De tabel met migraties verwijderen
! Productie voert de oude niet opnieuw uit, dus je wijziging zou nooit aankomen.
```
