# Beweging met een doel
% Animatie in interfaces: wanneer, en hoe in CSS
> Beweging kan uitleggen wat er net gebeurde, of in de weg zitten. Deze les gaat over duur, easing, overgangen tussen pagina's, en mensen die liever minder beweging zien.

## Waarvoor beweging dient
Goede beweging beantwoordt een vraag. Werkte mijn klik? Waar kwam dat paneel vandaan? Wat veranderde er in deze lijst? Beantwoordt een animatie niets, dan kost ze alleen tijd.

Een micro-interactie is één kleine uitwisseling tussen een persoon en de interface. Ze heeft vier delen. Er is een trigger, zoals een tik op een hartje. Er zijn regels, die zeggen wat er gebeurt. Er is feedback, die toont dat het gebeurde. En er zijn herhalingen en standen, die bepalen wat er de tweede keer gebeurt, of na een tijdje.

Neem een vakje in een lijst met doelen. De trigger is de tik. De regel zet het doel op gedaan. De feedback is een vinkje dat zichzelf tekent, en een voortgangsring die een beetje groeit. Tik opnieuw, en alles gaat terug. Klein, maar niemand twijfelt of het werkte.

## Duur
De meeste beweging in een interface duurt tussen 100 en 500 milliseconden. Een hover of een druk zit aan de korte kant. Een paneel dat het scherm oversteekt, mag langer duren, want het legt meer afstand af. Moeten mensen wachten tot een animatie klaar is voor ze verder kunnen, dan duurt ze te lang.

```css
.panel {
  transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1),
              opacity 180ms ease-out;
}
.panel.closed {
  transform: translateY(1rem);
  opacity: 0;
}
```

Het paneel schuift over een korte afstand omhoog en verschijnt tegelijk. De vier getallen van de curve beschrijven de snelheid tijdens de beweging. Deze begint snel en landt zacht.

## Easing
Easing is de verandering van snelheid in de tijd. Echte dingen starten en stoppen niet in één keer.

Gebruik ease-out voor iets dat binnenkomt. Het komt snel aan, dus de interface voelt vlot, en komt dan tot rust. Gebruik ease-in voor iets dat definitief weggaat. Gebruik ease-in-out voor iets dat van de ene plek op het scherm naar de andere beweegt. Linear past bij een draaiend wachticoon of een voortgangsbalk, en voelt bij bijna al het andere als een robot.

## Zie je dit, dan is het
**`transition`?** Dat is beweging tussen twee toestanden. Er moet iets veranderen, zoals een hover of een nieuwe klasse, voor er iets gebeurt.

**`@keyframes` met `animation`?** Dat is een beweging met een eigen draaiboek. Ze kan zelf starten, herhalen, en meer dan twee stappen hebben.

**Alleen `transform` en `opacity`?** Dat is een keuze voor vloeiendheid. De browser kan een laag verplaatsen en laten vervagen zonder de lay-out opnieuw te berekenen. Animeer je width, height of top, dan berekent hij de pagina bij elk beeld opnieuw.

**`view-transition-name`?** Dat geeft een element een identiteit over twee weergaven heen. Delen een kaart en een detailpagina die naam, dan laat de browser de ene in de andere groeien.

**`prefers-reduced-motion`?** Dat is een instelling van de gebruiker. Sommige mensen worden duizelig of misselijk van grote bewegingen. Je moet die keuze respecteren.

## View transitions
Normaal vervangt een nieuwe weergave de oude in één flits. Met de View Transition API neemt de browser een foto van de oude weergave, laat jou de pagina veranderen, en beweegt tussen de twee.

```js
function openCourse(course) {
  if (!document.startViewTransition) return render(course)
  document.startViewTransition(() => render(course))
}
```

De eerste regel in de functie controleert of de browser deze mogelijkheid kent. Zo niet, dan verandert de pagina gewoon. Zo wel, dan gebeurt de verandering binnen de overgang. Het resultaat is in beide gevallen dezelfde pagina, dus niemand valt uit de boot.

