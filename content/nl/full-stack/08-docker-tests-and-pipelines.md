# Docker, tests en pipelines
% Docker, tests en CI-pipelines uitgelegd
> "Bij mij werkt het" is geen release. Containers maken elke machine gelijk, tests tonen dat het werkt, en een pipeline doet beide bij elke wijziging.

## Image en container
Een image is een pakket met je app en alles wat ze nodig heeft. Een container is een draaiende kopie van een image. Je kunt tien containers starten uit één image, net zoals je tien vensters van één programma kunt openen.

```dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/main.js"]
```

Dit bestand heeft twee stappen. De eerste installeert alles en bouwt de app. De tweede begint opnieuw met een schone image, en kopieert alleen het resultaat. De compiler en de broncode blijven achter, dus de uiteindelijke image is kleiner en geeft een aanvaller minder om mee te werken.

Kijk naar de volgorde in de eerste stap. De packagebestanden worden gekopieerd voor de broncode. Docker houdt een laag bij zolang er niets voor veranderde. Pas je alleen een component aan, dan hoeven de packages niet opnieuw geïnstalleerd te worden.

## Compose
Compose start meerdere containers samen: de database, de API en de webapp. Ze delen een netwerk, en elke service is bereikbaar met haar eigen naam.

```yaml
services:
  api:
    build: ./api
    environment:
      MONGODB_URI: mongodb://mongo:27017/robots
    depends_on:
      mongo: { condition: service_healthy }
  mongo:
    image: mongo:8
    volumes: ["robot-data:/data/db"]
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
volumes:
  robot-data:
```

De API wacht tot de database gezond is, en niet alleen gestart. De gegevens staan in een volume, dus ze blijven bestaan als de container verwijderd wordt.

## Zie je dit, dan is het
**`npm ci`{en pee em, see ie}?** Dat installeert exact de versies uit de lockfile, en stopt als de lockfile niet klopt. Gebruik het in builds en pipelines.

**`8080:80`{8080, dubbelepunt, 80} onder ports?** Het linkse getal is de poort op je computer. Het rechtse getal is de poort in de container.

**`mongo` als hostnaam in plaats van localhost?** Dat is de naam van de service. In een container is localhost de container zelf.

**`USER node`?** Dan loopt het proces niet als beheerder van de container.

**`needs: test`{needs, test} in een workflow?** Dan wacht een job op de job met de naam test, en start hij niet als die mislukt.

## Welke test waarvoor
Een unittest controleert één stuk, zonder database of netwerk. Hij is snel, dus je kunt er honderden hebben. Gebruik hem voor regels, zoals de berekening van een prijs.

Een integratietest controleert of delen samenwerken. Je start de API met een echte testdatabase, en stuurt een echte query. Hij vindt fouten in de verbindingen: een ontbrekende guard, een verkeerde veldnaam, een index die niet bestaat.

Een end-to-endtest gebruikt de app zoals een mens, in een browser. Hij is de traagste, en het dichtst bij de werkelijkheid. Hou hem voor de paar routes die nooit mogen breken, zoals inloggen en een defect melden.

Een goede test heeft drie delen. Zet de situatie klaar, handel één keer, en controleer het resultaat. Test gedrag dat een gebruiker of een aanroeper zou merken, en niet de private stappen binnenin.

## De pipeline
Een pipeline voert bij elke push dezelfde stappen uit: installeren, stijl controleren, types controleren, testen, bouwen. De goedkoopste controle komt eerst, dus je hoort na seconden over een kleine fout. Pas als alles groen is, mag de laatste stap uitrollen.

Geheimen, zoals een wachtwoord voor de server, staan in de beschermde instellingen van het platform. Ze horen nooit in de repository. Een geheim dat ooit gepusht werd, moet je vervangen, zelfs als je het in de volgende commit verwijderde. Het staat nog in de geschiedenis.

## Klopt dit?
**Q.** We hebben 95 procent coverage, dus de app is goed getest. Klopt dat?

Niet noodzakelijk. Coverage zegt welke regels liepen, en niet of iemand naar het resultaat keek. Een test zonder controle verhoogt het getal ook. Gebruik coverage om delen te vinden die niemand test.

**Q.** Docker compose down verwijderde al mijn gegevens. Kan dat?

Alleen als je de optie toevoegde die volumes verwijdert, of als er geen volume was. Containers zijn tijdelijk. Alles wat moet blijven, hoort in een volume, en ook in een back-up.

**Q.** Een test mislukt af en toe. We laten hem opnieuw lopen tot hij groen is. Is dat goed?

Nee. Na een tijd gelooft niemand een rode test nog. Zoek de oorzaak. Vaak is het een vaste wachttijd, gedeelde gegevens tussen tests, of een veronderstelling over de volgorde.

## Waar hoort de wijziging?
**Q.** De klant wil weten dat een niet-beheerder nooit een robot kan verwijderen. Welke test schrijf je?

Een integratietest. Log in als een gebruiker zonder dat recht, stuur de mutation, en verwacht een fout. Controleer daarna in de database of de robot nog bestaat. Die tweede controle telt. Test ook dat het voor een beheerder wel werkt, anders test je misschien iets dat altijd stuk is.

**Q.** Voeg Redis toe aan het project. Wat verandert er in Compose?

Een nieuwe service met een image en een vaste versie, en een healthcheck. De API krijgt een variabele met het adres, waarin de host de naam van de service is, en ze wacht tot Redis gezond is. Je hoeft geen poort naar je computer te openen als alleen de API het gebruikt. En de code moet het gebruiken, want een container alleen verandert niets.

**Q.** Een build duurt negen minuten. Waar kijk je eerst?

Naar de volgorde in de Dockerfile. Wordt alle broncode gekopieerd voor de installatie, dan start elke kleine wijziging de installatie opnieuw. Controleer ook het ignorebestand, zodat je lokale packages en je builduitvoer niet meegestuurd worden. Laat daarna jobs die niet van elkaar afhangen tegelijk lopen.

```quiz
? Waarom kopieert een Dockerfile de packagebestanden voor de rest?
+ Docker kan de installatielaag hergebruiken als alleen de code verandert
- npm kan niet installeren als er broncode staat
- De container start er sneller door
! Een laag wordt hergebruikt tot er iets verandert waar ze van afhangt.
? De API in een container verbindt met `localhost:27017` en mislukt. Waarom?
+ Localhost is de container zelf, niet de database
- MongoDB aanvaardt geen containers
- Poort 27017 is altijd geblokkeerd
! Services vinden elkaar via hun naam in Compose.
? Wat toont dat een recht echt afgedwongen wordt?
+ Een integratietest die de mutation stuurt zonder het recht
- Een unittest van de knop
- Een hoog coveragegetal
! De test gaat door de guard, net zoals een aanvaller zou doen.
? Een wachtwoord werd gecommit en in de volgende commit verwijderd. Wat nu?
+ Het wachtwoord vervangen, want het staat nog in de geschiedenis
- Niets, het is weg
- De repository privé maken
! Wie een oudere kopie heeft, kan het nog lezen.
```
