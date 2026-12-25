# Het verschil tussen twee dingen
% Back-end examenvragen: 14 verschillen uitgelegd
> Leerkrachten zijn dol op deze vraag: wat is het verschil tussen dit en dat? Bij elk paar krijg je één zin voor beide, en één voorbeeld dat blijft hangen.

## Hoe je antwoordt
Begin niet met details. Zeg eerst wat de twee gemeen hebben. Noem dan het ene ding waarin ze verschillen. Geef dan een voorbeeld. Probeer het zelf voor je naar het antwoord luistert.

## Praten via HTTP
**Q.** Wat is het verschil tussen put en patch?

Allebei wijzigen ze iets dat bestaat. Met put stuur je de hele nieuwe versie, en die vervangt de oude. Met patch stuur je alleen wat verandert. Denk aan een nieuw formulier tegenover een verbetering op het oude formulier.

**Q.** Wat is het verschil tussen post en put?

Met post vraag je de server om iets aan te maken, en de server kiest het adres. Doe je het twee keer, dan heb je er twee. Met put noem je zelf het adres. Doe je het twee keer, dan is er nog altijd één. Put is dus idempotent, en post niet.

**Q.** Wat is het verschil tussen 401 en 403?

Allebei betekenen ze dat je er niet in mag. Bij 401 weet de server niet wie je bent, dus inloggen kan helpen. Bij 403 weet hij het wel, maar je mag dit niet. Opnieuw inloggen verandert niets.

**Q.** Wat is het verschil tussen 400 en 500?

Allebei betekenen ze dat het mislukte, maar de vraag is wiens fout het is. Alles wat met vier begint, betekent dat de client zijn verzoek moet veranderen. Alles wat met vijf begint, betekent dat de server een probleem heeft.

## In je code
**Q.** Wat is het verschil tussen een klasse en een interface?

Een interface zegt wat iets kan, en een klasse zegt hoe het dat doet. Een prijsberekening kan een prijs berekenen. Dat is de interface. De weekendberekening is een klasse die het op haar eigen manier doet.

**Q.** Wat is het verschil tussen concurrency en parallellisme?

Concurrency is één kok met drie potten op het vuur, die van de ene naar de andere gaat. Parallellisme is drie koks, elk met één pot. Async geeft je het eerste. Meerdere processorkernen geven je het tweede.

**Q.** Wat is het verschil tussen een cancellation token en een timeout?

Een token is het signaal dat werk mag stoppen. Een timeout is één reden om dat signaal te geven. Een client die vertrekt, is een andere reden. Een timeout gebruikt dus vaak een cancellation token om te doen wat hij moet doen.

**Q.** Wat is het verschil tussen middleware en een endpoint filter?

Allebei lopen ze rond je code. Middleware is voor alle verzoeken, en kent alleen HTTP. Een filter hoort bij bepaalde endpoints, en ziet ook hun parameters. Logging hoort dus in middleware, en de controle van één soort invoer in een filter.

## Gegevens
**Q.** Wat is het verschil tussen een primary key en een foreign key?

Een primary key wijst een rij aan in de eigen tabel. Een foreign key verwijst naar een rij in een andere tabel. Het nummer op je eigen huis, en het adres op een envelop.

**Q.** Wat is het verschil tussen een cache en een database?

Allebei bewaren ze gegevens. De database bevat de waarheid, en mag niets verliezen. Een cache bevat een snelle kopie, en je mag die op elk moment weggooien. Gaat je app stuk als de cache leeg is, dan was het geen cache.

**Q.** Wat is het verschil tussen validatie en een regel in de database?

Validatie geeft vroeg een vriendelijke melding, maar je kunt erlangs, bijvoorbeeld met twee verzoeken tegelijk. Een regel in de database is het laatste slot, en daar komt niemand langs. Je wilt ze allebei.

## Veiligheid en tests
**Q.** Wat is het verschil tussen hashen en versleutelen?

Versleutelen kun je ongedaan maken met een sleutel, en hashen helemaal niet. Een brief in een kluis, tegenover een vingerafdruk. Wachtwoorden hash je, omdat niemand ze ooit nog hoeft te lezen.

**Q.** Wat is het verschil tussen een unit test en een integratietest?

Een unit test controleert één stuk apart, snel en zonder database. Een integratietest controleert of de stukken samenwerken, met een echte database. De baksteen, en de muur.

**Q.** Wat is het verschil tussen een mock en een stub?

Allebei vervangen ze iets echts in een test. Een stub geeft alleen een vast antwoord. Bij een mock controleer je achteraf ook hoe hij aangeroepen werd, bijvoorbeeld of er precies één factuur verstuurd is.

```quiz
? Je stuurt dezelfde post twee keer na een slechte verbinding. Wat kan er gebeuren?
+ Er worden twee dingen aangemaakt
- Niets, post is idempotent
- Het eerste wordt verwijderd
! Put zou één resultaat geven, hoe vaak je het ook stuurt.
? Opnieuw inloggen helpt niet. Welke status past?
+ 403
- 401
- 500
! De server kent je, en zegt toch nee.
? Eén kok, drie potten. Wat is dat?
+ Concurrency
- Parallellisme
- Een race condition
! Voor parallellisme heb je drie koks nodig.
? Je cache is plots leeg. Wat moet er gebeuren?
+ De app is even trager, maar nog altijd juist
- Er zijn gegevens verloren
- Niemand kan nog inloggen
! Een cache is een kopie. De waarheid staat in de database.
```
