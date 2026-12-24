# Hiërarchie, ruimte en kleur
% Visuele hiërarchie, ruimte en kleur in UI-design
> Nog voor iemand een woord leest, hebben de ogen al gekozen waar ze beginnen. Jij bepaalt waar dat is, met grootte, ruimte, contrast en kleur.

## Visuele hiërarchie
Hiërarchie is de volgorde waarin mensen dingen opmerken. Je bouwt ze met verschillen: groot naast klein, vet naast gewoon, donker naast bleek, alleen naast druk. Als alles anders is, valt niets op. Gebruik dus weinig niveaus, en maak de stappen ertussen duidelijk.

Doe de knijptest. Kijk met half gesloten ogen naar je scherm. De vormen die je nog ziet, zijn de hiërarchie die je gebruikers in de eerste seconde krijgen. Wint het logo van de taak, dan klopt er iets niet.

## Ruimte maakt de groepen
Dingen die dicht bij elkaar staan, lijken bij elkaar te horen. Ontwerpers noemen dat nabijheid. Het betekent dat de ruimte binnen een groep kleiner moet zijn dan de ruimte eromheen. Een label dat precies halfweg tussen twee velden staat, hoort bij geen van beide.

Werk met een vaste schaal voor ruimte, bijvoorbeeld 4, 8, 12, 16, 24, 32 en 48 pixels. Een schaal haalt eindeloos veel kleine beslissingen weg. Een fout valt ook meteen op, want 17 staat niet op de lijst.

```css
:root {
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
}
.card { padding: var(--space-4); }
.card + .card { margin-top: var(--space-6); }
```

De code geeft elke stap een naam. De eenheid is rem, en die volgt de tekstgrootte die de gebruiker in de browser koos. Wie grotere tekst nodig heeft, krijgt ook de ruimte die erbij past.

## Letters
Kies één of twee lettertypes en een klein aantal groottes. Lopende tekst op een website leest prettig vanaf ongeveer 16 pixels, met een regelhoogte rond 1.5. Hou een regel tussen ongeveer 45 en 75 tekens. Bij langere regels vind je het begin van de volgende moeilijk terug.

In CSS beperk je de breedte van tekst met `max-width: 65ch`{max width, 65 see haa}. Eén `ch`{see haa} is de breedte van het cijfer nul in het huidige lettertype, dus de grens groeit mee met de tekst.

## Kleur met een taak
Geef elke kleur een taak. Eén accentkleur voor acties, enkele neutrale tinten voor tekst en vlakken, en signaalkleuren voor succes, waarschuwing en fout. Gebruik je het accent ook als versiering, dan weten mensen niet meer waarop ze kunnen klikken.

Verdeel je kleuren in twee lagen. Basistokens bevatten de ruwe waarden, zoals green 600. Semantische tokens bevatten de betekenis, zoals "action" of "text muted". Componenten gebruiken alleen de semantische laag. Daardoor kun je een donker thema maken zonder één component aan te raken.

```css
:root {
  --green-300: #8fd0af;
  --green-700: #24553f;
  --color-action: var(--green-700);
}
[data-theme="dark"] {
  --color-action: var(--green-300);
}
.button { background: var(--color-action); }
```

De knop weet nooit welk thema actief is. Hij vraagt om de actiekleur, en het thema beslist welke dat is.

## Zie je dit, dan is het
**Twee kaarten met een andere binnenruimte zonder reden?** Dat is een inconsistentie. Gebruikers voelen dat het slordig is, ook als ze het niet kunnen benoemen. Een schaal voor ruimte voorkomt het.

**Een grijze tekst op een iets lichter grijs?** Dat is een contrastprobleem. Gewone tekst heeft een contrast van minstens 4.5:1 met de achtergrond nodig. Grote tekst en de randen van bedieningselementen hebben minstens 3:1 nodig.

**Een rode rand als enige teken dat een veld fout is?** Dat is informatie door kleur alleen. Wie geen rood ziet, mist ze. Voeg een melding en een icoon toe.

