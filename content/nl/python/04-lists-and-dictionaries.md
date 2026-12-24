# Lijsten en woordenboeken
% Python-lijsten en dictionaries voor beginners
> Een lijst is een rij, een woordenboek is een kast met etiketten. Bijna elk programma dat je ooit schrijft, is met die twee gebouwd.

## Een rij

```python
rij = ["Amir", "Bo", "Cleo"]
rij.append("Dina")
print(rij[0])
print(rij[-1])
print(len(rij))
```

We maken een rij met drie mensen, en Dina sluit achteraan aan. Nummer nul is de eerste: Amir. Min één is de laatste: Dina. En de lengte is vier.

Een stuk eruit neem je met een dubbelpunt. Van één tot drie geeft Bo en Cleo: het begin doet mee, het einde niet. Net als bij range.

## Laden met etiketten

```python
telefoon = {"Amir": "0470 11", "Bo": "0471 22"}
telefoon["Cleo"] = "0472 33"
print(telefoon["Bo"])
print(telefoon.get("Dina", "onbekend"))
```

In een woordenboek zoek je niet op plaats, maar op naam. Achter elke sleutel zit een waarde. Vraag je een naam die niet bestaat, dan krijg je een fout. Met get kun je zeggen wat je in de plaats wilt.

Iets vinden gaat ook heel snel. In een lijst van een miljoen namen moet je langs de rij lopen. In een woordenboek ga je recht naar de lade.

## Dingen tellen

```python
stemmen = ["pizza", "soep", "pizza"]
aantal = {}
for stem in stemmen:
    aantal[stem] = aantal.get(stem, 0) + 1
```

Hier komt alles samen. Voor elke stem openen we zijn lade. Is er nog geen, dan beginnen we bij nul. Dan komt er één bij. Op het einde heeft pizza er twee, en soep één.

## Twee namen, één lijst

```python
a = [1, 2]
b = a
b.append(3)
print(a)
```

Je ziet één, twee, drie. Niet alleen b is veranderd, maar a ook, want beide etiketten hangen aan dezelfde lijst. Wil je een kopie, vraag er dan om: a punt copy.

## Welke neem je
**Q.** De stappen van een recept.

Een lijst. De volgorde telt.

**Q.** De prijs van elk product in een winkel.

Een woordenboek. Je zoekt een product op zijn naam.

```quiz
? Wat staat er op plaats 1 van een lijst?
+ Het tweede item
- Het eerste item
- Het laatste item
! Het tellen begint bij nul.
? Wat doet `get` als de sleutel ontbreekt?
+ Het geeft terug wat je daarvoor koos
- Het stopt het programma
- Het wist het woordenboek
! Zonder keuze krijg je None, en dat is niets.
? Je schrijft b = a, en verandert b. Wat gebeurt er met lijst a?
+ Die verandert mee
- Niets
- Die wordt leeg
! Twee etiketten aan één lijst.
```
