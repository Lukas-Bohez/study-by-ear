# Wat het model ziet
% Context voor AI-agents: geheugen, notities en lange taken
> Een model weet alleen wat er op dit moment voor zijn neus ligt. Kiezen wat er op dat bureau ligt, is het echte vak.

## Een bureau, geen geheugen
Bij elke stap wordt het hele gesprek opnieuw gestuurd: de instructies, de tools, alle berichten, alle resultaten. Dat samen heet de context. Wat er niet in staat, bestaat niet voor het model.

Het bureau is groot, vaak honderden pagina's. Maar een vol bureau is geen goed bureau. Hoe meer erop ligt, hoe makkelijker het belangrijke over het hoofd gezien wordt. En je betaalt voor elke pagina, bij elke stap.

## Zoek het op als je het nodig hebt
Je kunt de hele handleiding in de instructies zetten. Beter is een inhoudstafel, en een tool om een hoofdstuk te openen. Zo werken mensen ook: je leert het telefoonboek niet uit het hoofd, je weet waar het ligt.

## Als het bureau vol ligt
Een lange taak levert meer op dan erop past. Er zijn drie uitwegen, en goede agents gebruiken ze samen.

- Gooi oude resultaten weg die niemand nog nodig heeft.
- Maak een samenvatting: wat was het doel, wat is gedaan, wat is beslist, wat staat open.
- Houd notities bij in een bestand, buiten het gesprek, en lees ze later opnieuw.

Een samenvatting verliest altijd iets. Schrijf de exacte dingen dus op: bestandsnamen, getallen, en de woorden van de gebruiker.

## Goede instructies

```text
You sort the mail of a bicycle shop.
Goal: every message gets one label and, if needed, a draft reply.
Never send anything yourself. A person does that.
If you are not sure, choose the label "ask" and say why.
```

Zeg voor wie het is, hoe klaar eruitziet, wat nooit mag, en wat te doen bij twijfel. En geef ook de reden. Wie weet waarom een regel bestaat, lost ook het geval op dat jij vergeten was.

## Is dit waar?
**Q.** Het model onthoudt het gesprek van gisteren vanzelf. Waar?

Nee. Iets moet het bewaren, en vandaag opnieuw op het bureau leggen.

**Q.** Meer informatie is altijd beter. Waar?

Nee. De juiste pagina wint van honderd pagina's.

```quiz
? Wat is de context?
+ Alles wat het model bij deze stap te lezen krijgt
- Wat het model leerde tijdens zijn training
- De computer waarop het draait
! Jij beslist dus wat erin staat.
? Wat moet zeker in een samenvatting van een lange taak?
+ Het doel, de beslissingen en wat nog open staat
- Elk woord dat gezegd is
- Alleen het laatste bericht
! Met die drie kan iemand anders verder.
? Waarom geef je de reden bij een regel?
+ Dan doet het model het ook goed in gevallen waar jij niet aan dacht
- Om de tekst langer te maken
- Omdat het beleefd is
! Een reden dekt meer dan een regel.
```
