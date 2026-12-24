# Keuzes maken
% Python if, elif en else uitgelegd met geluid
> Als het regent, neem een paraplu. Programma's beslissen precies zo, en de ruimte aan het begin van de regel zegt wat samen hoort.

## Als, anders als, anders

```python
graden = 31

if graden > 30:
    print("Zwemmen")
elif graden > 15:
    print("Wandelen")
else:
    print("Thee")
```

Python probeert ze van boven naar onder, en stopt bij de eerste die waar is. Boven dertig graden: zwemmen. Zo niet, boven vijftien: wandelen. In alle andere gevallen: thee. Van de drie gebeurt er maar één.

De volgorde telt dus. Zou je eerst naar vijftien vragen, dan is eenendertig graden ook meer dan vijftien, en zwemt er nooit iemand.

## De ruimte hoort bij de taal
Vier spaties aan het begin zeggen: deze regel hoort bij de vraag erboven. Andere talen gebruiken daar haakjes voor. In Python is de vorm van de pagina de betekenis. Eén spatie te weinig, en het programma doet iets anders, of het weigert.

## Vergelijken
Twee gelijktekens vragen: zijn deze gelijk? Een uitroepteken met een gelijkteken vraagt: zijn ze verschillend? En je kunt vragen verbinden met and, or en not, dus en, of en niet.

```python
if leeftijd >= 6 and leeftijd < 12:
    prijs = 4
if not tickets:
    print("Uitverkocht")
```

De eerste vraag is waar voor kinderen van zes tot en met elf. De tweede is een mooie gewoonte in Python: een lege lijst, een lege tekst en nul tellen allemaal als nee. Als er geen tickets zijn, staat er dus letterlijk.

## De randen
De meeste fouten met keuzes zitten op de rand. Is iemand van precies twaalf nog een kind? Probeer altijd drie waarden: er net onder, er precies op, en er net boven.

## Wat komt eruit
**Q.** In het eerste voorbeeld is het precies dertig graden. Wat zegt het programma?

Wandelen. Dertig is niet meer dan dertig.

**Q.** Je schrijft een if, en eronder drie regels met vier spaties. Hoeveel horen erbij?

Alle drie, tot de eerste regel die meer naar links begint.

```quiz
? Hoe vraag je of x zeven is?
+ `if x == 7:`
- `if x = 7:`
- `if x is equal 7:`
! Eén gelijkteken geeft een naam, twee vergelijken.
? Hoeveel takken van één if, elif, else worden uitgevoerd?
+ Hoogstens één
- Alle die waar zijn
- Altijd twee
! Python stopt bij de eerste die waar is.
? Als wat telt een lege lijst in een if?
+ Als nee
- Als ja
- Als een fout
! Daarom leest dat zo vlot.
```
