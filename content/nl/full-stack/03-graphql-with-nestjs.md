# GraphQL met NestJS
% GraphQL met NestJS: resolvers, query's en mutations
> Met GraphQL beschrijft de client het antwoord dat hij wil. In deze les lees je een schema, schrijf je een resolver, en leer je welke klasse wat doet.

## Eén adres, precieze vragen
Een REST API heeft veel adressen, en elk adres geeft een vast antwoord. GraphQL heeft één adres, en de client schrijft op welke velden hij nodig heeft.

```graphql
query RobotDetail($id: ID!) {
  robot(id: $id) {
    name
    status
    company { name }
  }
}
```

Deze query vraagt één robot op. Hij wil de naam, de status, en van het bedrijf alleen de naam. Het antwoord heeft dezelfde vorm als de vraag. De variabele heeft een dollarteken. Het uitroepteken na het type betekent dat ze verplicht is.

Er zijn drie soorten operaties. Een query leest, een mutation verandert iets, en een subscription blijft luisteren.

## Code first
In NestJS kun je het schema met de hand schrijven, of Nest het laten afleiden uit je klassen. Die tweede manier heet code first. De decorators beschrijven het schema.

```ts
@ObjectType()
export class Robot {
  @Field(() => ID)
  id: string

  @Field()
  name: string

  @Field({ nullable: true })
  battery?: number
}

@InputType()
export class CreateRobotInput {
  @Field()
  @IsString()
  @Length(2, 60)
  name: string
}
```

Het objecttype is wat naar buiten gaat. Het inputtype is wat binnenkomt. Merk op dat de input twee soorten decorators heeft. Field beschrijft het schema. Is string en length komen uit class validator, en zij controleren de inhoud.

```ts
@Resolver(() => Robot)
export class RobotsResolver {
  constructor(private readonly robots: RobotsService) {}

  @Query(() => [Robot], { name: 'robots' })
  findAll() {
    return this.robots.findAll()
  }

  @Mutation(() => Robot)
  @UseGuards(AuthGuard, PermissionsGuard)
  @RequirePermissions('robots:create')
  createRobot(@Args('input') input: CreateRobotInput) {
    return this.robots.create(input)
  }
}
```

De resolver heeft een query en een mutation. Beide zijn één regel lang, want het werk gebeurt in de service. De mutation is beschermd: eerst de guard die controleert wie je bent, en dan de guard die controleert wat je mag.

## Zie je dit, dan is het
**Een functie met een pijl, zoals in `() => Robot`?** Die is nodig omdat types van TypeScript verdwijnen als de code gecompileerd wordt. De pijl geeft Nest de klasse terwijl de app draait.

**`nullable: true`{nullable, true}?** Dan mag het veld leeg zijn in het antwoord. Zonder dit veroorzaakt een ontbrekende waarde een fout.

**`@ResolveField()`?** Dat is een veld met een eigen functie, zoals het bedrijf van een robot. Ze loopt alleen als de client om dat veld vraagt.

**`@Parent()`?** Dat is het object waar het veld bij hoort. Uit de robot haal je het id van het bedrijf, en daarna haal je het bedrijf op.

**`ValidationPipe`?** Dat is de controle die de validatieregels uitvoert. Zonder deze pipe doen de decorators van class validator helemaal niets.

**`whitelist: true`{whitelist, true}?** Dan verwijdert de pipe eigenschappen zonder validatieregel.

**Een fragment, met drie puntjes?** Dat is een herbruikbare groep velden. Verander het fragment, en elke query die het gebruikt, volgt.

## Fouten
Een GraphQL-antwoord heeft vaak status 200, zelfs als er iets mislukte. De fout staat in een lijst met de naam errors, naast de gegevens. Een client moet dus in het antwoord kijken, en niet alleen naar de statuscode.

Geef fouten een code die een programma herkent, zoals "not found" of "bad user input". De front-end vertaalt die code naar een zin voor de gebruiker. Stuur nooit een stack trace naar de client.

## Klopt dit?
**Q.** Het schema zegt dat name een string is, dus ik heb geen validatie nodig. Klopt dat?

Deels. Het schema weigert een getal. Maar een lege tekst is ook een string, en een tekst van tienduizend tekens ook. Het schema controleert het type, en de validator controleert de inhoud.

**Q.** Iedereen die de API bereikt, kan het schema zien, dus het is onveilig. Klopt dat?

Een schema verbergen is geen bescherming. Veiligheid komt van guards op elk gevoelig veld en elke gevoelige mutation. Je kunt introspection in productie uitzetten om minder te tonen, maar de API moet veilig zijn, ook als iedereen het schema kent.

**Q.** De client vraagt weinig, dus de server spaart werk uit. Altijd?

Alleen als de server daarvoor gebouwd is. Laadt je service de robot altijd samen met zijn bedrijf, dan win je niets. Met een resolve field wordt het bedrijf pas opgehaald als iemand erom vraagt.

## Waar hoort de wijziging?
**Q.** De naam van een robot moet minstens drie tekens hebben. Waar verander je dat?

In het inputtype, in de regel voor de lengte. Is er ook een input om te wijzigen, pas het daar dan ook aan. Pas daarna de hint en de controle in het formulier aan. Test met twee en met drie tekens, ook met spaties eromheen.

**Q.** Voeg een query toe die alle robots van één bedrijf teruggeeft. Wat schrijf je?

In de service een methode die zoekt op het id van het bedrijf. In de resolver een query met een argument voor dat id, en de juiste guards. Vraag je daarna af of deze gebruiker dat bedrijf wel mag zien. In de front-end schrijf je de operatie, roep je ze aan vanuit de store en toon je het resultaat.

**Q.** De client moet alleen de naam van een robot kunnen veranderen. Hoe ziet de input eruit?

Een inputtype voor wijzigingen waarin de velden optioneel zijn. Nest kan het afleiden met `PartialType`, en dat behoudt de validatieregels. De service verandert alleen wat verstuurd werd. Let op met null: dat kan betekenen "maak het leeg", terwijl undefined betekent "laat het staan".

```quiz
? Wat betekent het uitroepteken in `$id: ID!`?
+ De waarde is verplicht
- De waarde is uniek
- De waarde is geheim
! Zonder waarde voor deze variabele weigert de server de query.
? Welke decorator controleert of een naam een minimale lengte heeft?
+ `@Length()` van class-validator
- `@Field()`
- `@ObjectType()`
! `@Field()` beschrijft het schema. De validator controleert de inhoud, via de pipe.
? Wanneer loopt een resolve field voor `company`?
+ Alleen als de client om het bedrijf vraagt
- Bij elke query naar een robot
- Eén keer als de server start
! Zo vermijdt GraphQL werk voor gegevens die niemand nodig heeft.
? Een antwoord heeft status 200. Is de mutation gelukt?
+ Niet noodzakelijk, kijk naar de errors in het antwoord
- Ja, 200 betekent altijd succes
- Nee, een mutation geeft 201 terug
! GraphQL meldt fouten in de inhoud, naast de gegevens.
```
