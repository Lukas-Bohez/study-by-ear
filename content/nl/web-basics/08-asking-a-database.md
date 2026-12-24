# Een database iets vragen
% SQL voor beginners: select, where en join om te beluisteren
> Een database onthoudt wat een pagina vergeet. Je stelt haar vragen in een taal uit de jaren zeventig die bijna als Engels leest.

## Tabellen
Denk aan een rekenblad met strenge regels. Een tabel gaat over één soort ding, bijvoorbeeld boeken. Elke rij is één boek. Elke kolom is één eigenschap, en bevat altijd hetzelfde soort waarde.

Elke rij heeft een eigen nummer, de id. Titels kunnen gelijk zijn, dat nummer nooit.

## Je eerste vraag
```sql
SELECT title, pages
FROM books
WHERE pages > 300
ORDER BY pages DESC
LIMIT 10;
```

Lees het hardop. Selecteer de titel en de pagina's, uit de boeken, waar er meer dan driehonderd pagina's zijn. Zet ze op volgorde van pagina's, de dikste eerst, en geef mij er hoogstens tien. Zeg elke vraag zo voor je ze schrijft, en de code volgt vanzelf.

Je zegt wat je wilt, niet hoe er gezocht moet worden. De database kiest de weg.

## Twee tabellen samen
Waar bewaar je de auteur? Schrijf je de naam bij elk boek, dan moet je een fout op vijftig plaatsen verbeteren. Dus krijgen auteurs een eigen tabel, en onthoudt een boek alleen het nummer van zijn auteur.
```sql
SELECT books.title, authors.name
FROM books
JOIN authors ON authors.id = books.author_id;
```

Met join leg je de twee tabellen naast elkaar. Na het woord on zeg je wat moet overeenkomen: het nummer van de auteur, en het nummer dat het boek onthield.

## Tellen
```sql
SELECT author_id, COUNT(*) AS total
FROM books
GROUP BY author_id;
```

Dit maakt per auteur een stapel boeken, en telt elke stapel. Hoor je in een vraag het woord per, zoals verkoop per maand, dan heb je group by nodig.

## Iets veranderen
```sql
INSERT INTO books (title, pages) VALUES ('Dune', 612);
UPDATE books SET pages = 620 WHERE id = 7;
DELETE FROM books WHERE id = 7;
```

Kijk naar het einde van de laatste twee regels. Zonder where geldt de wijziging voor alle rijen. Elke ontwikkelaar heeft daar een verhaal over. Schrijf dus eerst een select met dezelfde where, kijk wat je krijgt, en verander het pas dan.

## Zie je dit, dan is het
**`SELECT`{select} met een ster?** Alle kolommen. Prima om rond te kijken, maar in een programma noem je wat je nodig hebt.

**`LIKE 'A%'`{laaik, aa, procent}?** Alles wat met een A begint. Het procentteken staat voor om het even wat.

**`NULL`{nul}?** Onbekend. Het is geen nul en geen lege tekst. Je zoekt het met `IS NULL`{is nul}.

**`INDEX`{index}?** Het register achteraan in een boek. Zoeken gaat snel, schrijven wordt iets trager.

## Is dit waar?
**Q.** Je plakt de tekst van een bezoeker in je vraag. Is dat een probleem?

Ja, een ernstig probleem. De bezoeker kan je zin afmaken en er een eigen zin aan toevoegen, zoals wis alles. Stuur de waarde apart mee, als parameter. Dan behandelt de database ze altijd als een waarde.

**Q.** De browser praat rechtstreeks met de database. Waar?

Nee. Er staat een server tussen, en die controleert wie je bent en wat je mag zien. Alles in de browser kan de bezoeker lezen, ook een wachtwoord.

## Waar je nu naartoe kunt
Je hebt nu elk onderdeel van een website één keer gezien, van het adres tot de gegevens. Bouw iets kleins dat je zelf wilt hebben, zoals een lijst van films. Daarna tonen de vakken over interaction design, full stack en back-end hoe professionals elk onderdeel aanpakken.

```quiz
? Wat gebeurt er bij `DELETE FROM books` zonder `WHERE`?
+ Alle boeken zijn weg
- Niets
- Alleen het eerste boek is weg
! Schrijf eerst een select met dezelfde where.
? Waarom onthoudt een boek alleen het nummer van zijn auteur?
+ Dan verbeter je een naam op één plaats
- Namen zijn geheim
- Nummers zien er beter uit
! Met join haal je de naam terug.
? Je wilt het aantal verkopen per maand. Wat heb je nodig?
+ `GROUP BY`
- `LIMIT`
- `LIKE`
! Per is het woord dat het verraadt.
? Hoe gebruik je veilig wat een bezoeker typte?
+ Als parameter
- Tussen extra aanhalingstekens
- In hoofdletters
! De database leest het nooit als een opdracht.
```
