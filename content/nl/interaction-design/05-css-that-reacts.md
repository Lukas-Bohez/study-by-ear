# CSS die reageert
% Moderne CSS: has, nesting, variabelen en cascade layers
> Moderne CSS kan kijken naar de toestand van andere elementen, haar eigen voorrang regelen en het thema van de gebruiker volgen. Veel taken waarvoor je vroeger JavaScript nodig had, zijn nu enkele regels stijl.

## Een ouder die zijn kinderen kent
Jarenlang kon CSS alleen naar beneden kijken. Je kon een kind in een kaart een stijl geven, maar niet een kaart op basis van wat erin zat. De selector `:has()` verandert dat.

```css
.task:has(input:checked) {
  opacity: 0.6;
  text-decoration: line-through;
}

.field:has(input:user-invalid) .hint {
  color: var(--color-error);
}
```

Lees de eerste regel hardop. Een taak die een aangevinkt invoerveld heeft, wordt vaag en doorstreept. Het vakje verandert de hele rij, en er komt geen script bij kijken. De tweede regel kijkt naar een veld. Is de invoer ongeldig nadat de gebruiker ze aanraakte, dan verandert de hint ernaast van kleur.

## Nesting
Je kunt nu een regel in een andere regel schrijven, zonder preprocessor. Het en-teken staat voor de buitenste selector.

```css
.card {
  padding: 1rem;

  & h3 { margin-top: 0; }
  &:hover { border-color: var(--color-action); }

  @media (min-width: 40rem) { padding: 2rem; }
}
```

Alles over de kaart staat in één blok, ook de hovertoestand en de bredere versie. Hou het ondiep. Drie niveaus diep ziet niemand nog voor welk element een regel geldt.

## Variabelen en lagen
Een custom property begint met twee streepjes. Je leest ze met `var()`. Ze is een echte waarde in de browser, dus ze wordt geërfd, ze kan veranderen in een media query, en JavaScript kan ze instellen. Een variabele van een preprocessor verdwijnt wanneer de CSS gebouwd wordt.

Cascade layers bepalen welke groep stijlen wint. Je legt de volgorde één keer vast, bovenaan je stylesheet.

```css
@layer reset, base, components, utilities;

@layer components {
  .button { padding: 0.5rem 1rem; }
}
@layer utilities {
  .p-0 { padding: 0; }
}
```

Utilities staan als laatste in de lijst, dus ze winnen van components, zelfs als een component een specifiekere selector gebruikt. Zonder lagen lossen mensen zo'n gevecht op met langere selectors of met important. Lagen maken een einde aan die wedloop.

## Zie je dit, dan is het
**`:has()` na een selector?** Dat is een voorwaarde op wat erin of erna staat. De regel geldt voor het element ervoor.

**`:is()` met een lijst?** Dat is een korte manier om meerdere selectors te schrijven. Het gewicht is gelijk aan dat van de zwaarste selector in de lijst. Met `:where()` is het gewicht altijd nul, en dat is ideaal voor standaardstijlen die je makkelijk moet kunnen overschrijven.

**`@supports`?** Dat is een test. De regels erin tellen alleen als de browser de mogelijkheid kent. Je kunt eerst een eenvoudige versie aanbieden, en de betere versie binnen de test.

**`light-dark()`{de light dark functie}?** Die bevat twee kleuren in één waarde. De browser kiest er een, op basis van de eigenschap `color-scheme`.

**`:focus-within`?** Dat past op een element als iets erin de focus heeft. Het is nuttig voor een zoekvak dat oplicht terwijl je typt.

**`@starting-style`?** Dat geeft een element een beginpunt voor zijn transitie wanneer het voor het eerst verschijnt. Zonder dit heeft een nieuw element niets om vanaf te bewegen.

## Hoe een browser kiest
Twee regels stellen dezelfde eigenschap in op hetzelfde element. Welke wint? De browser controleert in volgorde. Eerst belang en herkomst. Dan de laag. Dan de specificiteit. Dan de plaats in het bestand, waar de laatste wint.

Specificiteit telt in drie kolommen. De eerste kolom telt ids. De tweede telt klassen, attributen en pseudoklassen. De derde telt elementen. Eén id wint van elk aantal klassen. Daarom geven ids in je selectors later problemen.

## Klopt dit?
**Q.** Mijn regel werkt niet, dus ik voeg important toe. Is dat een goede oplossing?

Het is een oplossing die het volgende probleem moeilijker maakt. Zoek eerst uit waarom de regel verliest. In de ontwikkeltools is de verliezende regel doorstreept, en de winnaar staat erboven. Verlaag dan het gewicht van de winnaar, gebruik een laag, of schrijf de regel op de juiste plek.

**Q.** Een custom property is gewoon een constante, zoals in een preprocessor. Klopt dat?

Nee. Ze leeft in de browser en ze wordt geërfd. Je kunt een donker deel andere kleuren geven door de variabele alleen op dat deel te veranderen. Alles erin volgt.

**Q.** `:has()` is nieuw, dus je kunt het niet gebruiken. Klopt dat?

Het werkt in alle grote browsers sinds eind 2023. Vraag je toch af wat er gebeurt als het ontbreekt. Als een rij niet vaag wordt, maar het vakje nog werkt, gaat er niets belangrijks verloren. Dat heet progressive enhancement.

## Waar hoort de wijziging?
**Q.** De klant wil dat de verzendknop pas opvalt als elk verplicht veld ingevuld is. Kan CSS dat?

Voor het uitzicht wel. Een formulier zonder ongeldig veld kan zijn knop een stijl geven, met `form:not(:has(:invalid))`{form, not, has, invalid} voor de knop. Maar CSS controleert je gegevens niet. Dat doen de browser en de server nog altijd.

**Q.** Voeg een compacte versie van de kaart toe. Waar zet je die?

Geef de kaart enkele custom properties, zoals haar binnenruimte en haar gap. De compacte versie verandert alleen die waarden. Zo kopieer je niet de hele kaart, en een latere wijziging aan de kaart bereikt beide versies.

**Q.** Iemand zegt dat het donkere thema de scrollbalken en de datumkiezer vergeet. Wat ontbreekt er?

De eigenschap `color-scheme`. Ze vertelt de browser dat je pagina donker ondersteunt, zodat zijn eigen bedieningselementen volgen. Zet ze op dark, samen met je donkere kleuren.

```quiz
? Wat selecteert `.task:has(input:checked)`?
+ De taak die een aangevinkt invoerveld bevat
- Het aangevinkte invoerveld in een taak
- Elke taak na een aangevinkt invoerveld
! De selector geeft een stijl aan het element vóór `:has()`. Het deel tussen de haakjes is de voorwaarde.
? Twee regels botsen: één in de laag "components" met een id, één in de latere laag "utilities" met een klasse. Welke wint?
+ De regel in utilities
- De regel met het id
- De langste regel
! De browser vergelijkt lagen voor hij de specificiteit vergelijkt.
? Hoe verschilt `:where()` van `:is()`?
+ De specificiteit is altijd nul
- Het werkt alleen met klassen
- Het kijkt naar kinderen in plaats van naar het element
! Daardoor is `:where()` nuttig voor standaardstijlen die je makkelijk moet kunnen overschrijven.
? Waarom werkt een donker deel door alleen custom properties te veranderen?
+ Alles erin erft custom properties
- Ze worden vervangen als de CSS gebouwd wordt
- Ze hebben een hogere specificiteit dan klassen
! Een custom property is een levende waarde. Alles binnen het deel leest de nieuwe.
```
