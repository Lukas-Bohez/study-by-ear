# React: van klik tot scherm
% React uitgelegd: state, renderen en hooks
> React maakt van gegevens een scherm, en doet dat opnieuw als de gegevens veranderen. Volg één klik door een component en de rest van React wordt veel makkelijker.

## Een component is een functie
Een React-component is een functie die teruggeeft hoe het scherm eruit moet zien. Jij beschrijft het resultaat, en React zoekt uit welke delen van de pagina moeten veranderen.

```jsx
function Goal({ title, done, onToggle }) {
  return (
    <li className={done ? 'goal done' : 'goal'}>
      <label>
        <input type="checkbox" checked={done} onChange={onToggle} />
        {title}
      </label>
    </li>
  )
}
```

Deze component krijgt drie dingen van haar ouder: een titel, of het gedaan is, en een functie om aan te roepen. Ze bezit zelf geen gegevens. Daardoor kun je ze makkelijk hergebruiken en makkelijk testen.

## State leeft in de ouder
```jsx
function GoalList() {
  const [goals, setGoals] = useState(startGoals)
  const doneCount = goals.filter((goal) => goal.done).length

  function toggle(id) {
    setGoals((current) => current.map((goal) =>
      goal.id === id ? { ...goal, done: !goal.done } : goal))
  }

  return (
    <>
      <p>{doneCount} of {goals.length} done</p>
      <ul>
        {goals.map((goal) =>
          <Goal key={goal.id} {...goal} onToggle={() => toggle(goal.id)} />)}
      </ul>
    </>
  )
}
```

Volg nu de klik. De gebruiker vinkt een vakje aan. Het invoerveld roept toggle aan, en dat is een functie van de ouder. De ouder maakt een nieuwe lijst, waarin één doel veranderd is. React bewaart die lijst en roept de component opnieuw aan. Het aantal wordt opnieuw berekend, en het scherm toont het verschil. Gegevens gaan naar beneden als props, en gebeurtenissen gaan naar boven als functieaanroepen.

Let op wat er niet bewaard wordt. Het aantal afgewerkte doelen wordt berekend uit de lijst. Hield je het in een eigen state, dan moest je twee dingen bijwerken en vergat je er ooit een.

## Zie je dit, dan is het
**`useState`?** Dat is geheugen voor een component. Je krijgt de huidige waarde, en een functie om ze te vervangen.

**`props`?** Dat is de invoer van een component. Props lees je, je verandert ze nooit.

**`key` in een lijst?** Dat is de identiteit van een item. React ziet eraan welke rij toegevoegd, verplaatst of verwijderd werd. Gebruik een id uit je gegevens. De plaats in de lijst is een slechte key als rijen kunnen verschuiven.

**`useEffect`?** Dat verbindt een component met iets buiten React, zoals een timer, een abonnement of de titel van de pagina. De functie die het teruggeeft, ruimt op.

**`useRef`?** Dat bevat een waarde die het scherm niet beïnvloedt, of een verwijzing naar een element, bijvoorbeeld om de focus te zetten.

**`children`?** Dat is wat tussen de openende en de sluitende tag van een component staat. Een kaart kan elke inhoud omhullen zonder te weten wat het is.

**Een functie die met `use` begint?** Dat is een hook. Roep hooks aan op het hoogste niveau van een component of een andere hook, nooit in een voorwaarde of een lus. React herkent ze aan hun volgorde.

## Formulieren
In een gecontroleerd invoerveld komt de waarde uit state, en elke toetsaanslag werkt die state bij. React weet altijd wat er in het veld staat. Controleer wanneer de gebruiker het veld verlaat of verzendt, en toon de melding bij het veld zelf.

Stop altijd het standaardgedrag van het formulier met `preventDefault()` als je het in JavaScript afhandelt. Anders laadt de browser de pagina opnieuw, en is je state weg.

## Klopt dit?
**Q.** Ik verander de array met push en roep dan de setter aan met dezelfde array. Het scherm verandert niet. Waarom?

React vergelijkt de oude en de nieuwe waarde. Het is dezelfde array, dus React ziet geen verandering. Maak een nieuwe array, met de oude items en het nieuwe. Hetzelfde geldt voor objecten.

**Q.** Meteen na het zetten van een state log ik ze, en ik zie nog de oude waarde. Is ze stuk?

Nee. De setter vraagt een nieuwe render. De variabele in de lopende functie houdt haar oude waarde tot de volgende render. Hangt de nieuwe state af van de oude, geef dan een functie aan de setter, zoals in het voorbeeld.

**Q.** Ik heb een volledige naam nodig uit een voornaam en een achternaam, dus ik gebruik een effect dat een derde state bijwerkt. Is dat juist?

Het werkt, maar het is een omweg. De component rendert twee keer, en er kan meer misgaan. Bereken de volledige naam tijdens het renderen, in een gewone variabele. Een effect is voor dingen buiten React.

## Waar hoort de wijziging?
**Q.** De klant wil de doelen filteren op "open" en "gedaan". Waar voeg je dat toe?

Voeg één state toe aan de lijstcomponent met de gekozen filter. Bereken de zichtbare doelen uit de volledige lijst en de filter. Bewaar de gefilterde lijst niet, want dan heb je twee versies van de waarheid. Geef de filterknoppen een ingedrukte toestand, zodat iedereen weet welke actief is.

**Q.** Twee componenten aan verschillende kanten van de pagina hebben dezelfde doelen nodig. Wat doe je?

Verplaats de state naar de dichtste ouder die ze delen, en geef ze naar beneden door. Moet je ze door veel lagen doorgeven, gebruik dan context of een kleine store. Kopieer de gegevens niet in beide componenten.

**Q.** De app moet de doelen onthouden na het herladen. Welke stappen neem je?

Lees de bewaarde doelen één keer wanneer de state gemaakt wordt, door een functie aan useState te geven. Schrijf ze naar local storage als ze veranderen. Vang het geval op waarin de bewaarde tekst beschadigd is, door terug te vallen op de standaardlijst. En bewaar daar niets geheims, want elk script op de pagina kan het lezen.

```quiz
? Een kindcomponent moet gegevens veranderen die in de ouder leven. Hoe?
+ Ze roept een functie aan die ze als prop kreeg
- Ze geeft de prop een nieuwe waarde
- Ze importeert de setter van de ouder en roept die aan
! Gegevens stromen naar beneden, gebeurtenissen naar boven. De eigenaar van de state beslist hoe ze verandert.
? Waarom verandert `goals.push(goal); setGoals(goals)` het scherm niet?
+ Het is nog altijd dezelfde array, dus React ziet geen verandering
- `push` werkt niet in React
- Een setter aanvaardt alleen een functie
! Maak een nieuwe array, zodat de vergelijking een verschil vindt.
? Waar bereken je het aantal afgewerkte doelen?
+ Tijdens het renderen, uit de lijst
- In een effect dat een tweede state bijwerkt
- In de kindcomponent
! Afgeleide waarden hebben geen eigen state nodig. Ze kunnen dan nooit verouderd zijn.
? Wat is een goede key voor een rij?
+ Het id uit de gegevens
- De index in de array
- Een willekeurig getal bij elke render
! Met een stabiele identiteit houdt React de juiste state bij de juiste rij.
```
