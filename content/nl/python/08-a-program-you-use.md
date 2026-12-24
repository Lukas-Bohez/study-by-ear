# Een programma dat je gebruikt
% Bouw een nuttig Python-script: orden je downloads
> Alles uit deze cursus in dertig regels: een programma dat je downloadmap opruimt, en eerst toont wat het gaat doen.

## Eerst in woorden
Begin niet met code. Zeg wat er moet gebeuren. Bekijk elk bestand in de map. Kies een lade op basis van het laatste deel van de naam. Toon het plan. En verplaats pas iets als ik erom vraag.

Vier zinnen, en bijna vier functies. Dat is programmeren: de vraag zo klein maken dat elk stuk makkelijk is.

## De keuze

```python
import sys
from pathlib import Path

LADES = {
    "Foto's": {".jpg", ".png", ".webp"},
    "Documenten": {".pdf", ".docx", ".txt"},
    "Muziek": {".mp3", ".flac"},
}

def lade_voor(bestand):
    for naam, eindes in LADES.items():
        if bestand.suffix.lower() in eindes:
            return naam
    return "Andere"
```

Bovenaan staat een woordenboek: de naam van een lade, en de eindes die erin horen. De functie gaat langs de lades. Zit het einde van het bestand erin, dan geeft ze de naam terug. Paste er niets, dan wordt het: andere. We maken het einde eerst klein, want sommige camera's schrijven het in hoofdletters.

## Het werk

```python
def opruimen(map_, echt=False):
    for bestand in sorted(map_.iterdir()):
        if not bestand.is_file() or bestand.name.startswith("."):
            continue
        doel = map_ / lade_voor(bestand) / bestand.name
        if doel.exists():
            print("overslaan, bestaat al:", bestand.name)
            continue
        print(bestand.name, "->", doel.parent.name)
        if echt:
            doel.parent.mkdir(exist_ok=True)
            bestand.rename(doel)

opruimen(Path(sys.argv[1]), echt="--go" in sys.argv)
```

Voor elk bestand: is het een map, of verborgen? Ga dan door naar het volgende. We berekenen waar het heen moet. Staat er al een bestand met die naam? Dan laten we het met rust, want we overschrijven nooit iets. We tonen het plan. En alleen als je go gezegd hebt, maken we de lade en verplaatsen we het bestand.

## Kijk voor je springt
Zonder dat ene woord vertelt het programma alleen wat het zou doen. Dat heet een dry run, en het is het verschil tussen een hulpmiddel dat je vertrouwt en een waar je bang voor bent. Probeer het eerst op een kopie van een map.

## En nu
Verander iets. Voeg een lade toe voor video's. Zet foto's in een map per jaar. Programmeren leer je door iets stuk te maken dat werkt, en het te herstellen. Kies daarna een klein klusje dat je elke week ergert. Dat is het beste volgende project.

## Leg het uit
**Q.** Waarom slaat het programma een bestand over dat al in de lade staat?

Omdat twee verschillende bestanden dezelfde naam kunnen hebben. Bij overschrijven ben je er één kwijt.

**Q.** Waarom staat de lijst met lades bovenaan, en niet in de functie?

Dat is het deel dat je wilt veranderen. Dus houd je het apart van hoe het werkt.

```quiz
? Wat is een dry run?
+ Tonen wat er zou gebeuren, zonder het te doen
- Een programma draaien zonder stroom
- Alles wissen en opnieuw beginnen
! Bouw het in alles wat verplaatst of wist.
? Wat doet `continue` in een lus?
+ Het gaat door naar de volgende ronde
- Het stopt het programma
- Het begint opnieuw bij het begin
! Helemaal stoppen met de lus heet break.
? Wat is het beste begin van een nieuw programma?
+ In gewone woorden zeggen wat er moet gebeuren
- De kleuren kiezen
- Tien pakketten installeren
! Daarna staan de functies er bijna.
```