## Minder beweging
```css
@media (prefers-reduced-motion: reduce) {
  .panel { transition: opacity 120ms linear; transform: none; }
}
```

Minder betekent niet geen. Een korte vervaging is meestal goed. Haal grote bewegingen, zoomen, parallax en alles wat zich herhaalt weg. De informatie in de animatie moet beschikbaar blijven: toont een ring de voortgang, dan moet het getal er nog altijd staan.

## Klopt dit?
**Q.** Animatie maakt dat een site trager aanvoelt. Klopt dat?

Dat hangt af van wat ze doet. Een animatie die de volgende stap blokkeert, vertraagt mensen. Een snelle reactie op een tik maakt dat een site sneller aanvoelt, want mensen zien meteen dat er iets gebeurt.

**Q.** Een stuiterende knop trekt de aandacht naar de belangrijkste actie. Goed idee?

Zelden. Iets dat blijft bewegen, trekt het oog weg van al het andere, ook van de tekst die mensen proberen te lezen. WCAG vraagt een manier om beweging te pauzeren die vanzelf start en langer dan vijf seconden duurt. Gebruik grootte, contrast en plaats om een actie voorrang te geven.

**Q.** We ondersteunen minder beweging, want we zetten elke duur op nul. Is dat genoeg?

Het is een begin, maar controleer twee dingen. JavaScript dat wacht op het einde van een animatie, gaat misschien nooit verder. En inhoud die in beeld schuift, moet nog altijd zichtbaar eindigen. Test de pagina met de instelling aan.

## Waar hoort de wijziging?
**Q.** De klant vraagt een filter op een lijst, met een vloeiende verandering. Hoe bouw je dat?

Laat de filter eerst werken zonder beweging. Zet dan de update van de lijst in een view transition, en geef elke rij haar eigen unieke naam. De rijen die blijven, gaan naar hun nieuwe plaats, en de andere vervagen. Delen twee zichtbare elementen een naam, dan wordt de overgang overgeslagen, dus gebruik het id van het item erin.

**Q.** Tijdens een demo gaat de animatie te snel om uit te leggen. Wat kun je doen zonder de code te wijzigen?

Open het paneel Animations in de ontwikkeltools van de browser en speel af op 25 of 10 procent. Je kunt dan het begin, de curve en het einde aanwijzen. Zo vind je ook een element dat verspringt.

**Q.** Een korte melding verdwijnt na twee seconden, en mensen missen ze. Wat verander je?

Geef mensen meer tijd, en laat belangrijke berichten staan tot iemand ze sluit. Pauzeer de timer zolang de muis of de focus op het bericht staat. Fouten die een actie vragen, horen niet in een bericht dat verdwijnt. Zet ze bij het probleem.

```quiz
? Welke easing past bij een paneel dat het scherm binnenkomt?
+ Ease-out: snelle start, zachte landing
- Linear
- Ease-in: trage start, abrupt einde
! Het paneel reageert meteen en komt dan tot rust, en dat voelt vlot en kalm.
? Waarom animeer je `transform` in plaats van `top`?
+ De browser hoeft de lay-out niet bij elk beeld opnieuw te berekenen
- `top` kan niet geanimeerd worden
- `transform` werkt zonder duur
! De compositor kan transform en opacity meestal afhandelen, dus de beweging blijft vloeiend.
? Wat zijn de vier delen van een micro-interactie?
+ Trigger, regels, feedback, herhalingen en standen
- Begin, midden, einde, herhaling
- Hover, focus, indrukken, loslaten
! Feedback is het zichtbare deel. De trigger en de regels verklaren waarom ze verschijnt.
? Wat moet er gebeuren als een gebruiker minder beweging wil?
+ Grote beweging verdwijnt, de informatie blijft
- De pagina toont een waarschuwing
- Elke kleur wordt grijs
! Een korte vervaging is goed. De betekenis van de animatie moet op een andere manier beschikbaar blijven.
```
