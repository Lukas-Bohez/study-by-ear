# Webapps die je kunt installeren
% Progressive web apps: offline, cachen en installeren
> Een progressive web app is een website die je kunt installeren, die zonder verbinding start en die zich gedraagt als een app. Je leert welk bestand wat doet, en wat "offline" echt belooft.

## Wat progressive betekent
Progressive betekent dat de app voor iedereen werkt, en beter wordt in browsers die meer kunnen. In een oude browser is het een gewone website. In een moderne kun je ze installeren en opent ze zonder adresbalk.

Drie dingen maken een PWA. HTTPS maakt de verbinding veilig. Een manifest beschrijft de app. Een service worker zit tussen de pagina en het netwerk.

## Het manifest
```json
{
  "name": "Robot Desk",
  "short_name": "Robots",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#24553f",
  "background_color": "#ffffff",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-mask.png", "sizes": "512x512", "type": "image/png",
      "purpose": "maskable" }
  ]
}
```

De korte naam verschijnt onder het icoon. Het startadres bepaalt welke pagina eerst opent. Display standalone haalt de adresbalk weg. Het maskable icoon heeft extra ruimte rond het logo, zodat een telefoon er een cirkel uit kan snijden zonder iets te verliezen.

## De service worker
Een service worker is een script dat los van je pagina loopt. Het heeft geen toegang tot het document. Het kan elk verzoek van je site opvangen en beslissen waar het antwoord vandaan komt: het netwerk, of een cache.

Zijn leven heeft stappen. Hij wordt geïnstalleerd, en vult meestal een cache met de schil van de app. Daarna wacht hij, zolang er nog een oude versie in gebruik is. Dan wordt hij geactiveerd en ruimt hij de oude cache op. Die wachtstap verklaart waarom je na een release soms de oude versie blijft zien.

## Welk antwoord eerst?
- Cache first: snel, goed voor bestanden waarvan de naam met elke versie verandert, zoals gebouwde scripts en lettertypes.
- Network first: vers, met de cache als vangnet. Goed voor pagina's.
- Stale while revalidate: toon meteen het oude antwoord, en haal een nieuw op voor de volgende keer. Goed voor gegevens die een beetje oud mogen zijn.
- Network only: goed voor alles wat nu juist moet zijn, zoals een betaling of een login.

## Zie je dit, dan is het
**`registerType: 'prompt'`{register type, prompt}?** Dan wacht een nieuwe versie tot de gebruiker akkoord gaat. Met auto update neemt ze vanzelf over.

**`navigateFallback`?** Dan krijgt elk adres in de app dezelfde startpagina als er geen verbinding is. De router beslist dan welke view erbij hoort.

**`beforeinstallprompt`?** Dat event zegt dat de browser installatie kan aanbieden. Niet elke browser heeft het. Op een iPhone installeert de gebruiker via het deelmenu.

**`import.meta.env.VITE_API_URL`{import meta env, Vite API URL}?** Dat is een instelling die tijdens het bouwen ingevuld wordt. Alles wat met Vite begint, komt in de openbare code terecht, dus het kan nooit een geheim zijn.

**`navigator.onLine`?** Dat zegt of er een netwerk is, niet of je server bereikbaar is. False is betrouwbaar. True is alleen een aanwijzing.

## Klopt dit?
**Q.** We hebben een service worker, dus de app werkt offline. Klopt dat?

Dat hangt af van wat je met "werkt" bedoelt. De schil opent. De gegevens zijn er alleen als je ze bewaarde, en wijzigingen worden alleen bewaard als je er een wachtrij voor bouwde. Zeg precies welk deel werkt, en toon de gebruiker wanneer er geen verbinding is.

**Q.** Het is het veiligst om alles te cachen, ook de API. Klopt dat?

Nee. Een technicus die de status van gisteren ziet, neemt misschien de verkeerde beslissing. En op een gedeeld toestel kan een cache gegevens van de vorige gebruiker tonen. Beslis voor elke soort gegevens hoe oud ze mogen zijn, en wis privégegevens bij het uitloggen.

**Q.** Ik veranderde het API-adres op de server en herstartte de container. De app roept nog altijd het oude adres aan. Waarom?

Omdat het adres tijdens het bouwen in de scripts gezet werd. Herstarten bouwt niet opnieuw. Bouw een nieuwe image met de nieuwe waarde. Een instelling die moet veranderen zonder nieuwe build, haal je op als de app start.

## Wijzigingen zonder verbinding
Mensen laten werken zonder verbinding is meer dan cachen. Je bewaart elke wijziging op het toestel, met een eigen uniek id. Komt de verbinding terug, dan stuur je de wijzigingen in volgorde. De server herkent aan het id een wijziging die twee keer aankomt.

Dan komt het moeilijke deel. Wat als iemand anders intussen dezelfde robot wijzigde? Je kunt de laatste laten winnen, de wijziging weigeren, of beide versies tonen. Er is geen technisch antwoord dat altijd juist is. Het is een beslissing voor de klant.

## Waar hoort de wijziging?
**Q.** De klant wil een andere naam en kleur voor de geïnstalleerde app. Wat verander je?

De naam, de korte naam en de themakleur in het manifest, of in de plugin die het maakt. De themakleur staat ook in een meta-element in de HTML. Bouw opnieuw en bekijk het manifest in de ontwikkeltools. Een app die al geïnstalleerd is, kan de oude naam nog een tijd houden.

**Q.** Gebruikers moeten nieuwe versies krijgen zonder vraag. Wat verander je, en wat verlies je?

Kies auto update. Je verliest de controle over het moment. De pagina kan herladen terwijl iemand een formulier invult. Een tussenweg is vanzelf bijwerken op een rustig moment, zoals de volgende keer dat de app start.

**Q.** Na een release zien sommige gebruikers een lege pagina. Wat is waarschijnlijk?

Hun oude startpagina vraagt scripts die niet meer op de server staan. Laat de browser de startpagina niet lang cachen. Hou de gebouwde bestanden van de vorige versie een tijd bij. En vang een mislukte import op, zodat de app één keer kan herladen.

```quiz
? Wat voegt een service worker toe?
+ Hij kan verzoeken beantwoorden uit een cache in plaats van het netwerk
- Hij laadt de pagina over HTTPS
- Hij voert de Vue-componenten op de achtergrond uit
! Hij zit tussen de pagina en het netwerk en heeft geen toegang tot het document.
? Welke strategie past bij een loginverzoek?
+ Network only
- Cache first
- Stale while revalidate
! Een oud antwoord op een login is nutteloos en onveilig.
? Een geheime sleutel staat in een variabele die met `VITE_` begint. Is dat veilig?
+ Nee, hij komt in de openbare JavaScript terecht
- Ja, als het bestand niet in Git staat
- Ja, als de site HTTPS gebruikt
! Elke bezoeker kan alles in de bundel lezen.
? Waarom kan de oude versie na een release zichtbaar blijven?
+ De nieuwe service worker wacht tot de oude niet meer gebruikt wordt
- Het manifest blijft voor altijd in de cache
- Browsers werken apps één keer per week bij
! De wachtstap voorkomt dat open pagina's bestanden van twee versies krijgen.
```
