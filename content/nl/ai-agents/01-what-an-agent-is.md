# Wat een agent is
% Wat is een AI-agent? De lus uitgelegd in gewone woorden
> Een chatbot antwoordt. Een agent doet iets, bekijkt het resultaat en beslist wat er volgt. Die kleine lus is het hele idee.

## Van antwoorden naar doen
Een taalmodel leest tekst en schrijft tekst. Meer kan het uit zichzelf niet. Het kan geen bestand openen, het weet niet hoe laat het is, en na zijn antwoord is het jou vergeten.

Een agent is een programma rond zo'n model. Het programma geeft het model een doel en een lijst van dingen die het mag gebruiken. Het model antwoordt: gebruik deze maar. Het programma doet dat, en geeft terug wat eruit kwam. Dan mag het model opnieuw kiezen.

Denk aan een kok die niet van tafel mag, en een hulpje dat dat wel mag. De kok zegt: open de koelkast, wat zit erin? Het hulpje kijkt en vertelt het. De kok denkt opnieuw na. Samen krijgen ze een maaltijd op tafel.

## De lus in code

```python
messages = [goal]
for step in range(20):
    answer = ask_model(messages, tools)
    messages.append(answer)
    if not answer.tool_calls:
        break
    for call in answer.tool_calls:
        messages.append(run(call))
```

Dit is bijna alles. We beginnen met het doel. We vragen het model. Wil het geen hulpmiddel gebruiken, dan is het klaar. Wil het dat wel, dan voeren we het uit, en we voegen het resultaat toe aan het gesprek. Dan vragen we opnieuw.

Let op twee dingen. Het model doet nooit zelf iets: jouw programma doet het, dus jouw programma kan ook nee zeggen. En er is een grens van twintig stappen, want een lus zonder grens kan de hele nacht doorgaan en je de rekening sturen.

## Heb je er een nodig
Vaak niet. Ken je de stappen vooraf, schrijf ze dan in gewone code. Dat is goedkoper, sneller en altijd hetzelfde. Een agent is de moeite waard als de stappen afhangen van wat je onderweg vindt: een fout zoeken, bronnen vergelijken, een rommelige map uitzoeken.

**Volstaat één vraag?** Stel dan één vraag.

**Zijn de stappen altijd dezelfde?** Schrijf dan een programma, en laat het model er één stap van doen.

**Hangt de volgende stap af van het vorige resultaat?** Dan heeft een agent zin.

## Is dit waar?
**Q.** Het model opent het bestand zelf. Waar?

Nee. Het vraagt erom. Jouw programma opent het bestand, en precies daar houd je de controle.

**Q.** Meer vrijheid geeft altijd een betere agent. Waar?

Nee. Elke keuze is ook een kans om fout te gaan. Begin met het eenvoudigste dat werkt.

```quiz
? Wat maakt iets tot een agent?
+ Het gebruikt resultaten om zijn volgende stap te kiezen
- Het spreekt met een stem
- Het draait op een grote computer
! De lus maakt het verschil, niet de grootte.
? Waarom zit er een grens in de lus?
+ Zodat hij niet eeuwig kan doorgaan
- Omdat modellen maar tot twintig kunnen tellen
- Om hem sneller te maken
! Elke stap kost tijd en geld.
? Je hernoemt honderd bestanden volgens een vaste regel. Wat gebruik je?
+ Een gewoon script
- Een agent met tien hulpmiddelen
- Twee agents die elkaar controleren
! Bekende stappen horen in code.
```
