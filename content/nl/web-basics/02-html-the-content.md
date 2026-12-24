# HTML, de inhoud
% HTML leren vanaf nul: elementen, links en formulieren
> HTML geeft elk stuk van een pagina een betekenis. Dit is een titel, dit is een link, dit is een knop. Kies de juiste betekenis, en je krijgt de helft van je werk gratis.

## Een label rond je tekst
Stel je voor dat je een brief voorleest aan iemand die hem niet ziet. Je zou zeggen: hier begint de titel, hier eindigt de titel. HTML doet precies dat, met tags.
```html
<h1>My garden</h1>
<p>Everything I grow, from <strong>beans</strong> to roses.</p>
```

Een tag staat tussen punthaken. De sluitende heeft een schuine streep. Samen met de tekst ertussen heet dat een element. Het eerste element is de hoofdtitel, het tweede is een alinea. In de alinea is één woord extra belangrijk.

Elementen passen in elkaar zoals dozen. Sluit de binnenste doos voor je de buitenste sluit.

## Extra informatie
Sommige elementen hebben meer nodig dan tekst. Een link moet weten waar hij naartoe gaat. Dat zet je in de openende tag, als een attribuut: een naam, een gelijkheidsteken en een waarde.
```html
<a href="/roses">Look at my roses</a>
<img src="rose.jpg" alt="A red rose with rain on it">
```

De link toont zijn tekst en gaat naar het adres. De afbeelding heeft geen sluitende tag, want er zit geen tekst in. Haar tweede attribuut beschrijft het beeld in woorden. Een schermlezer zegt die woorden, en jij ziet ze als het beeld niet laadt.

## Het skelet van een pagina
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>My garden</title>
  </head>
  <body>
    <h1>My garden</h1>
  </body>
</html>
```

De head bevat informatie over de pagina, zoals de tekst op het tabblad. De body bevat wat je ziet. Bewaar dit als een bestand met de naam index.html, open het met je browser, en je hebt een website gemaakt.

## Kies op betekenis
Beginners kiezen een element om hoe het eruitziet. Doe dat niet. Het uiterlijk verander je later met CSS, maar de betekenis blijft. Een echte knop werkt met het toetsenbord, vertelt een schermlezer dat ze een knop is, en kan een formulier versturen. Een vak dat alleen op een knop lijkt, kan daar niets van.

## Iets vragen aan de bezoeker
```html
<form action="/subscribe" method="post">
  <label for="email">Your email address</label>
  <input id="email" name="email" type="email" required>
  <button>Subscribe</button>
</form>
```

Het label hoort bij het veld, omdat ze allebei dezelfde id gebruiken. Klik op het label, en de cursor springt in het veld. Het type zegt aan een telefoon welk toetsenbord hij moet tonen. En de browser controleert zelf of er iets ingevuld is. Daarvoor schreef je geen enkele regel JavaScript.

## Zie je dit, dan is het
**`<ul>`{uu el} met `<li>`{el ie} erin?** Een lijst met bolletjes. Met `<ol>`{oo el} zijn de punten genummerd.

**`<div>`{een div}?** Een vak zonder betekenis. Gebruik het om dingen te groeperen voor CSS, en alleen als er geen beter element bestaat.

**`<nav>`{nav}, `<main>`{meen} of `<footer>`{foeter}?** Vakken met een betekenis: het menu, de echte inhoud en de onderkant van de pagina.

**`class="card"`{klas, kaard}?** Een naam die jij geeft, zodat CSS en JavaScript het element kunnen vinden.

## Is dit waar?
**Q.** Je gebruikt een kleinere kop omdat de grote te groot is. Goed idee?

Nee. Het nummer van een kop is zijn niveau, zoals hoofdstukken in een boek. Kies het juiste niveau, en verander de grootte met CSS.

**Q.** HTML is een programmeertaal. Waar?

Niet echt. HTML beschrijft, maar beslist of rekent niet. Dat maakt het niet minder belangrijk: zonder HTML is er geen pagina.

```quiz
? Waarvoor dient de tekst in `alt`{alt}?
+ Ze beschrijft het beeld voor wie het niet kan zien
- Ze laat het beeld sneller laden
- Het is de naam van het bestand
! Ook zoekmachines lezen ze, en jij ziet ze als het beeld ontbreekt.
? Hoe weet een label bij welk veld het hoort?
+ Zijn `for` is gelijk aan de `id` van het veld
- Ze hebben dezelfde kleur
- Het staat er het dichtst bij
! Zonder die band doet een klik op het label niets.
? Waarom een echte knop, en geen `div` met een klik?
+ Ze werkt met het toetsenbord en zegt wat ze is
- Ze is altijd blauw
- Ze vraagt meer code
! Dat krijg je allemaal gratis.
? Wat hoort in de head?
+ Informatie over de pagina, zoals de titel
- De hoofdtitel
- Het menu
! Alles wat je ziet, staat in de body.
```
