# Interfaces die voor iedereen werken
% Toegankelijke websites: WCAG, toetsenbord en labels
> Toegankelijkheid betekent dat mensen je product kunnen gebruiken met hun ogen, hun oren, een toetsenbord, een schakelaar of één duim. Het meeste krijg je gratis als je de juiste HTML gebruikt.

## Gebruik het element dat zijn werk al kent
Een echte knop krijgt focus met Tab, werkt met Enter en Spatie, en wordt aangekondigd als knop. Een div met een klikfunctie kan dat allemaal niet. Je zou zelf een rol, een tabindex en toetsen moeten toevoegen, en je zou waarschijnlijk iets vergeten.

```html
<!-- Works for mouse only -->
<div class="btn" onclick="save()">Save</div>

<!-- Works for everyone -->
<button type="button" onclick="save()">Save</button>
```

Het eerste voorbeeld ziet er op het scherm hetzelfde uit. Het tweede werkt met een toetsenbord en een schermlezer, zonder extra code. De eerste regel is dus eenvoudig: kies het element om zijn betekenis, en geef het daarna een stijl.

## Namen, rollen en toestanden
Een schermlezer kondigt drie dingen aan over een bedieningselement: de naam, de rol en de toestand. "Donkere modus, knop, ingedrukt." Test elk element met die zin. Kun je hem niet afmaken, dan ontbreekt er iets.

De naam van een invoerveld komt van zijn label. Verbind de twee met `for` en `id`. Een placeholder is geen label, want hij verdwijnt zodra iemand typt. De naam van een knop is de tekst erin. Geef een knop met alleen een icoon een `aria-label`.

## Zie je dit, dan is het
**Een focusrand die weg is door `outline: none`?** Dat is een ernstige drempel. Wie het toetsenbord gebruikt, ziet niet meer waar hij is. Past de standaardrand niet bij je ontwerp, vervang hem dan door een duidelijke, met `:focus-visible`{focus visible}.

**`alt=""`{een leeg alt attribuut} op een afbeelding?** Dat is een leeg tekstalternatief, en dat kan juist zijn. Het vertelt een schermlezer om een decoratieve afbeelding over te slaan. Ontbreekt het attribuut helemaal, dan lezen sommige schermlezers de bestandsnaam voor.

**Een link bovenaan de pagina die verschijnt als je op Tab drukt?** Dat is een skiplink. Hij springt voorbij het menu naar de hoofdinhoud, zodat je niet op elke pagina twintig stappen herhaalt.

**`aria-live="polite"`{aria live, polite} rond een statusbericht?** Dat is een live gebied. Verandert de tekst, dan kondigt een schermlezer die aan zodra zijn huidige zin af is. Zonder dit verschijnt "Opgeslagen" in stilte.

**`role="button"`{role button} op een div?** Dat is een belofte. De rol verandert wat er aangekondigd wordt, niet wat er werkt. Het gedrag van het toetsenbord ontbreekt nog altijd.

## Toetsenbord en aanraking
Leg de muis weg en probeer een taak af te maken. Elk element moet bereikbaar zijn, in een logische volgorde, met een zichtbare focus. Opent er een dialoogvenster, dan gaat de focus erin. Sluit het, dan keert de focus terug naar de knop die het opende. Het echte `dialog`-element, geopend met `showModal()`, regelt het meeste daarvan voor jou.

Vingers zijn minder precies dan een muis. WCAG-niveau AA vraagt doelen van minstens 24 bij 24 CSS-pixels, of genoeg ruimte eromheen. Ongeveer 44 pixels is comfortabel voor aanraking. Het klikbare gebied mag groter zijn dan het icoon dat je ziet.

## Klopt dit?
**Q.** We gebruikten een automatische controle en die vond geen fouten, dus de pagina is toegankelijk. Klopt dat?

Nee. Een hulpmiddel vindt ontbrekende labels en te weinig contrast. Het weet niet of een label duidelijk is, of de volgorde van de focus logisch is. Combineer het met een toetsenbordtest, een zoomtest op 200 procent, en een korte ronde met een schermlezer.

**Q.** ARIA toevoegen maakt een pagina toegankelijker. Altijd?

Nee. ARIA verandert alleen wat hulptechnologie hoort. Verkeerde ARIA is erger dan geen, want ze doet valse beloften. Gebruik ze voor dingen die HTML niet kan zeggen, zoals de uitgeklapte toestand van een eigen menu.

**Q.** Onze gebruikers zijn jong en gezond, dus dit heeft geen voorrang. Ga je akkoord?

Nee. Denk aan een gebroken arm, fel zonlicht, een luide trein of een baby op de arm. Ondertitels, contrast en grote doelen helpen al die mensen. In veel landen is toegankelijkheid ook wettelijk verplicht, voor een groeiende groep producten en diensten.

## Waar hoort de wijziging?
**Q.** Een formulier toont na het verzenden "Er ging iets mis" bovenaan. Hoe verbeter je dat?

Zet een precieze melding bij het veld zelf, zoals "Kies een datum na vandaag". Koppel ze aan het invoerveld met `aria-describedby`{aria described by}, en zet `aria-invalid`{aria invalid} op true. Verplaats de focus naar het eerste foute veld. Bewaar alles wat de gebruiker al getypt heeft.

**Q.** De klant wil iconen zonder tekst in het menu, om plaats te winnen. Wat stel je voor?

Hou de labels waar er plaats is, want losse iconen worden vaak verkeerd begrepen. Heeft een knop echt geen zichtbare tekst, geef hem dan een toegankelijke naam met `aria-label`, en zorg dat het doel groot genoeg blijft. Test daarna of mensen weten wat de iconen betekenen.

**Q.** Een eigen schakelaar wordt groen als hij aan staat. Wat ontbreekt er?

Een verschil dat niet van kleur afhangt, zoals de plaats van het knopje of een vinkje. En een toestand die aangekondigd wordt. Een echte checkbox met de rol "switch" geeft je het toetsenbordgedrag en de toestand gratis. Jij bepaalt dan nog hoe hij eruitziet.

```quiz
? Waarom is een echte knop beter dan een klikbare div?
+ Focus, toetsenbordgedrag en een rol zitten erin
- Hij laadt sneller dan een div
- Hij heeft altijd genoeg contrast
! Met een div moet je dat allemaal zelf nabouwen, en je vergeet makkelijk een deel.
? Waarvoor dient `alt=""`?
+ Om schermlezers een decoratieve afbeelding te laten overslaan
- Om de browser te vertellen dat de afbeelding ontbreekt
- Om de afbeelding voor iedereen te verbergen
! Een leeg alternatief is een keuze. Een ontbrekend alt-attribuut is een fout.
? Wat mist een automatische controle van toegankelijkheid?
+ Of een label duidelijk is en de volgorde van de focus logisch is
- Tekst met te weinig contrast
- Een invoerveld zonder label
! Hulpmiddelen vinden wat meetbaar is. Voor betekenis heb je een mens nodig.
? Wat voegt `role="button"` toe aan een div?
+ Alleen de aankondiging, niet het toetsenbordgedrag
- Focus, Enter en Spatie
- Een ingedrukte toestand
! Een rol is een belofte die je zelf in code moet nakomen.
```
