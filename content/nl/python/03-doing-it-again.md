# Het nog eens doen
% Python-lussen uitgelegd: for, while en range
> Computers vervelen zich niet. Met twee woorden laat je ze iets tien keer doen, of een miljoen keer, of tot het lukt.

## Voor alles op een rij

```python
for fruit in ["appel", "peer", "pruim"]:
    print("Ik lust", fruit)
```

Lees het hardop: voor elk stuk fruit in deze rij, toon dat ik het lust. Het woord fruit krijgt in elke ronde een andere waarde. Na het laatste gaat het programma eronder verder.

## Tellen

```python
for getal in range(5):
    print(getal)
```

Welke getallen zie je? Nul, één, twee, drie, vier. Dat zijn er vijf, maar vijf zelf is er niet bij. Programmeurs beginnen bij nul, en het einde doet niet mee. Dat voelt een week lang vreemd, en daarna is het handig: vijf rondes, de getallen onder vijf.

## Onderweg verzamelen

```python
totaal = 0
for prijs in [3, 5, 2]:
    totaal = totaal + prijs
print(totaal)
```

Dit patroon komt overal terug. Voor de lus zet je een lege pot klaar. In elke ronde doe je er iets bij. Na de lus kijk je wat erin zit. Tien.

Kijk weer naar de ruimte aan het begin. Stond de laatste regel in de lus, dan zag je drie, acht en tien.

## Tot het lukt

```python
antwoord = ""
while antwoord != "stop":
    antwoord = input("Nog een? ")
```

Gebruik for als je weet waar je doorheen gaat. Gebruik while als je alleen weet wanneer het voorbij is. Maar let op: als er in de lus niets verandert, stopt hij nooit. Dan druk je op control en C.

## Wat komt eruit
**Q.** Hoe vaak loopt een lus over range drie?

Drie keer, met nul, één en twee.

**Q.** Je zet totaal is nul in de lus. Wat gaat er mis?

De pot wordt in elke ronde leeggemaakt. Op het einde zit alleen de laatste prijs erin.

```quiz
? Wat is het laatste getal van `range(10)`?
+ 9
- 10
- 11
! Het einde doet niet mee.
? Wanneer kies je while?
+ Als je vooraf niet weet hoeveel rondes het duurt
- Als je door een lijst gaat
- Als het snel moet
! Zoals vragen tot iemand een goed antwoord typt.
? Waar hoort de lege pot?
+ Voor de lus
- In de lus
- Na de lus
! In de lus zou hij telkens leeggemaakt worden.
```
