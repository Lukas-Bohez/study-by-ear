# Werkt het echt
% AI-agents testen: evals, kosten en samenwerken
> Het werkte toen je het toonde. Maar werkt het ook op een regenachtige dinsdag met een rare vraag? Dat weet je alleen als je het meet.

## Twintig vragen
Een gewoon programma geeft op dezelfde vraag hetzelfde antwoord. Een agent niet. Eén goed resultaat zegt weinig, en één slecht ook.

Verzamel dus twintig echte taken, met wat eruit moet komen. Neem makkelijke, moeilijke, en twee waarbij het juiste antwoord is: dat kan ik niet. Zo'n set heet een eval. Draai hem na elke wijziging.

```python
passed = 0
for task in tasks:
    result = agent(task.question)
    passed += task.check(result)
print(f"{passed} of {len(tasks)}")
```

Begin vandaag met vijf. Een kleine set die je gebruikt, is beter dan een grote die je nog aan het plannen bent.

## Beoordeel het resultaat
Controleer met code waar het kan: bestaat het bestand, slagen de tests, klopt het bedrag? Voor smaak, zoals de toon van een brief, kun je een tweede model laten oordelen met een vragenlijst. Maar controleer die rechter af en toe zelf.

Kijk naar het resultaat, niet naar de weg. Een agent die een andere weg neemt dan jij, en aankomt, deed het goed.

## Lees het dagboek
Bewaar elke stap: wat vroeg het, welke tool, wat kwam terug. Gaat er iets mis? Lees het dan vanaf het begin. Bijna altijd vind je het moment waarop het van de weg raakte, en vaak is de oorzaak een vage beschrijving of een resultaat dat afgekapt was.

## Wat het kost
Je betaalt voor wat erin gaat en wat eruit komt, geteld in tokens, stukjes van woorden. Omdat het hele gesprek bij elke stap meegaat, zijn de laatste stappen het duurst. Drie dingen helpen.

- Houd het begin van het gesprek gelijk, zodat de aanbieder het kan hergebruiken. Dat heet caching.
- Laat tools minder teruggeven.
- Gebruik een klein model voor eenvoudig werk, en meet of het goed genoeg is.

Reken per afgewerkte taak, niet per vraag. Een goedkoop model dat drie keer opnieuw moet beginnen, is niet goedkoop.

## Meerdere agents
Soms deelt één agent werk uit: drie helpers lezen elk een deel, en geven een kort verslag terug. Het bureau van de eerste blijft schoon, en het gaat sneller. Maar ze weten niet wat de anderen doen. Het past dus bij lezen en zoeken, en veel minder bij samen één ding schrijven.

## Is dit waar?
**Q.** De demonstratie ging goed, dus het is klaar. Waar?

Nee. Een demonstratie is één taak. Probeer er twintig, en probeer ze meer dan één keer.

**Q.** Meer agents zijn altijd beter. Waar?

Nee. Begin met één. Voeg er pas een toe als je kunt meten dat het helpt.

```quiz
? Wat is een eval?
+ Een vaste set taken met een manier om het resultaat te beoordelen
- Een groter model
- De rekening op het einde van de maand
! Draai hem na elke wijziging.
? Waarom zijn de laatste stappen van een lange taak het duurst?
+ Het hele gesprek gaat opnieuw mee
- Het model wordt moe
- De tools worden trager
! Daarom bespaart een opgeruimd bureau ook geld.
? Voor welk werk helpen meerdere agents het meest?
+ Veel bronnen tegelijk lezen
- Eén korte zin schrijven
- Twee getallen optellen
! Elk leest een deel, en één zet het samen.
```
