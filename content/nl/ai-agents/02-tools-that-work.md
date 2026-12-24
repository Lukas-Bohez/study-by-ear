# Hulpmiddelen die werken
% Tools voor AI-agents: namen, beschrijvingen en fouten
> Een model kiest zijn hulpmiddelen door jouw beschrijving te lezen. De beste verbetering is dus vaak geen beter model, maar een betere zin.

## Hoe een tool eruitziet
Een tool heeft drie delen: een naam, een beschrijving, en een lijst van wat erin moet.

```json
{
  "name": "search_orders",
  "description": "Find orders of one customer. Use this before you answer any question about a delivery. Returns at most 20 orders, newest first.",
  "input_schema": {
    "type": "object",
    "properties": {
      "customer_id": { "type": "string", "description": "Such as C-1042" },
      "status": { "type": "string", "enum": ["open", "sent", "returned"] }
    },
    "required": ["customer_id"]
  }
}
```

Lees de beschrijving alsof je nieuw bent in dit bedrijf. Wat doet het? Wanneer gebruik je het? Wat krijg je terug? Als een nieuwe collega je nog iets moet vragen, gaat het model gokken.

Het deel met de vaste keuzes is goud waard. Het model kan alleen kiezen uit open, verzonden of teruggestuurd. Een fout die je niet kunt opschrijven, kun je ook niet maken.

## Weinig en duidelijk
Geef een agent geen tool voor elke knop in je programma. Vijf tools die duidelijk verschillen, werken beter dan dertig die op elkaar lijken. Kun je niet in één zin zeggen wanneer je welke gebruikt, dan kan het model dat ook niet.

Denk in taken, niet in stappen. Niet: open de agenda, lees een dag, lees de volgende dag. Maar wel: zoek een vrij uur voor deze twee mensen.

## Geef weinig terug
Alles wat een tool teruggeeft, moet het model lezen, en jij betaalt ervoor. Een lijst van tienduizend regels verbergt die ene die telt. Geef dus terug wat nodig is voor de volgende beslissing, en zeg het als er meer is.

## Fouten zijn advies

```text
Bad:   Error 400
Good:  No customer "1042". An id starts with C-, such as C-1042.
```

Een agent leest zijn fouten, en meestal herstelt hij ze. Maar alleen als de fout zegt hoe. Fout vierhonderd is een muur. De tweede is een wegwijzer.

## Is dit waar?
**Q.** De beschrijving is alleen voor de programmeur. Waar?

Nee. Het model kiest op basis daarvan. Het is een deel van je programma, dus test het ook zo.

**Q.** Als een tool mislukt, verberg je dat beter. Waar?

Nee. Stuur de fout terug, in woorden die helpen. Anders denkt het model dat het gelukt is.

```quiz
? De agent kiest telkens de verkeerde tool. Waar kijk je eerst naar?
+ De namen en de beschrijvingen
- De kleur van het scherm
- De grootte van de harde schijf
! Het heeft niets anders om op te kiezen.
? Waarom een vaste lijst van keuzes voor een waarde?
+ Onmogelijke waarden kunnen dan niet gevraagd worden
- Het ziet er netjes uit
- Modellen houden van lijsten
! Controleer de invoer toch ook in je eigen code.
? Wat is een goede fout voor een agent?
+ Een die zegt hoe het wel moet
- Een die zo kort mogelijk is
- Helemaal geen
! Het is het enige waar hij op dat moment van kan leren.
```
