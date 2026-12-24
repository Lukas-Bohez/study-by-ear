# MongoDB, entities en het N+1-probleem
% MongoDB en het N+1-probleem uitgelegd
> De database is het geheugen van je app. Je leert hoe een document zijn vorm krijgt, hoe een index een zoekopdracht snel maakt, en hoe één onschuldige lijst veertig queries kan veroorzaken.

## Documenten
MongoDB bewaart documenten in collections. Een document lijkt op JSON, en het kan lijsten en geneste objecten bevatten. Elk document heeft een `_id`{underscore id}. MongoDB maakt daar een object id voor, tenzij je er zelf een geeft.

De database dwingt niet elk document in dezelfde vorm. Dat is handig, en ook een valkuil. Na een jaar ontbreekt in de helft van je documenten misschien een veld dat je code verwacht. Je applicatie bewaakt dus de vorm.

```ts
@Entity('robots')
export class RobotEntity {
  @ObjectIdColumn()
  _id: ObjectId

  @Index({ unique: true })
  @Column()
  serial: string

  @Column()
  companyId: string

  @Column({ default: 'AVAILABLE' })
  status: RobotStatus
}
```

Deze entity beschrijft een robot. Het serienummer heeft een unieke index, dus de database zelf weigert een dubbel. Het bedrijf is bewaard als een id.

## Inbedden of verwijzen
Je kunt gegevens in een document zetten, of naar een ander document wijzen. Stel één vraag: heb je het altijd samen nodig, en hoort het alleen bij deze ouder? De stappen van één herstelling horen in die herstelling. Een bedrijf heeft een eigen leven, en veel robots wijzen ernaar. Dus daar verwijs je naar.

Bed geen lijst in die blijft groeien. Een document mag maximaal 16 megabyte groot zijn, en het wordt lang daarvoor traag.

## Snel zoeken
Zonder index leest de database elk document om de juiste te vinden. Met een index zoekt ze de waarde op in een gesorteerde structuur, net zoals het register achteraan in een boek.

Zet indexen op velden waarop je vaak filtert of sorteert. Een index is niet gratis. Elke schrijfactie moet ook de index bijwerken. Bij een gecombineerde index telt de volgorde. Een index op bedrijf en dan status helpt een zoekopdracht op bedrijf, of op beide. Hij helpt een zoekopdracht op alleen status niet.

## Zie je dit, dan is het
**`$set`{dollar set}?** Dan veranderen alleen de velden die je noemt. De rest van het document blijft staan.

**`$in`{dollar in}?** Dat vindt alles waarvan de waarde in een lijst staat.

**`$lt`{dollar el tee} en `$gte`{dollar gee tee ee}?** Dat betekent kleiner dan, en groter dan of gelijk aan.

**`$exists: false`{dollar exists, false}?** Dat vindt documenten die het veld helemaal niet hebben. Je ziet het vaak in een migratie.

**Een `up` en een `down` in één klasse?** Dat is een migratie. Up voert de wijziging uit, down draait ze terug. De database onthoudt welke migraties gelopen hebben.

**`upsert: true`{upsert, true}?** Dat werkt het document bij als het bestaat, en maakt het aan als het niet bestaat.

## Het N+1-probleem
Stel je een lijst van veertig robots voor, met de naam van het bedrijf achter elke robot. De eerste query haalt de robots op. Daarna loopt het resolve field voor het bedrijf één keer per robot. Dat is één query plus veertig andere. De code ziet er netjes uit, en toch is de pagina traag.

Een DataLoader lost dit op. Hij wacht een heel kort moment, verzamelt alle ids die opgevraagd worden, en haalt ze in één keer op.

```ts
new DataLoader<string, Company | null>(async (ids) => {
  const companies = await this.companies.findByIds([...ids])
  const byId = new Map(companies.map((c) => [c.id, c]))
  return ids.map((id) => byId.get(id) ?? null)
})
```

