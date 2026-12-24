# Een lay-out die zich aanpast
% Responsive layout met CSS grid, flex en container queries
> Flexbox, grid en container queries lossen elk een ander lay-outprobleem op. Kun je die problemen uit elkaar houden, dan weet je welk hulpmiddel je neemt.

## Eén richting of twee
Flexbox zet items op één lijn. De items zelf beïnvloeden hoe de ruimte verdeeld wordt. Gebruik het voor een werkbalk, een rij labels, of een icoon naast een tekst.

Grid zet items tegelijk in rijen en kolommen. De container bepaalt de structuur, en de items nemen daarin hun plaats in. Gebruik het voor de indeling van de pagina, of voor kaarten die op één lijn moeten staan.

```css
.toolbar { display: flex; align-items: center; gap: 1rem; }
.toolbar .search { flex: 1; }

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: 1.5rem;
}
```

In de werkbalk neemt het zoekveld alle ruimte die overblijft. In het kaartenraster is elke kolom minstens 16 rem breed, en de kolommen verdelen de rest gelijk. Wordt het scherm smal, dan verdwijnt er vanzelf een kolom. In deze code staat geen media query.

## Zie je dit, dan is het
**`1fr`{één ef er}?** Dat is één deel van de vrije ruimte. In een raster met één en twee fr krijgt de tweede kolom twee keer zoveel van de ruimte die overblijft.

**`auto-fit` en `minmax()` samen?** Dat is een raster dat zelf zijn aantal kolommen kiest. Jij geeft een minimale breedte, en de browser telt hoeveel er passen.

**`gap`?** Dat is de ruimte tussen items, en alleen ertussen. Het vervangt marges die je bij het laatste item weer moest weghalen.

**`min-width: 0`{min width nul} op een flex- of griditem?** Dat lost een overloop op. Standaard weigert zo'n item kleiner te worden dan zijn inhoud. Eén lang woord kan de lay-out dan breder duwen dan het scherm. Met deze regel mag het item krimpen.

**`container-type: inline-size`{container type, inline size}?** Dat maakt van een element een container. De kinderen kunnen nu reageren op de breedte van dat element, in plaats van op de breedte van het venster.

**`clamp(1rem, 4vw, 3rem)`{clamp, met één rem, 4 vee wee en 3 rem}?** Dat is een vloeiende waarde. Ze groeit met het venster, maar nooit onder de eerste waarde of boven de laatste.

## Container queries
Een media query vraagt hoe breed het venster is. Dat is de juiste vraag voor de pagina. Het is de verkeerde vraag voor een kaart, want dezelfde kaart kan op de ene pagina in een brede kolom staan en op de andere in een smalle zijbalk.

```css
.card-wrapper { container-type: inline-size; }

.card { display: grid; gap: 1rem; }

@container (min-width: 28rem) {
  .card { grid-template-columns: 8rem 1fr; }
}
```

De wrapper is de container. Is de wrapper minstens 28 rem breed, dan gaat de foto naast de tekst staan. Daaronder blijft de foto bovenaan. De kaart werkt nu overal, zonder te weten op welke pagina ze staat.

Onthoud één regel. Een element kan zichzelf niet veranderen met zijn eigen container query. Het kijkt naar een container erboven. Daarom heeft het voorbeeld een wrapper.

## Mobiel eerst
Schrijf eerst de eenvoudigste lay-out, meestal één kolom. Voeg daarna regels toe voor meer ruimte met `min-width`. De basis blijft kort, en kleine schermen hoeven geen regels terug te draaien die voor grote schermen bedoeld waren.

Kies geen breekpunten uit een lijst met telefoons. Maak het venster breder tot het ontwerp er raar uitziet. Daar hoort je breekpunt.

## Klopt dit?
**Q.** Grid is nieuwer dan flexbox, dus grid vervangt het. Klopt dat?

Nee. Ze werken samen. Een pagina kan grid gebruiken voor haar gebieden, terwijl de koptekst daarin flexbox gebruikt. Vraag je af of je dingen in twee richtingen op één lijn moet zetten. Zo niet, dan is flexbox vaak eenvoudiger.

**Q.** Een kaart ziet er verkeerd uit in de zijbalk, dus je voegt een media query toe voor die pagina. Is dat een goede oplossing?

Het werkt tot iemand de kaart verplaatst. De kaart moet reageren op haar eigen ruimte. Maak van haar wrapper een container en gebruik een container query. Dan reist de oplossing mee met de component.

**Q.** `width: 100%`{Een breedte van 100 procent} en `width: auto`{een breedte op auto} doen hetzelfde voor een div. Klopt dat?

Niet helemaal. Auto past het element, met marges en randen, binnen de ouder. Een breedte van 100 procent maakt de inhoud zo breed als de ouder. Met binnenruimte, en zonder `box-sizing: border-box`{box sizing border box}, wordt het element te breed en steekt het uit.

## Waar hoort de wijziging?
**Q.** De klant wil een vierde kaart in een rij van drie. Wat verander je?

Met auto-fit waarschijnlijk niets. Voeg de kaart toe en kijk. Valt ze nu alleen op een tweede rij, overweeg dan een iets kleinere minimale breedte. In een raster met drie vaste kolommen verander je het sjabloon.

**Q.** Op een telefoon schuift de pagina een beetje zijwaarts. Hoe vind je de oorzaak?

Zoek het element dat breder is dan het scherm. Selecteer elementen één voor één in de ontwikkeltools, of geef alles tijdelijk een rand. De gewone verdachten zijn een vaste breedte, een lang woord of adres, een brede tabel, of een flexitem zonder minimale breedte van nul. Herstel dat element. De overloop op de body verbergen, verbergt alleen het symptoom en kan inhoud afsnijden.

**Q.** De zijbalk moet links staan op een breed scherm, en onderaan op een telefoon. Waar schrijf je dat?

Dit hangt af van het venster, dus een media query past. Definieer op het raster van de pagina twee kolommen vanaf een bepaalde breedte. Gebruik op een telefoon één kolom en zet de navigatie onderaan. Hou de volgorde in de HTML logisch, want een toetsenbord volgt de HTML, niet het beeld.

```quiz
? Je hebt een rij labels nodig die doorloopt op de volgende lijn. Wat past het best?
+ Flexbox met wrapping en een gap
- Een raster met vaste kolommen
- Een container query
! De labels hebben verschillende breedtes en lopen in één richting. Dat is het terrein van flexbox.
? Waar kijkt een container query naar?
+ De grootte van een ouderelement dat als container gemarkeerd is
- De grootte van het venster
- De grootte van het element dat hij een stijl geeft
! Een component kan zich aanpassen aan de ruimte die ze krijgt, waar je ze ook zet.
? Een lang woord maakt een gridkolom te breed. Welke regel laat het item krimpen?
+ `min-width: 0`
- `overflow: visible`
- `gap: 0`
! Grid- en flexitems weigeren standaard kleiner te worden dan hun inhoud.
? Waarom schrijf je de mobiele stijlen eerst?
+ De basis blijft eenvoudig en grotere schermen voegen alleen regels toe
- Telefoons laden de laatste regels eerst
- Browsers op een computer negeren `max-width`
! Kleine schermen hoeven dan nooit stijlen terug te draaien die voor grote bedoeld waren.
```
