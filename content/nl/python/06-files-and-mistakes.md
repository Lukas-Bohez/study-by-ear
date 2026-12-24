# Bestanden en fouten
% Python-bestanden, CSV en exceptions uitgelegd
> Een programma dat alles vergeet als het stopt, is speelgoed. Bewaar iets in een bestand, en wees klaar voor de dag dat het bestand er niet is.

## Lezen en schrijven

```python
from pathlib import Path

Path("notities.txt").write_text("Brood kopen\nBo bellen\n", encoding="utf-8")

for regel in Path("notities.txt").read_text(encoding="utf-8").splitlines():
    print("-", regel)
```

We nemen een pad, en schrijven er twee regels tekst naartoe. Dan lezen we het terug, regel per regel. Zeg altijd welke codering je gebruikt. Anders ziet de letter é er bij jou goed uit, en wordt hij bij iemand anders onzin.

Let op: schrijven vervangt het hele bestand. Wat erin stond, is weg, zonder een vraag.

## Een tabel

```python
import csv

with open("verkoop.csv", newline="", encoding="utf-8") as bestand:
    for rij in csv.DictReader(bestand):
        print(rij["product"], float(rij["prijs"]))
```

Elk rekenblad kan bewaren als CSV: een regel per rij, met een komma ertussen. Knip de regels niet zelf in stukken, want op een dag staat er een komma in een naam. Dit hulpmiddel van Python weet dat. Het woord with sluit het bestand netjes, ook als er iets misgaat.

## Als het misgaat

```python
try:
    tekst = Path("instellingen.json").read_text(encoding="utf-8")
except FileNotFoundError:
    tekst = "{}"
```

Probeer dit. En is het bestand er niet, gebruik dan lege instellingen. Merk op dat we één soort fout noemen. Vang je alles op, dan verstop je ook je eigen tikfouten, en dan zoek je uren.

Vraag je bij elke fout af: weet ik nu wat te doen? Zo ja, vang hem op. Zo nee, laat hem komen. Een eerlijke crash is beter dan een fout resultaat.

## Wat doe je
**Q.** Je wilt een regel toevoegen aan een bestand, en de rest houden.

Open het met de letter a, van append. Met de letter w begin je met een leeg bestand.

**Q.** In de kolom prijs staat: gratis. Wat gebeurt er met float?

Een ValueError. Hier weet je wel wat te doen: reken het als nul, of sla de rij over en meld het.

```quiz
? Wat doet `write_text` met een bestaand bestand?
+ Het vervangt alles
- Het voegt achteraan tekst toe
- Het vraagt eerst
! Kijk dus twee keer naar de naam van het bestand.
? Waarom noem je de soort fout na except?
+ Zodat je geen andere fouten verstopt
- Omdat het sneller is
- Python kan niet anders
! Vang alleen wat je kunt oplossen.
? Waarom de csv-module, en niet knippen bij de komma's?
+ Er kan een komma in een waarde staan
- Het ziet er beter uit
- Komma's zijn verboden
! Zoals in de naam van een bedrijf.
```
