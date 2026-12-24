# Van probleem naar interface
% Van gebruikersprobleem naar prototype: een interface ontwerpen
> Een goede interface begint bij iemand die iets gedaan wil krijgen. In deze les volg je de stappen van die persoon tot een ontwerp dat een ontwikkelaar kan bouwen.

## Begin bij de persoon
Een ontwerper begint niet met kleuren of componenten. Je begint met drie vragen. Wie gebruikt dit? Wat proberen ze te doen? Wat houdt hen vandaag tegen?

Neem een student die vakken uit twee verschillende jaren volgt. Het lessenrooster is een puzzel, en deadlines staan verspreid over vier plekken. Het probleem is niet dat er een agenda ontbreekt. Het probleem is dat je niet ziet wat eerst aandacht nodig heeft. Die zin vertelt je al wat bovenaan het scherm hoort.

Schrijf het antwoord op als een user story. Als student met een gesplitst rooster wil ik de lessen van vandaag en de eerste deadlines samen zien, zodat ik weet wat ik eerst moet doen. Het laatste deel is het belangrijkste. Daar staat de reden, en met die reden beoordeel je elke latere keuze.

## Van schets naar prototype
Werk van ruw naar precies. Elke stap beantwoordt een andere vraag, en elke stap is goedkoper te veranderen dan de volgende.

- Een user flow toont de volgorde van de stappen. Hij beantwoordt: raakt iemand van het begin tot het doel?
- Een wireframe toont wat er op elk scherm staat en wat eerst komt. Je gebruikt vakken en echte woorden, zonder kleur.
- Een visueel ontwerp voegt letters, kleur, ruimte en toestanden toe. Het beantwoordt: is het duidelijk, en voelt het juist?
- Een prototype verbindt de schermen, zodat iemand ze kan uitproberen. Het beantwoordt: werkt het voor iemand die het niet ontworpen heeft?

Mensen geven commentaar op wat ze zien. Toon een afgewerkt scherm, en ze praten over de kleur. Toon een wireframe, en ze praten over wat er ontbreekt. Kies dus het niveau van detail dat de feedback oplevert die je nodig hebt.

## Zie je dit, dan is het
**Een kader met elke toestand van één knop?** Dat is een component met varianten. Standaard, hover, focus, ingedrukt, uitgeschakeld en laden horen allemaal bij het ontwerp. Bestaat alleen de standaardtoestand, dan moet een ontwikkelaar de rest verzinnen.

**Een lijst met namen zoals "surface", "text muted" en "accent"?** Dat zijn design tokens. Een token geeft een waarde een betekenis. Het ontwerp en de code gebruiken dezelfde namen, dus één wijziging bereikt elk scherm.

**Drie schermen voor één lijst: vol, leeg en mislukt?** Dat is ontwerpen voor toestanden. Echte gegevens kunnen ontbreken, traag zijn of fout zijn. Een lege lijst legt uit wat er hoort en biedt de eerste stap aan.

**Iemand die hardop denkt terwijl een ander notities maakt?** Dat is een gebruikerstest. De waarnemer geeft een taak, geen instructies. "Zoek op wanneer je volgende examen is" is een taak. "Klik op Examens" geeft het antwoord weg.

## Tien vuistregels
De heuristieken van Jakob Nielsen zijn een checklist die je kunt gebruiken zonder gebruikers in de buurt. Vier ervan vangen de meeste problemen op.

Toon de status van het systeem. Wie iets opslaat, moet zien dat het bezig is, en daarna dat het gelukt is. Sluit aan bij de echte wereld. Gebruik de woorden van je gebruikers, niet de namen van je databasetabellen. Geef mensen controle. Bied ongedaan maken aan en een duidelijke weg terug. Voorkom fouten. Een datumkiezer die onmogelijke data blokkeert, is beter dan een rode melding achteraf.

