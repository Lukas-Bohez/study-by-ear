# Je eerste programma
% Python leren door te luisteren: je eerste programma
> Een programma is een lijst van dingen om te doen, van boven naar onder. In vijf regels heb je er al een dat terugpraat.

## Waarom Python
Python leest bijna als gewoon Engels, en het wordt voor echt werk gebruikt: websites, wetenschap, automatisering en artificiële intelligentie. Het is gratis. Je installeert het van python punt org, of je probeert het eerst in de browser.

## Praten en luisteren

```python
naam = input("Hoe heet je? ")
print("Dag,", naam)
```

De eerste regel stelt een vraag en wacht. Wat je typt, krijgt een etiket. Dat etiket heet een variabele, en hier heet ze naam. De tweede regel toont een groet, en vult in wat achter het etiket zit.

Het gelijkteken betekent hier niet: is gelijk aan. Het betekent: vanaf nu hoort dit etiket bij dat ding. Je leest het van rechts naar links.

## Tekst is geen getal

```python
leeftijd = input("Hoe oud ben je? ")
print(leeftijd + 1)
```

Dit gaat mis. Wat iemand typt, is altijd tekst, ook als het op een getal lijkt. En tekst plus één betekent niets. Dus maak je er eerst een geheel getal van.

```python
leeftijd = int(input("Hoe oud ben je? "))
print(f"Volgend jaar word je {leeftijd + 1}.")
```

De letter f voor de aanhalingstekens is handig. Alles tussen accolades wordt uitgerekend en ingevuld.

## Een fout lezen

```text
TypeError: can only concatenate str (not "int") to str
```

Rode tekst voelt als een straf, maar het is een brief met een adres. Lees de laatste regel eerst: die zegt wat er mis is. De regels erboven zeggen waar. Hier: je probeerde een getal aan een tekst te plakken.

## Wat komt eruit
**Q.** Het programma zegt: a is drie, b is a, a is vijf. Wat is b?

Drie. B kreeg het ding waar a op dat moment naar wees. Later kreeg a een ander.

**Q.** Je telt de tekst twee en de tekst drie op. Wat krijg je?

Drieëntwintig, als tekst. Tussen teksten plakt de plus.

```quiz
? Wat geeft `input` altijd terug?
+ Tekst
- Een getal
- Niets
! Gebruik int om er een geheel getal van te maken.
? Wat doet één gelijkteken?
+ Het geeft iets een naam
- Het vergelijkt twee dingen
- Het lost een vergelijking op
! Vergelijken doe je met twee.
? Waar begin je een fout te lezen?
+ Bij de laatste regel
- Bij de eerste regel
- In het midden
! Daar staat wat er mis is.
```
