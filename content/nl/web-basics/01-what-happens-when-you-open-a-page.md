# Wat er gebeurt als je een pagina opent
% Wat gebeurt er als je een webpagina opent? Uitgelegd om te beluisteren
> Je typt een adres en een seconde later lees je een pagina. In die seconde voeren twee computers een kort en heel beleefd gesprek.

## Twee computers
De eerste computer is die van jou. Het programma dat er pagina's op toont, is de browser. De tweede computer staat ergens anders en heeft maar één taak: wachten tot iemand iets vraagt. Zo'n computer heet een server.

De browser vraagt, de server antwoordt. De vraag heet in het Engels een request en het antwoord een response. Het hele web is uit dat ene paar gebouwd.

## Een adres lezen
Een adres op het web bestaat uit delen, en elk deel beantwoordt een vraag.
```text
https://shop.example.com/shoes?size=42
```

- Het begin zegt hoe de twee computers praten. De S erin staat voor secure, beveiligd, dus niemand onderweg kan meelezen.
- Dan komt de naam van de server. Lees die van achteren: example.com is de eigenaar, en shop is een onderdeel ervan.
- Na de schuine streep staat het pad. Dat is de pagina die je wilt, hier de schoenen.
- Na het vraagteken komen details, zoals de maat.

## Van naam naar nummer
Computers vinden elkaar niet met een naam, maar met een nummer. Je browser zoekt de naam dus eerst op in een soort telefoonboek. Dat telefoonboek heet DNS. Het geeft het nummer van de server terug, en pas dan kan de echte vraag vertrekken.

## Het antwoord komt in stukken
Het eerste antwoord is een tekstbestand met HTML. Dat is de inhoud van de pagina. Terwijl je browser het leest, ontdekt hij dat hij meer nodig heeft: een bestand met de stijl, een bestand met gedrag, enkele beelden. Voor elk daarvan stuurt hij een nieuwe vraag. Eén pagina heeft er al snel vijftig nodig.

Onthoud de drie talen. HTML zegt wat er op de pagina staat. CSS zegt hoe het eruitziet. JavaScript zegt wat het doet.

## Een nummer bij elk antwoord
Bij elk antwoord stuurt de server een nummer dat zegt hoe het ging. Je hebt alleen het eerste cijfer nodig.

- Twee betekent dat het gelukt is.
- Drie betekent kijk ergens anders, bijvoorbeeld omdat de pagina verhuisd is.
- Vier betekent dat jij iets verkeerds vroeg. De bekende 404 zegt dat deze pagina niet bestaat.
- Vijf betekent dat de server een fout maakte.

## Zie het zelf
Open een willekeurige pagina en druk op de toets F12. Kies het tabblad Netwerk, en laad de pagina opnieuw. Je ziet elke vraag en elk antwoord, op volgorde, met het nummer en de tijd. Niets in deze cursus is zo nuttig als die ene toets.

## Is dit waar?
**Q.** Het internet en het web zijn hetzelfde. Waar?

Nee. Het internet is het netwerk van kabels en radio dat computers verbindt. Het web is één ding dat erop draait, net als e-mail en videogesprekken.

**Q.** Een pagina met een slotje in de adresbalk is eerlijk. Waar?

Nee. Het betekent alleen dat niemand onderweg kan meelezen. Een dief kan ook een slotje hebben. Lees dus altijd de naam van de server.

**Q.** Je ziet een 500. Moet je je internetverbinding nakijken?

Nee. Je kreeg een antwoord, dus je verbinding werkt. Een nummer dat met een vijf begint, is een probleem bij de server.

```quiz
? Wat doet DNS?
+ Het maakt van een naam het nummer van een server
- Het maakt de pagina mooi
- Het bewaart je wachtwoorden
! Je browser heeft het nummer nodig voor hij iets kan vragen.
? Wat zegt een 404?
+ Deze pagina bestaat niet
- De server is gecrasht
- Je bent offline
! Nummers die met een vier beginnen, gaan over de vraag.
? Welke taal zegt wat er op een pagina staat?
+ HTML
- CSS
- JavaScript
! CSS is voor het uiterlijk, JavaScript voor het gedrag.
? Wie is de eigenaar in `shop.example.com`?
+ `example.com`
- `shop`
- `shop.example`
! Lees de naam van achteren. Een valse site zet de bekende naam vaak vooraan.
```
