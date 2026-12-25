# Hoelang leeft een object?
% Singleton, scoped en transient eenvoudig uitgelegd
> Singleton, scoped, transient. Drie woorden die iedereen vanbuiten leert en weinigen kunnen uitleggen. Na deze les kun jij het, met een keuken als voorbeeld.

## Wie maakt de objecten
In .NET schrijf je zelden "new" voor een service. Je vertelt de container één keer welke services er bestaan. Heeft een klasse er een nodig, dan maakt de container die en geeft hem door. Dat roept een vraag op. Krijgt iedereen hetzelfde object, of krijgt iedereen een eigen?

Het antwoord heet de levensduur. Die zegt hoelang één object bewaard en gedeeld wordt.

## Het restaurant
Stel je een restaurant voor. Er is één oven. Elke tafel gebruikt hem, de hele avond. Dat is een singleton.

Elke tafel heeft een eigen bestelbon. Iedereen aan die tafel schrijft op dezelfde bon. Gaan de gasten weg, dan gaat de bon in de vuilnisbak. Dat is scoped. In een web-API is één verzoek één tafel.

En telkens als iemand een papieren servet nodig heeft, krijgt die een nieuw. Dat is transient.

```csharp
builder.Services.AddSingleton<IPriceTable, PriceTable>();   // one oven
builder.Services.AddScoped<IRideService, RideService>();    // one slip per table
builder.Services.AddTransient<IReceipt, Receipt>();         // a new napkin every time
```

## Hoe je kiest

- Onthoudt het iets over dit verzoek, of gebruikt het de database? Kies dan scoped.
- Is het duur om te maken, en veilig als veel threads het tegelijk gebruiken? Kies dan singleton.
- Is het klein, goedkoop en zonder geheugen? Dan is transient prima.

Twijfel je? Neem scoped. Dat is de veiligste keuze in een web-API.

## De oven die een bon bijhoudt
Nu de fout die iedereen één keer maakt. Een singleton vraagt in zijn constructor iets dat scoped is. De oven grijpt de bon van de eerste tafel en laat hem nooit meer los. Tafel twee krijgt nu eten op de bon van tafel één.

Het scoped object zit gevangen. Daarom heet dit een captive dependency. Tijdens het ontwikkelen weigert .NET te starten en zegt het je.

Wat doe je als een singleton echt de database nodig heeft? Dan maakt hij zelf een scope, gebruikt die even, en gooit hem weg.

```csharp
public class NightlyCleaner(IServiceScopeFactory scopes)
{
    public async Task CleanAsync(CancellationToken ct)
    {
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<BikeContext>();
        await db.Reservations.Where(r => r.IsOld).ExecuteDeleteAsync(ct);
    }
}
```

De schoonmaker leeft even lang als de app. De databasecontext leeft alleen tussen de accolades. Het woord "using" zorgt dat hij op het einde opgeruimd wordt.

## Zie je dit, dan is het
**"Cannot consume scoped service from singleton"?** Dat is de oven met de bon.

**`IDisposable`?** Dat is een object dat iets moet opruimen, zoals een verbinding. De container ruimt het op als zijn scope eindigt.

**"Unable to resolve service for type"?** Iemand vraagt een service die je nooit geregistreerd hebt.

## Klopt dit?
**Q.** Binnen één verzoek vragen twee klassen dezelfde scoped service. Ze krijgen elk een eigen. Klopt dat?

Nee. Binnen één verzoek delen ze één object. Dat is handig: beide klassen werken met dezelfde databasecontext, dus één keer bewaren dekt de wijzigingen van allebei.

**Q.** Mijn singleton telt bezoekers met een gewoon getal en plus plus. Wat kan er misgaan?

Twee verzoeken kunnen op hetzelfde moment hetzelfde getal lezen, en allebei hetzelfde resultaat terugschrijven. Eén bezoeker is dan weg. Iedereen deelt een singleton, dus zijn geheugen moet beschermd worden, bijvoorbeeld met `Interlocked.Increment`.

## Als de leerkracht het vraagt
**Q.** Wat is dependency injection?

Een klasse maakt de dingen die ze nodig heeft niet zelf, maar vraagt ze in haar constructor. Een container levert ze. Daardoor is de klasse makkelijk te testen, want in een test kan ik haar iets anders geven.

**Q.** Wat is het verschil tussen singleton, scoped en transient?

Het gaat over hoelang één object gedeeld wordt. Een singleton is één object voor de hele app. Scoped is één object per verzoek. Transient is een nieuw object telkens als iemand erom vraagt. Een databasecontext is scoped, en een cache is meestal een singleton.

**Q.** Waarom mag een singleton een scoped service niet rechtstreeks gebruiken?

De singleton leeft even lang als de app, dus hij zou het scoped object voor altijd vasthouden en delen tussen alle verzoeken. Een databasecontext kan daar niet tegen. De oplossing is een scope maken binnen de singleton, op het moment dat het nodig is.

```quiz
? Wat is één scope in een web-API?
+ Eén verzoek
- Eén gebruiker
- Eén dag
! Elk verzoek krijgt een verse set scoped objecten, ook van dezelfde gebruiker.
? Wat is een captive dependency?
+ Een kort levend object dat vastgehouden wordt door een lang levend
- Een service die niemand gebruikt
- Een object dat twee keer gemaakt is
! De oven houdt de bon van de eerste tafel bij.
? Welke levensduur kies je bij twijfel, in een web-API?
+ Scoped
- Singleton
- Static
! Er wordt niets gedeeld tussen verzoeken, dus er kan niets lekken van het ene naar het andere.
```