**Een donker thema gemaakt door elke kleur om te keren?** Dat mislukt meestal. In het donker vragen grote vlakken rustigere kleuren, en verhoogde vlakken worden lichter in plaats van een schaduw te krijgen. Een donker thema is een reeks keuzes, geen filter.

## Klopt dit?
**Q.** Witruimte is verloren ruimte. Halen we ze weg, dan passen er twee keer zoveel dingen op. Klopt dat?

Er past meer op, maar mensen nemen minder op. Ruimte toont wat bij elkaar hoort. In een druk scherm voor experts mag de ruimte kleiner zijn, zolang de stappen tussen de groepen zichtbaar blijven.

**Q.** Het ontwerp gebruikt zuiver rode tekst voor fouten op een witte achtergrond, dus het is toegankelijk. Is dat zo?

Gok niet, meet. Zuiver rood op wit heeft een contrast van ongeveer 4:1. Dat is net onder de 4.5:1 die gewone tekst nodig heeft. Een donkerder rood haalt het wel. En de melding moet nog altijd zeggen wat er misging.

**Q.** Een titel is een kop omdat hij groot en vet is. Klopt dat?

Alleen voor de ogen. Een schermlezer kijkt naar het element, niet naar de grootte. Gebruik `h2`{een haa twee element} als de tekst een deel inleidt, en geef het de stijl die je wilt. Kies geen kopniveau omwille van de standaardgrootte.

## Waar hoort de wijziging?
**Q.** De klant wil volgende maand een andere merkkleur. Waar verander je die?

In de basistoken, op één plek. Controleer daarna de semantische tokens die hem gebruiken, in beide thema's, en meet het contrast opnieuw. Vind je de oude kleur rechtstreeks in een component, vervang ze dan meteen door de token.

**Q.** Twee knoppen staan naast elkaar, "Verwijderen" en "Annuleren", en mensen drukken op de verkeerde. Wat verander je?

Geef ze een ander gewicht. De veilige keuze mag rustig blijven, en de vernietigende krijgt de signaalkleur en een precies label, zoals "Vak verwijderen". Zet er ruimte tussen. Vraag een bevestiging voor een actie die je niet ongedaan kunt maken, of nog beter, bied ongedaan maken aan.

**Q.** De pagina ziet er goed uit op je laptop, maar een tester zegt dat de tekst op een telefoon krap staat. Waar kijk je naar?

Kijk naar de ruimte aan de zijkanten, de regelhoogte en de lengte van woorden in koppen. Grote koppen moeten mee verkleinen met het scherm, bijvoorbeeld met `clamp()`{de clamp functie}. Die neemt een minimum, een voorkeursgrootte en een maximum.

```quiz
? Een label staat precies halfweg tussen twee invoervelden. Wat gaat er mis?
+ Het is onduidelijk bij welk veld het hoort
- Het contrast wordt te laag
- De regel wordt te lang
! Nabijheid maakt groepen. Het label moet dichter bij zijn eigen veld staan dan bij het volgende.
? Welk contrast heeft gewone tekst nodig volgens WCAG-niveau AA?
+ Minstens 4.5:1
- Minstens 3:1
- Minstens 2:1
! Grote tekst en randen van bedieningselementen mogen 3:1 gebruiken, gewone tekst heeft 4.5:1 nodig.
? Waarom gebruiken componenten semantische tokens in plaats van ruwe kleuren?
+ Een thema kan de waarde veranderen zonder de component aan te raken
- Semantische tokens laden sneller
- Browsers aanvaarden geen ruwe kleuren in componenten
! De component vraagt om "action". Het thema beslist welk groen, of welke andere kleur, dat is.
? Wat beperkt `65ch`?
+ De breedte, gemeten in tekens van het huidige lettertype
- Het aantal regels
- De hoogte van een kop
! Eén `ch` is de breedte van het cijfer nul, dus de grens volgt het lettertype en de grootte.
```
