# Het verschil tussen twee dingen
% Vragen over full stack: 16 verschillen uitgelegd
> Wat is het verschil tussen dit en dat? Met die vraag hoort een leerkracht meteen of je het begrijpt. Hier zijn zestien paren, van het scherm tot de server.

## Hoe je antwoordt
Zeg eerst wat de twee gemeen hebben. Noem dan het ene punt waarop ze verschillen. Eindig met een voorbeeld uit je eigen project. Zeg je antwoord hardop voor je naar het mijne luistert.

## Op het scherm
**Q.** Wat is het verschil tussen een ref en een computed waarde in Vue?

Allebei zijn ze reactief, dus het scherm volgt ze. Een ref bevat een waarde die je zelf invult. Een computed waarde wordt berekend uit andere waarden, en die vul je niet in. De lijst met robots is een ref. Het aantal defecte robots is computed.

**Q.** Wat is het verschil tussen computed en watch?

Allebei reageren ze als er iets verandert. Computed geeft je een nieuwe waarde. Watch doet iets, zoals gegevens ophalen of een keuze bewaren. Heb je alleen een waarde nodig, neem dan computed.

**Q.** Wat is het verschil tussen props en events?

Allebei verbinden ze een ouder met een kind. Props gaan naar beneden: de ouder geeft gegevens aan het kind. Events gaan naar boven: het kind meldt dat er iets gebeurd is. Het kind wijzigt de gegevens van de ouder dus nooit zelf.

**Q.** Wat is het verschil tussen gegevens in een component en gegevens in een store?

Gegevens in een component horen bij die ene plaats, en verdwijnen er samen mee. Een store wordt gedeeld door verschillende pagina's en blijft bestaan. Een open menu hoort in het component. De ingelogde gebruiker hoort in de store.

## Tussen client en server
**Q.** Wat is het verschil tussen REST en GraphQL?

Met allebei praat een client met een server. Bij REST zijn er veel adressen, en beslist de server wat er terugkomt. Bij GraphQL is er meestal één adres, en schrijft de client precies op welke velden hij wil.

**Q.** Wat is het verschil tussen een query en een mutation?

Allebei zijn het verzoeken aan een GraphQL-server. Een query leest alleen, dus je mag haar gerust herhalen. Een mutation verandert iets. De lijst met robots lezen is een query, en een defect melden is een mutation.

**Q.** Wat is het verschil tussen polling en een subscription?

Allebei houden ze het scherm bij de tijd. Bij polling vraagt de client telkens opnieuw: is er iets nieuws? Bij een subscription blijft de lijn open, en spreekt de server zodra er iets gebeurt. Polling is eenvoudiger, en een subscription is sneller.

## In de server
**Q.** Wat is het verschil tussen een resolver en een service?

De resolver is de toonbank, en de service is de keuken. De resolver neemt de vraag aan en geeft ze door. De service kent de regels en doet het werk. Zo kun je de regels testen zonder GraphQL.

**Q.** Wat is het verschil tussen een entity en een input type?

Een entity beschrijft wat je bewaart. Een input type beschrijft wat een client mag sturen. Een entity heeft velden die niemand van buiten mag invullen, zoals het id of de eigenaar. Daarom hou je ze apart, ook als ze op elkaar lijken.

**Q.** Wat is in MongoDB het verschil tussen insluiten en verwijzen?

Bij insluiten zitten de gegevens in het document zelf, en lees je ze in één keer. Bij verwijzen bewaar je alleen een id, en haal je de rest apart op. Sluit in wat bij één ouder hoort en klein blijft. Verwijs naar wat gedeeld wordt of blijft groeien.

**Q.** Wat is het verschil tussen authenticatie en autorisatie?

Authenticatie vraagt wie je bent. Autorisatie vraagt wat je mag. Eerst toon je je paspoort aan de ingang, en pas daarna kijkt iemand of je ticket toegang geeft tot deze zaal.

**Q.** Wat is het verschil tussen een knop verbergen en een actie beveiligen?

Een knop verbergen is een dienst aan de gebruiker, zodat niemand ziet wat hij toch niet kan gebruiken. Het beveiligt niets, want iedereen kan het verzoek sturen zonder jouw pagina. Alleen de controle op de server is een slot.

## Uitbrengen
**Q.** Wat is het verschil tussen het manifest en de service worker?

Allebei horen ze bij een webapp die je kunt installeren. Het manifest is een kaartje met de naam, het icoon en de kleuren. De service worker is een programma tussen de app en het netwerk, en het kan antwoorden zonder verbinding.

**Q.** Wat is het verschil tussen een image en een container?

Een image is het recept met alle ingrediënten erbij verpakt, en het verandert niet. Een container is een gerecht dat ervan gemaakt is: een draaiende kopie. Van één image kun je tien containers starten.

**Q.** Wat is het verschil tussen een integratietest en een end-to-end test?

Allebei controleren ze of delen samenwerken. Een integratietest neemt enkele delen, zoals de API met een echte database. Een end-to-end test klikt als een gebruiker door de hele app. Die bewijst het meest, maar is traag, dus je schrijft er maar enkele.

**Q.** Wat is het verschil tussen continuous integration en continuous deployment?

Allebei lopen ze vanzelf na een wijziging. Continuous integration bouwt en test de code, zodat je snel hoort dat er iets stuk is. Continuous deployment gaat verder, en zet de geteste versie live.

```quiz
? Je hebt het aantal open defecten nodig, en de lijst bestaat al. Wat gebruik je?
+ Een computed waarde
- Een tweede ref die je zelf bijwerkt
- Een watch die telt
! Het volgt uit de lijst, dus laat Vue het berekenen.
? Een knop is verborgen voor gasten. Is de actie veilig?
+ Alleen als de server het ook controleert
- Ja, niemand kan erop klikken
- Ja, als het adres geheim is
! Iedereen kan het verzoek sturen zonder jouw pagina.
? Een robot krijgt jarenlang elke seconde een nieuwe positie. Insluiten of verwijzen?
+ Verwijzen, want het blijft groeien
- Insluiten, want het hoort bij één robot
- Het maakt geen verschil
! Een document dat eindeloos groeit, wordt traag en botst op een grens.
```
