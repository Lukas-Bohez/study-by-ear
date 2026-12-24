# Verbinden met MCP
% MCP uitgelegd: één stekker tussen AI-agents en je apps
> Elke app een eigen koppeling met elk AI-programma: daar komt geen einde aan. Het Model Context Protocol is de ene stekker die op allebei past.

## Het probleem van de stekkers
Stel dat er tien AI-programma's zijn en honderd apps. Zonder afspraak heb je duizend koppelingen nodig, en elke gaat op een ander moment stuk. Met één afspraak maakt elk programma en elke app ze één keer. Dat zijn er honderdtien.

Die afspraak heet MCP, het Model Context Protocol. Ze verscheen eind 2024 als open standaard, en veel AI-programma's begrijpen ze.

## Wie is wie
De server biedt iets aan: je agenda, een database, een tekenprogramma. De client zit in het AI-programma en praat met servers. Let op het woord server: dat hoeft geen grote machine ver weg te zijn. Vaak is het een klein programma op je eigen computer.

Een server kan drie dingen aanbieden. Tools zijn acties, gekozen door het model. Resources zijn dingen om te lezen, zoals een bestand. Prompts zijn kant-en-klare vragen die je zelf kiest, uit een menu.

## Een server in tien regels

```python
from mcp.server import MCPServer

mcp = MCPServer("library")

@mcp.tool()
def find_book(title: str) -> str:
    """Find a book by a part of its title. Returns shelf and status."""
    book = catalogue.search(title)
    return f"Shelf {book.shelf}, {book.status}" if book else "No such book."

mcp.run()
```

We geven de server een naam. Dan volgt een gewone functie die een boek zoekt. De regel erboven zegt: dit is een tool. De bibliotheek maakt de beschrijving uit de naam, de types en de tekst tussen de aanhalingstekens. Die tekst doet er dus weer toe.

Versies veranderen, dus zoek de huidige vorm op in de officiële documentatie voor je er een bouwt.

## Kijk uit wat je inplugt
Een server die je installeert, draait met jouw rechten. En wat een tool terugstuurt, wordt door je agent gelezen, ook als iemand er instructies in verstopt heeft. Verbind dus alleen servers die je vertrouwt, en geef ze niet meer rechten dan nodig. Daarover gaat de volgende les.

## Is dit waar?
**Q.** MCP is een taalmodel. Waar?

Nee. Het is een afspraak over hoe een programma en een app met elkaar praten.

**Q.** Een MCP-server draait altijd op het internet. Waar?

Nee. Veel draaien op je eigen computer.

```quiz
? Wat lost MCP op?
+ Niet elk paar heeft een eigen koppeling nodig
- Modellen worden slimmer
- Computers verbruiken minder
! Eén stekker, veel toestellen.
? Wie kiest een tool, en wie kiest een prompt?
+ Het model kiest de tool, jij kiest de prompt
- Jij kiest allebei
- De server kiest allebei
! En het programma beslist of een tool echt mag draaien.
? Wat controleer je voor je de server van iemand anders toevoegt?
+ Wie hem maakte en wat hij mag doen
- Of het logo mooi is
- Hoe lang de naam is
! Hij draait met jouw rechten.
```
