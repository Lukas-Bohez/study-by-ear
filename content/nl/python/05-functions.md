# Functies
% Python-functies uitgelegd: invoer, return en namen
> Geef een stuk werk een naam, en je hoeft nooit meer na te denken over hoe het gaat. Zo worden kleine programma's groot.

## Een machine met een naam

```python
def prijs_met_btw(prijs, tarief=0.21):
    return round(prijs * (1 + tarief), 2)

print(prijs_met_btw(100))
print(prijs_met_btw(100, 0.06))
```

Het woord def zegt: ik ga iets uitleggen. Dan volgen de naam, en wat erin gaat. Het woord return zegt wat eruit komt. De tweede waarde heeft een standaard. Zeg je niets, dan is het eenentwintig procent.

De eerste oproep geeft honderdeenentwintig, de tweede honderdzes.

## Tonen is niet geven
Deze fout maakt iedereen één keer. Print toont iets op het scherm, voor mensen. Return geeft iets terug, voor de rest van het programma. Een functie die alleen print, is een kok die de soep beschrijft, maar ze niet op tafel zet.

## Wat binnen gebeurt, blijft binnen
Een naam die je in een functie maakt, bestaat alleen daar. Dat is goed nieuws. Je kunt het woord totaal in tien functies gebruiken, en ze zitten elkaar niet in de weg. Wat een functie nodig heeft, geef je mee. Wat ze gemaakt heeft, geeft ze terug.

## Eén ding, en een goede naam

```python
def is_weekend(dag):
    return dag in ("zaterdag", "zondag")

if is_weekend(vandaag):
    uitslapen()
```

De laatste twee regels kun je hardop lezen, en iedereen begrijpt ze. Een goede functie doet één ding, en haar naam zegt welk. Heb je het woord en nodig in de naam, maak er dan twee.

## Wat komt eruit
**Q.** Een functie heeft geen return. Wat krijg je terug?

None. Zo zegt Python: niets.

**Q.** Na return staan nog twee regels. Wanneer worden die uitgevoerd?

Nooit. Bij return is de functie klaar.

```quiz
? Wat is het verschil tussen print en return?
+ Print toont het aan mensen, return geeft het aan het programma
- Er is er geen
- Return is sneller
! Alleen met wat teruggegeven is, kun je verder rekenen.
? Wat doet een standaardwaarde?
+ Ze wordt gebruikt als je niets meegeeft
- Ze kan niet veranderd worden
- Ze maakt de functie veiliger
! Hier is het tarief eenentwintig procent, tenzij je iets anders zegt.
? Wat is een goede naam voor een functie?
+ Een die zegt wat ze doet
- Zo kort mogelijk
- Je eigen naam
! Je leest code veel vaker dan je ze schrijft.
```
