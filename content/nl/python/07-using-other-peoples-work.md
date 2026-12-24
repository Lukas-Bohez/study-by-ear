# Het werk van anderen gebruiken
% Python-pakketten, pip en virtuele omgevingen
> Python heeft meer dan een half miljoen pakketten die iemand anders al gemaakt heeft. Zo gebruik je ze zonder je computer overhoop te halen.

## Wat er al is

```python
import random
from datetime import date

print(random.choice(["thee", "koffie"]))
print((date(2027, 1, 1) - date.today()).days)
```

Veel komt al mee met Python. Het woord import haalt het uit de kast. Hier laten we het toeval een drankje kiezen, en tellen we de dagen tot een datum. Je neemt twee datums, trekt ze van elkaar af, en vraagt de dagen.

## Een kamer per project
Het ene project heeft een oude versie van een pakket nodig, het andere een nieuwe. Zet je alles op één plaats, dan gaat een van de twee stuk. Dus krijgt elk project een eigen kamer: een virtuele omgeving.

```bash
python -m venv .venv
source .venv/bin/activate
pip install requests
pip freeze > requirements.txt
```

De eerste regel bouwt de kamer. De tweede gaat naar binnen. Op Windows ziet die regel er iets anders uit. Dan brengt pip een pakket binnen. De laatste regel schrijft op wat er in de kamer staat, zodat iemand anders dezelfde kan bouwen.

## Het internet iets vragen

```python
import requests

antwoord = requests.get("https://api.example.com/weer", params={"stad": "Gent"}, timeout=10)
antwoord.raise_for_status()
print(antwoord.json()["graden"])
```

We vragen een adres naar het weer in een stad. We wachten hoogstens tien seconden, want zonder die grens kan een programma eeuwig blijven hangen. De volgende regel geeft een fout als de server zegt dat er iets mis is. En dan krijgen we een woordenboek, net als in les vier.

## Goed kiezen
Iedereen mag een pakket publiceren, ook iemand met slechte plannen. Kijk naar de spelling van de naam, want er bestaan nabootsingen met één andere letter. Kijk wanneer het voor het laatst gewijzigd is, en hoeveel mensen het gebruiken. En vraag je af of je het nodig hebt, of dat tien eigen regels volstaan.

## Wat doe je
**Q.** Je krijgt de fout: no module named requests. Wat is er waarschijnlijk mis?

Je bent niet in de kamer, of het pakket is in een andere geïnstalleerd.

**Q.** Zet je de map van de omgeving in Git?

Nee. Je zet de lijst erin. De kamer kun je altijd opnieuw bouwen.

```quiz
? Waarom krijgt elk project een virtuele omgeving?
+ Zodat versies elkaar niet in de weg zitten
- Om Python sneller te maken
- Omdat het wettelijk verplicht is
! Elk project heeft zijn eigen kamer.
? Waarvoor dient `timeout`?
+ Zodat het programma niet eeuwig wacht
- Om de computer uit te zetten
- Om het antwoord korter te maken
! Servers antwoorden soms gewoon niet.
? Wat controleer je voor je een pakket installeert?
+ De juiste naam, en of het nog onderhouden wordt
- Alleen het logo
- De lengte van de naam
! Eén foute letter kan de val van iemand anders zijn.
```
