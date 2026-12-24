# Eén klik, elke laag
% Wat is full stack? Volg één klik door elke laag
> Een gebruiker klikt op "Defect melden", en een seconde later ziet het hele team het. Deze les volgt die klik door de volledige applicatie, zodat elke latere les haar plaats heeft.

## Het voorbeeld
Alle lessen in dit vak gebruiken één product: een app voor een bedrijf dat bezorgrobots bouwt. Medewerkers zien welke robots bij welke klant staan, melden defecten en vervangen kapotte machines. De broncode is [open](https://github.com/Lukas-Bohez/robotverkoper-portfolio), dus je kunt alles opzoeken.

De front-end is een Vue-app. De API is gebouwd met NestJS en spreekt GraphQL. De gegevens staan in MongoDB. Daartussen zitten guards, services en een berichtenkanaal. Dat zijn veel namen, maar elk onderdeel heeft één taak.

## De weg naar binnen
1. De gebruiker vult een formulier in en klikt. De Vue-component controleert of er een beschrijving is, en roept een actie in de store aan.
2. De store stuurt een GraphQL-mutation met variabelen, en met het access token van de gebruiker.
3. De API ontvangt het verzoek. Een guard controleert het token: wie is dit? Een tweede guard controleert het recht: mag deze persoon defecten melden?
4. Een validation pipe controleert de vorm van de gegevens. Is de beschrijving een tekst, en is ze niet te lang?
5. De resolver krijgt de gecontroleerde gegevens en geeft ze door aan de service. De service kent de regels. Bestaat deze robot, en heeft hij al een open defect?
6. De service bewaart het defect via een repository, en MongoDB schrijft het document.

## De weg terug
De service publiceert een event: defect aangemaakt. Daarna geeft de resolver het nieuwe defect terug. GraphQL kiest alleen de velden waar de client om vroeg. De store zet het resultaat in zijn lijst, en Vue werkt het scherm bij.

Intussen reist het event naar iedereen die geabonneerd is. Een collega op een andere computer ziet het defect verschijnen zonder te verversen.

## Elke laag heeft één vraag
Het helpt om elke laag een vraag te geven. Verandert er iets, dan vraag je je af bij welke vraag het hoort.

- Component: wat ziet en doet de gebruiker?
- Store: welke gegevens delen meerdere schermen?
- Operatie: welke gegevens vraag ik op?
- Guard: wie ben je, en mag je dit?
- Inputklasse: hebben deze gegevens de juiste vorm?
- Resolver: welke service beantwoordt dit veld?
- Service: wat zijn de regels van het bedrijf?
- Repository: hoe wordt het bewaard?

## Zie je dit, dan is het
**Een bestand met een `template` en een `script setup`?** Dat is een Vue-component. Het hoort bij het scherm.

**Een klasse met `@Resolver()`?** Dat is de ingang voor GraphQL. Ze hoort kort te zijn: neem de argumenten, roep een service aan, geef het antwoord terug.

**Een klasse met `@Injectable()`?** Dat is een provider. Nest maakt ze één keer en geeft ze aan elke klasse die er in haar constructor om vraagt. Services zijn het bekendste voorbeeld.

**Een klasse met `@Entity()`?** Dat is de vorm van een bewaard document. Ze hoort bij de database.

**Een klasse met `@InputType()`?** Dat is de vorm van gegevens die binnenkomen. Ze hoort bij het contract met de client.

## Klopt dit?
**Q.** Het formulier controleert al of de beschrijving ingevuld is, dus de API hoeft dat niet te doen. Klopt dat?

Nee. Het formulier helpt eerlijke gebruikers. Iedereen kan een verzoek sturen zonder jouw formulier. De API is de enige plek waar een regel echt afgedwongen wordt. Je controleert twee keer, om twee verschillende redenen: gemak vooraan, zekerheid achteraan.

**Q.** De entity en het inputtype hebben dezelfde velden, dus één klasse is genoeg. Klopt dat?

Vandaag zijn ze hetzelfde. De entity bevat ook dingen die een client nooit mag beslissen, zoals wie het defect aanmaakte en wanneer. Gebruik je één klasse voor beide, dan kan een client ook die velden invullen. Hou ze apart.

**Q.** Een resolver mag de database rechtstreeks aanspreken. Dat spaart een klasse uit. Goed idee?

Het werkt, maar de regels belanden dan in de ingang. Dezelfde regel heb je al snel nodig in een geplande taak, of in een tweede mutation. In een service schrijf je hem één keer, en je kunt hem testen zonder GraphQL.

## Waar hoort de wijziging?
**Q.** Een defect moet een prioriteit krijgen: laag, normaal of hoog. Noem de plekken die je aanraakt.

Werk van binnen naar buiten. Voeg een enum en een veld toe aan de entity, met een standaardwaarde voor nieuwe documenten. Beslis wat oude documenten krijgen, met een migratie als dat nodig is. Voeg het veld toe aan het inputtype met een validatieregel. De service stelt het in. Dan de front-end: vraag het veld op in de query, voeg het toe aan het formulier, toon het in de lijst, en vertaal de labels. Eindig met een test.

**Q.** Een defect melden moet geblokkeerd zijn voor robots die al vervangen zijn. Waar leeft die regel?

In de service, want het is een regel van het bedrijf en niet van het scherm. De service zoekt de robot op, ziet zijn toestand en gooit een duidelijke fout. De front-end mag de knop ook verbergen, maar alleen uit beleefdheid.

**Q.** De lijst moet het nieuwste defect eerst tonen. Front-end of back-end?

In de query naar de database, als de lijst lang is of in pagina's verdeeld. De front-end kent alleen de pagina die geladen is, dus daar sorteren geeft een verkeerde volgorde. Voor een korte lijst die al volledig is, is sorteren in een computed waarde goed.

```quiz
? In welke laag hoort de regel "een vervangen robot kan geen nieuw defect krijgen"?
+ De service
- De component
- Het veldtype van de entity
! Het is een regel van het bedrijf. De service dwingt hem af voor elke client en elke ingang.
? Welke vraag beantwoordt een guard?
+ Wie ben je, en mag je dit?
- Is de beschrijving lang genoeg?
- Welke velden wil de client?
! De vorm is het werk van de validatie, en velden kiezen is het werk van GraphQL.
? Waarom hou je het inputtype apart van de entity?
+ De client mag velden zoals de maker niet kunnen instellen
- GraphQL kan klassen met `@Entity()` niet lezen
- MongoDB eist twee klassen
! De entity bevat meer dan een client mag beslissen.
? In welke volgorde voeg je een nieuw veld toe?
+ Van de database naar buiten, tot het scherm
- Van het scherm naar binnen, tot de database
- De volgorde maakt geen verschil voor het testen
! Elke stap bouwt dan op iets dat al werkt.
```
