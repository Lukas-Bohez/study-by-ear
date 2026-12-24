# Een wijziging door alle lagen
% Full stack oefenen: één wijziging door alle lagen
> Iemand vraagt een klein extra veld. Je kent nu alle lagen, dus het is tijd om ze in de juiste volgorde te doorlopen, en te bewijzen dat het resultaat werkt.

## De vraag
De klant zegt: "Als we een robot vervangen, willen we noteren waarom." Een klein zinnetje. Stel drie vragen voor je iets typt. Is een reden verplicht? Is het vrije tekst of een keuze uit een lijst? Wie mag ze zien?

De klant antwoordt: ze is verplicht, het is een keuze uit vier redenen plus een optionele opmerking, en iedereen die de robot kan zien, kan de reden zien. Nu kun je beginnen.

## Stap voor stap
1. De enum. Maak de vier redenen op één plek in de API: broken, stolen, upgrade en other. Registreer ze voor GraphQL, zodat de client dezelfde lijst krijgt.
2. De entity. Voeg de reden en de opmerking toe aan de vervanging. Oudere vervangingen hebben geen reden, dus de code moet aanvaarden dat ze ontbreekt.
3. De input. Voeg beide velden toe aan het inputtype. De reden moet er een uit de enum zijn. De opmerking is optioneel en heeft een maximale lengte.
4. De service. Ze krijgt de reden en bewaart ze. Is de reden "other", dan is de opmerking verplicht. Dat is een regel tussen twee velden, dus hij hoort hier.
5. De output. Voeg de reden toe aan het objecttype, en maak ze nullable omwille van de oude gegevens.
6. De operatie. Voeg in de front-end de variabelen toe aan de mutation, en vraag de reden op in de query.
7. De store. Geef de waarden door, en zet het resultaat in de lijst.
8. Het formulier. Een keuzelijst met vier opties en een tekstveld. Toon de melding voor een ontbrekende opmerking bij het veld.
9. De teksten. Vertaal de vier labels in elke taal van de app.
10. De tests. Elke reden wordt aanvaard, een onbekende wordt geweigerd, en "other" zonder opmerking wordt geweigerd.

Na stap vijf kun je de wijziging al proberen in een GraphQL-client, zonder scherm. Werkt het daar, dan moet een later probleem in de front-end zitten. Daarom werk je van binnen naar buiten.

## Een fout vinden
Werkt er iets niet, gok dan niet. Knip de route in twee. Open het netwerkpaneel en kijk naar het verzoek. Vertrok het, en bevat het de reden?

Ontbreekt de reden in het verzoek, dan zit het probleem in het formulier, de store of de operatie. Staat ze erin, kijk dan naar het antwoord. Een fout over het type wijst naar de input. Een forbidden wijst naar een guard. Is het antwoord juist, maar verandert het scherm niet, dan zit het probleem in de store of de component.

## Zie je deze melding, kijk dan hier
**"Cannot query field on type"?** Het veld bestaat niet in het schema, of het heeft een andere naam. Kijk naar het objecttype en naar het gegenereerde schema.

**"Cannot return null for non-nullable field"?** De API beloofde een waarde en heeft er geen. Vaak zijn het oude gegevens. Maak het veld nullable, of vul de oude documenten in.

**"Nest can't resolve dependencies"?** Een klasse vraagt een provider die niet beschikbaar is in haar module. Importeer de module die hem exporteert, of voeg de provider toe.

**"Variable of required type was not provided"?** De front-end stuurde geen waarde voor een verplichte variabele. Kijk naar de naam, want één letter is genoeg.

**Het veld is undefined op het scherm, zonder enige fout?** Je vroeg er niet om in de query. GraphQL stuurt alleen wat je opvraagt.

## Klopt dit?
**Q.** Het nieuwe veld werkt voor nieuwe vervangingen, dus de wijziging is klaar. Klopt dat?

Nog niet. Open ook een oude vervanging. Daar valt een ontbrekende reden op. Probeer de wijziging daarna als een gebruiker met minder rechten, op een telefoon en in een andere taal.

**Q.** Het gaat sneller om met het formulier te beginnen, want dan ziet de klant al iets. Klopt dat?

Een beeld van het formulier kan helpen om de details af te spreken, dus een schets is goed. Voor de code geeft een formulier zonder API je verzonnen gegevens, en een deel van het werk moet je dan opnieuw doen.

**Q.** Ik kan de vier redenen als gewone teksten in de front-end en in de API zetten. Is dat een probleem?

Ze groeien uit elkaar. Op een dag voegt iemand op één plek een vijfde reden toe. Laat de API eigenaar zijn van de lijst. De front-end bezit alleen de vertalingen, en een test kan controleren of elke reden een label heeft.

## Waar hoort de wijziging?
**Q.** Een week later wil de klant een vijfde reden: verhuurd. Wat verander je nu?

Alleen de enum in de API en de labels in elke taal. Moet je meer veranderen, dan stond de lijst op meer dan één plek. Dat is een goed moment om het te herstellen.

**Q.** De klant wil zien hoe vaak elke reden voorkomt. Waar bereken je dat?

In de database, door te groeperen op de reden en te tellen. Geef het een eigen query die een reden en een aantal teruggeeft. Stuur niet alle vervangingen naar de browser om ze daar te tellen. Tel de oude zonder reden apart, en noem ze "onbekend".

**Q.** Hoe leg je deze wijziging in één minuut uit?

Zeg wat de gebruiker nu kan, en dan de route: het formulier stuurt een mutation, de guard controleert het recht, de input controleert de vorm, de service controleert de regel over "other", en de entity bewaart het. Toon dan het bewijs: één die lukt, één die geweigerd wordt, en een oude die nog altijd opent. Een korte route en echt bewijs overtuigen meer dan een lange lijst bestanden.

```quiz
? "Other vraagt een opmerking" is een regel over twee velden. Waar hoort hij?
+ In de service
- In de enum
- In de vertaalbestanden
! De input controleert elk veld. De service kent de regel die ze verbindt.
? Waarom is het nieuwe veld nullable in de output?
+ Oudere documenten hebben geen reden
- Enums zijn altijd nullable
- Het formulier kan gesloten zijn
! Een verplicht veld zonder waarde zou het hele object laten mislukken bij oude gegevens.
? Het verzoek bevat de reden, het antwoord is juist, maar het scherm blijft gelijk. Waar kijk je?
+ In de store en de component
- In de guard
- In de entity
! Alles tot en met het antwoord werkt, dus de fout zit erna.
? Welke controle vergeten mensen het vaakst na het toevoegen van een veld?
+ Gegevens openen van voor de wijziging
- De code compileren
- De branch een naam geven
! Nieuwe gegevens hebben het veld altijd. Oude gegevens tonen of je het ontbreken opving.
```
