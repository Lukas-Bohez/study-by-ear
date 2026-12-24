# Login, tokens en rechten
% Inloggen met JWT, tokens en rechten uitgelegd
> Twee vragen komen terug in elke veilige app: wie ben je, en wat mag je? Hou ze uit elkaar, en de meeste verwarring verdwijnt.

## Twee verschillende vragen
Authenticatie beantwoordt wie je bent. Je bewijst het met een wachtwoord, een passkey of een account bij een andere dienst. Autorisatie beantwoordt wat je mag. Dat gebeurt daarna, voor elke actie.

De statuscodes volgen dezelfde lijn. 401 betekent: ik weet niet wie je bent, log eerst in. 403 betekent: ik weet wie je bent, en je mag dit niet.

## Het token
Na het inloggen krijgt de browser een token. In veel apps is dat een JSON Web Token, of JWT. Het heeft drie delen: een header, een payload en een handtekening. De payload bevat claims, zoals het id van de gebruiker en het moment waarop het token vervalt.

De payload is alleen gecodeerd, niet versleuteld. Wie het token heeft, kan hem lezen. De handtekening doet iets anders. Ze bewijst dat niemand de inhoud veranderde. Zet dus nooit een geheim in een token, en controleer de handtekening altijd op de server.

De client stuurt het token mee met elk verzoek, in de authorization header, na het woord "Bearer". Hou een access token kort geldig, bijvoorbeeld vijftien minuten. Een refresh token gaat langer mee en dient om een nieuw te krijgen.

## De guard
```ts
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const needed = this.reflector.getAllAndOverride<string[]>('permissions', [
      context.getHandler(),
      context.getClass(),
    ]) ?? []
    const { user } = GqlExecutionContext.create(context).getContext().req
    return needed.every((permission) => user?.permissions.includes(permission))
  }
}
```

Deze guard leest welke rechten de mutation vraagt. Hij kijkt eerst naar de methode, en dan naar de klasse. Daarna neemt hij de gebruiker uit het verzoek, die daar gezet werd door de guard ervoor. Heeft de gebruiker elk recht dat nodig is, dan gaat het verzoek verder. Anders antwoordt Nest met forbidden.

Let op één ding. Vraagt een mutation helemaal geen recht, dan laat deze guard iedereen door. Dat is een keuze die je bewust moet maken. Een strengere guard weigert alles wat geen regel heeft.

## Zie je dit, dan is het
**`@UseGuards(AuthGuard)`?** Dat voert een controle uit voor de resolver. Mislukt de controle, dan start de resolver nooit.

**Een recht zoals `defects:create`{defects, create}?** Dat noemt een gebied en een actie. Een rol is een lijst van zulke rechten. Code vraagt best naar het recht, niet naar de rol.

**`exp` in een token?** Dat is het moment waarop het token vervalt, in seconden sinds 1970.

**`iss`{ie es es} en `aud`{aa uu dee}?** De issuer zegt wie het token maakte. De audience zegt voor welke applicatie het bedoeld is. Controleer beide, anders werkt een token voor een andere app misschien ook voor de jouwe.

**Een `code_challenge` in een loginadres?** Dat is PKCE. Het beschermt een login in een browser of een mobiele app.

## PKCE in gewone woorden
Een app in de browser kan geen geheim bewaren, want iedereen kan de code lezen. PKCE lost dat op met een geheim dat voor elke login opnieuw gemaakt wordt.

De app verzint een willekeurige tekst, de verifier. Ze stuurt alleen de hash van die tekst naar de loginserver, de challenge. De gebruiker logt daar in, en de browser komt terug met een korte code. Daarna wisselt de app de code in, en deze keer stuurt ze ook de oorspronkelijke verifier mee. De server berekent de hash en vergelijkt. Wie de code stal, heeft de verifier niet, dus de code is waardeloos.

## Klopt dit?
**Q.** De knop is verborgen voor gebruikers zonder recht, dus de actie is veilig. Klopt dat?

Nee. Verbergen is vriendelijk, niet veilig. Iedereen kan de mutation sturen zonder de knop. De guard in de API beslist.

**Q.** De gebruiker heeft het recht om robots te bewerken. Dus mag die elke robot bewerken. Klopt dat?

Niet noodzakelijk. Een recht zegt iets over het soort actie. Je hebt vaak een tweede controle nodig: is deze robot van je eigen bedrijf? Die controle hoort in de service, waar de robot gekend is. Ze vergeten is een van de meest voorkomende veiligheidsproblemen in webapps.

**Q.** Iemand logt uit, dus het token werkt meteen niet meer. Klopt dat?

Niet vanzelf. Een ondertekend token blijft geldig tot het vervalt, want de server zoekt het niet op. Daarom zijn access tokens kort geldig. Moet je iemand onmiddellijk stoppen, hou dan een lijst van geblokkeerde sessies bij of controleer de gebruiker in de database.

## Waar hoort de wijziging?
**Q.** Voeg een rol "auditor" toe die alles kan zien en niets kan veranderen. Wat doe je?

Maak de rol met alleen de leesrechten. Vraagt je code naar rechten, dan raak je geen enkele guard aan. Vind je ergens een controle op de naam van een rol, vervang ze dan door een recht. Test daarna één query die moet lukken en één mutation die moet mislukken.

**Q.** Een mutation heeft geen guard, en je ontdekt het toevallig. Hoe voorkom je de volgende?

Bescherm standaard alles, met een globale guard. Markeer de weinige openbare operaties met een eigen decorator. Een vergeten decorator betekent dan dat iets gesloten is in plaats van open. Voeg een test toe die alle mutations overloopt.

**Q.** De API zegt 401 na een uur werk. De gebruiker verliest een half ingevuld formulier. Wat verbeter je?

Vernieuw het token op de achtergrond kort voor het vervalt, of één keer na een 401, en herhaal dan het verzoek. Mislukt dat, vraag de gebruiker dan om in te loggen zonder de pagina te verlaten, en bewaar het formulier. Herhaal een verzoek nooit eindeloos.

```quiz
? Een ingelogde gebruiker probeert iets dat niet mag. Welke status past?
+ 403
- 401
- 404
! De server weet wie het is. Het antwoord gaat over het recht, niet over de identiteit.
? Kan iemand die een JWT onderschept, de payload lezen?
+ Ja, hij is gecodeerd maar niet versleuteld
- Nee, de handtekening verbergt hem
- Alleen met de geheime sleutel
! De handtekening beschermt tegen wijzigingen, niet tegen lezen.
? Wat maakt een gestolen authorization code nutteloos met PKCE?
+ De dief heeft de oorspronkelijke verifier niet
- De code is versleuteld
- De code bevat het wachtwoord
! De server vergelijkt de hash van de verifier met de challenge die hij eerder kreeg.
? Een gebruiker mag robots bewerken, maar alleen van het eigen bedrijf. Waar controleer je het bedrijf?
+ In de service, als de robot gekend is
- In het token
- In de component
! Een guard ziet de actie. Pas na het laden van de robot weet je van wie hij is.
```