## Klopt dit?
**Q.** Een ontwerper zegt: gebruikers willen een dashboard, want drie van hen vroegen om een dashboard. Is dat een goede reden om er een te bouwen?

Nog niet. Mensen beschrijven oplossingen, terwijl jij het probleem erachter nodig hebt. Vraag wat ze op dat dashboard zouden zoeken, en wanneer. Misschien lost één bericht op maandagochtend het beter op dan twaalf grafieken.

**Q.** We testten met vijf mensen, en alle vijf liepen ze vast op dezelfde knop. Het team zegt dat vijf mensen te weinig is om iets te besluiten. Hebben ze gelijk?

Nee. Een kleine test vindt problemen, hij meet geen percentages. Lopen vijf van de vijf mensen op dezelfde plek vast, herstel dan die plek en test opnieuw. Je hebt grotere aantallen nodig als je wilt beweren dat versie A beter werkt dan versie B.

**Q.** Het prototype werkt perfect, dus het ontwerp is klaar. Klopt dat?

Nee. Een prototype volgt meestal één ideale weg met ideale gegevens. Kijk wat er gebeurt met een heel lange naam, zonder resultaten, met een trage verbinding en op een smalle telefoon. Die gevallen beslissen of het echte product overeind blijft.

## Waar hoort de wijziging?
**Q.** De klant vraagt een nieuwe knop "exporteren" op elk scherm. Wat doe je eerst?

Vraag wie wat exporteert, en waarom. Misschien blijkt dat alleen de resultatenpagina de knop nodig heeft. Plaats hem dan bij het ding dat hij exporteert, geef hem een duidelijk label, en ontwerp wat er na de klik gebeurt: voortgang, succes en mislukking. Eén goed geplaatste knop is beter dan acht die niemand gebruikt.

**Q.** Gebruikers zien de belangrijkste deadline over het hoofd. Maak je hem groter, roder, of allebei?

Kijk eerst wat ermee concurreert. Als alles op het scherm luid is, werkt elders nadruk weghalen beter dan nadruk toevoegen. Zet de deadline bovenaan, geef hem ruimte, en gebruik grootte of dikte om de volgorde te tonen. Gebruik kleur als steun, nooit als enige signaal.

**Q.** Een ontwikkelaar zegt dat een ontwerp niet op tijd gebouwd kan worden. Hoe reageer je als ontwerper?

Ga terug naar de user story. Hou het deel dat het probleem oplost, en laat weg wat het alleen versiert. Is het verhaal "weten wat ik eerst moet doen", dan is de gesorteerde lijst nodig en kan de bewegende ring eromheen wachten. Daarom is de reden in het verhaal zo nuttig.

```quiz
? Wat geeft het laatste deel van een user story, "zodat…", jou?
+ De reden, waarmee je ontwerpkeuzes beoordeelt
- De technische eisen voor de ontwikkelaar
- De naam van het scherm
! De reden achter een vraag vertelt je wat nodig is en wat weg kan.
? Waarom toon je in een vroege bespreking een wireframe in plaats van een afgewerkt ontwerp?
+ Mensen reageren op structuur en inhoud in plaats van kleur
- Een wireframe toont elke toestand van een component
- Een wireframe vervangt de gebruikerstest
! Het niveau van detail stuurt de feedback. Ruw werk nodigt uit tot commentaar op wat er staat en in welke volgorde.
? Welke instructie past bij een gebruikerstest?
+ Zoek op wanneer je volgende examen is
- Klik op Examens in het menu
- Vertel me of je het menu mooi vindt
! Een taak laat de weg open, zodat je ziet waar iemand verdwaalt.
? Wat is een design token?
+ Een waarde met een naam, zoals "surface" of "accent", die ontwerp en code delen
- Een licentie voor een Figma-bestand
- Een schermafbeelding van een component
! De naam draagt de betekenis. Wijzig de waarde één keer en elke plek die de naam gebruikt, volgt.
```
