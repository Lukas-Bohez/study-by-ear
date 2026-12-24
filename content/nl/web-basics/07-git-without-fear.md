# Git zonder angst
% Git voor beginners: commit, push en branches uitgelegd
> Git is een fotoalbum van je project. Zit een foto er eenmaal in, dan kun je altijd terug, en precies daarom durf je dingen te proberen.

## Waarom niet gewoon kopieën
Iedereen had ooit een map met definitief, definitief twee en echt definitief. Niemand weet nog wat het verschil was. Git lost dat op. Je houdt één map, en Git onthoudt elke versie, met een datum en een zin over wat er veranderde.

## Een foto maken
```bash
git status
git add index.html
git commit -m "Add the opening hours"
```

Denk aan een groepsfoto. Met add vraag je mensen om voor de camera te gaan staan. Met commit druk je op de knop. Alleen wat voor de camera staat, komt op de foto.

Het eerste commando toont wat er veranderde en wat klaarstaat. Weet je niet wat te doen, typ dat dan. Het verandert niets, en het zegt vaak wat de volgende stap is.

Maak kleine foto's. Eén wijziging, één zin. Heb je in die zin het woord en nodig, dan had je er waarschijnlijk twee nodig.

## Delen
Tot nu toe staat alles op je eigen computer. Een kopie op een andere computer, bijvoorbeeld bij GitHub, heet een remote.
```bash
git pull
git push
```

Met pull haal je op wat anderen deden. Met push stuur je wat jij deed. Pull voor je begint, push als je stopt. Die eenvoudige gewoonte voorkomt de meeste problemen.

Git en GitHub zijn niet hetzelfde. Git is het programma met het album. GitHub is één plek waar je er een kopie van kunt bewaren.

## Iets proberen
```bash
git switch -c new-menu
git switch main
git merge new-menu
```

Een branch is een zijweg. Je probeert er je nieuwe menu, terwijl de hoofdweg blijft werken. Mislukt het, dan laat je de zijweg voor wat hij is. Lukt het, dan breng je hem met merge terug naar de hoofdweg.

## Een conflict
Twee mensen veranderden dezelfde regel. Git raadt niet welke juist is, en vraagt het aan jou. In het bestand zie je beide versies, met tekens eromheen. Kies er een, of maak iets nieuws van de twee. Haal de tekens weg, add het bestand en commit. Het is geen fout. Het is een vraag.

## Teruggaan

- Je veranderde een bestand en wilt de laatste foto terug? `git restore`{git ristoor} met de naam van het bestand. Let op, want dan zijn je wijzigingen echt weg.
- Je hebt iets fouts gepusht? `git revert`{git rivurt} maakt een nieuwe foto die het omgekeerde doet. De fout blijft in het album, en dat is eerlijk.
- Je wilt weten wie wat veranderde? `git log`{git log} bladert terug door het album.

## Is dit waar?
**Q.** Je hebt per ongeluk een wachtwoord gecommit. In de volgende commit haal je het weg. Is het nu veilig?

Nee. Op de oude foto staat het nog. Verander het wachtwoord zelf, nu meteen. Zet zulke bestanden daarna in de lijst van het bestand gitignore.

**Q.** Je sluit je laptop zonder te pushen. Is je werk weg?

Nee, het staat op je laptop. Maar alleen daar. Valt de laptop in het water, dan valt je album mee.

```quiz
? Wat is het verschil tussen commit en push?
+ Commit bewaart op je computer, push stuurt het weg
- Push bewaart, commit verstuurt
- Ze zijn hetzelfde
! Eerst de foto, dan de post.
? Je weet niet in welke toestand je project is. Wat typ je?
+ `git status`
- `git push`
- `git merge`
! Het verandert nooit iets.
? Waarom maak je een branch?
+ Om iets te proberen terwijl de hoofdversie blijft werken
- Om plaats te sparen
- Om oude foto's te wissen
! Mislukt het, dan heeft niemand het gemerkt.
? Er is een wachtwoord gepusht. Wat doe je eerst?
+ Het wachtwoord veranderen
- Het bestand wissen
- Een betere boodschap schrijven
! De geschiedenis bevat het oude nog.
```