De laatste regel is de belangrijkste. De loader verwacht de antwoorden in dezelfde volgorde als de vragen, en met dezelfde lengte. De database belooft dat niet. Je bouwt dus eerst een map, en loopt dan door de ids in hun oorspronkelijke volgorde. Voor een id dat niet gevonden werd, geef je null terug.

Maak voor elk verzoek een nieuwe loader. Een loader onthoudt wat hij opgehaald heeft. Deel je er een tussen gebruikers, dan ziet iemand misschien oude gegevens, of gegevens van iemand anders.

## Klopt dit?
**Q.** Ik controleer eerst of het serienummer bestaat, en bewaar pas daarna. Dus ik heb geen unieke index nodig. Klopt dat?

Nee. Twee verzoeken kunnen op hetzelfde moment controleren, en beide vinden niets. Dan bewaren ze allebei. Alleen de index in de database sluit dat gat. Hou je eigen controle gerust, voor een vriendelijke melding.

**Q.** MongoDB heeft geen vast schema, dus migraties zijn niet nodig. Klopt dat?

Nee. Oude documenten krijgen je nieuwe veld niet vanzelf. Ofwel kan de code om met de ontbrekende waarde, ofwel vult een migratie ze in. Vaak heb je tijdens de overgang beide nodig.

**Q.** Ik schreef een loader die de bedrijven teruggeeft zoals de database ze geeft. In de lijst zijn de namen verwisseld. Waarom?

Omdat de volgorde anders is dan die van de ids. De loader koppelt antwoorden aan vragen op basis van hun plaats. Orden de resultaten op id met een map, en de namen kloppen.

## Waar hoort de wijziging?
**Q.** Elke robot krijgt een aankoopdatum. Wat doe je met de duizenden die al bestaan?

Maak het veld eerst optioneel, en laat het scherm "onbekend" tonen als het leeg is. Is de datum ergens te vinden, schrijf dan een migratie die alleen de documenten invult waar het veld ontbreekt. Dan kan het geen kwaad om ze twee keer te laten lopen. Maak het veld pas verplicht als elk document een waarde heeft.

**Q.** De lijst met defecten wordt na een jaar traag. Waar kijk je eerst?

Bekijk het queryplan met `explain()`. Staat daar dat de hele collection gelezen wordt, dan ontbreekt er een index voor je filter en je sortering. Controleer of je alles in één keer laadt, en voeg pagina's toe. Tel daarna de queries voor één pagina, om te zien of je een N plus één probleem hebt.

**Q.** De klant wil een bedrijf verwijderen. Wat gebeurt er met de robots?

Beslis dat eerst, samen met de klant. Je kunt weigeren zolang er robots zijn, ze naar de voorraad verplaatsen, of het bedrijf archiveren in plaats van het te verwijderen. MongoDB waarschuwt je niet voor documenten die nergens naar wijzen. De regel hoort in de service.

```quiz
? Een lijst van 40 robots toont elke bedrijfsnaam via een resolve field zonder loader. Hoeveel queries?
+ Tot 41
- 2
- 1
! Eén voor de lijst, en één voor elke robot. Een loader brengt dat terug tot twee.
? Wat moet een DataLoader-functie teruggeven?
+ Eén resultaat per id, in de volgorde van de ids
- Alleen de resultaten die gevonden zijn
- De resultaten gesorteerd op naam
! Antwoorden worden op plaats gekoppeld. Een ontbrekend item wordt null.
? Waarom is een controle in code niet genoeg voor unieke serienummers?
+ Twee verzoeken kunnen tegelijk controleren
- MongoDB negeert controles in code
- Een controle kan het veld niet zien
! Alleen een unieke index sluit het gat tussen controleren en bewaren.
? Er bestaat een index op `companyId, status`. Welke zoekopdracht heeft er niets aan?
+ Alleen op status
- Alleen op bedrijf
- Op bedrijf en status
! Een gecombineerde index werkt van links, zoals een telefoonboek dat eerst op achternaam en dan op voornaam gesorteerd is.
```
