# Vue en Pinia: gegevens op het scherm
% Vue en Pinia uitgelegd: reactieve data en stores
> Vue werkt de pagina bij als gegevens veranderen. Om dat goed te gebruiken, moet je weten welke gegevens reactief zijn, waar ze leven en wie ze mag veranderen.

## Reactieve waarden
In Vue verpak je een waarde, zodat Vue kan zien wanneer ze verandert. Voor één waarde gebruik je `ref`. In het script lees en schrijf je ze via de eigenschap value. In de template pakt Vue ze voor jou uit.

```html
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRobotsStore } from '@/stores/robots'

const store = useRobotsStore()
const onlyDefect = ref(false)
const visible = computed(() =>
  onlyDefect.value ? store.robots.filter((r) => r.status === 'DEFECT') : store.robots)

onMounted(() => store.load())
</script>

<template>
  <label><input v-model="onlyDefect" type="checkbox"> Only defects</label>
  <p v-if="store.loading">Loading…</p>
  <p v-else-if="store.error" role="alert">{{ store.error }}</p>
  <p v-else-if="!visible.length">No robots found.</p>
  <ul v-else>
    <li v-for="robot in visible" :key="robot.id">{{ robot.name }}</li>
  </ul>
</template>
```

Deze component houdt één eigen waarde bij: of de filter aan staat. De robots komen uit een store. De zichtbare lijst wordt uit die twee berekend. De template toont precies één van vier toestanden: laden, mislukt, leeg of gevuld.

## Zie je dit, dan is het
**`computed`?** Dat is een afgeleide waarde. Vue berekent ze opnieuw als er iets verandert dat ze gebruikt, en onthoudt intussen het resultaat.

**`watch`?** Dat is een neveneffect. Er moet iets gebeuren als een waarde verandert, zoals andere gegevens laden. De vuistregel: een nieuwe waarde is computed, een actie is een watch.

**`v-model`?** Dat is een koppeling in twee richtingen. Typen verandert de waarde, en de waarde veranderen werkt het veld bij.

**`v-if` en `v-show`?** Met if staat het element helemaal niet in de pagina. Met show staat het er, maar verborgen. Gebruik show voor iets dat vaak open en dicht gaat.

**Een dubbelepunt voor een attribuut, zoals in `:disabled`?** Dan is de waarde code. Zonder de dubbelepunt is het gewone tekst.

**Een apenstaartje, zoals in `@submit.prevent`{at submit, prevent}?** Dat luistert naar een event. Prevent houdt tegen dat de pagina herlaadt.

**`defineProps` en `defineEmits`?** Props komen binnen van de ouder, en events gaan naar de ouder. Een kind verandert zijn props niet.

**Een functie die met "use" begint?** Dat is een composable, of een store. Ze bundelt logica die meerdere componenten nodig hebben.

## De store
Een Pinia-store bevat gegevens die meer dan één scherm nodig heeft. In de setupstijl zijn refs de state, computed waarden de getters, en functies de acties.

```ts
export const useRobotsStore = defineStore('robots', () => {
  const robots = ref<Robot[]>([])
  const loading = ref(false)
  const error = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const { data } = await api.query({ query: ROBOTS })
      robots.value = data.robots
    } catch {
      error.value = 'The robots could not be loaded.'
    } finally {
      loading.value = false
    }
  }

  return { robots, loading, error, load }
})
```

De actie zet laden aan, probeert de gegevens op te halen, en zet laden altijd weer uit, of het nu lukte of niet. Daar dient finally voor. Alles wat je op het einde teruggeeft, is zichtbaar voor componenten. Vergeet je iets terug te geven, dan krijgt de component undefined.

Niet alles hoort in een store. Of een menu open staat, is de zaak van één component. Hou het daar.

## Routes
De router koppelt een adres aan een view. Met een import in een pijlfunctie downloadt de browser die view pas als iemand ze opent. Dat heet lazy loading.

Een navigation guard loopt voor elke wissel van pagina. Hij kan bezoekers zonder sessie naar de loginpagina sturen. Het is een wegwijzer, geen slot. Het slot zit in de API.

## Klopt dit?
**Q.** Ik schrijf: const, tussen accolades robots, is gelijk aan use robots store. Nu werkt robots zichzelf bij. Klopt dat?

Nee. Door de waarde uit de store te halen, verlies je de verbinding. Je houdt de lijst van dat moment. Gebruik `store.robots`, of `storeToRefs` om waarden eruit te halen en ze toch reactief te houden. Functies kun je er zonder probleem uit halen.

**Q.** In het script schrijf ik `if (onlyDefect)`{if only defect}, zonder value. Het is altijd waar. Waarom?

Je test de verpakking, niet wat erin zit. Een object is altijd waar. In het script heb je `onlyDefect.value` nodig. Alleen de template pakt het voor jou uit.

**Q.** De lijst gebruikt de index als key. Na het verwijderen van de eerste rij springt het open menu naar een andere robot. Waarom?

Na het verwijderen krijgt de tweede robot de index van de eerste. Vue denkt dat het dezelfde rij is en behoudt haar toestand. Gebruik het id van de robot, en elke rij houdt haar eigen menu.

**Q.** Ik laad gegevens in een computed waarde met await. Is dat een goede plek?

Nee. Een computed waarde moet meteen iets teruggeven en mag niets veranderen. Met await krijg je een promise in plaats van gegevens. Laad in een actie, start die wanneer de component gemount is of in een watch, en lees het resultaat met computed.

## Waar hoort de wijziging?
**Q.** Toon het serienummer in de lijst. Wat verander je?

Controleer eerst of de query erom vraagt. In GraphQL krijg je alleen wat je opvraagt, dus een ontbrekend veld is undefined. Voeg het toe aan de query, daarna aan het type als je dat met de hand schreef, en daarna aan de template.

**Q.** Dezelfde lijst met filter is op een tweede pagina nodig. Wat doe je?

Maak een component van de lijst, die robots krijgt als prop en een klik meldt met een event. Zet de filterlogica in een composable als beide pagina's ze nodig hebben. Kopieer de template niet, want de twee kopieën groeien uit elkaar.

**Q.** Na het melden van een defect toont de lijst nog de oude status. Waar herstel je dat?

In de storeactie die het defect meldt. Laat de mutation de gewijzigde robot teruggeven, en vervang die robot in de lijst. De hele lijst opnieuw laden werkt ook, maar kost een extra verzoek.

```quiz
? Je hebt een gefilterde lijst nodig die de zoektekst volgt. Wat gebruik je?
+ `computed`
- `watch` met een tweede ref
- `onMounted`
! Het is een afgeleide waarde. Met een watch moet je twee waarden gelijk houden.
? Waarom werkt de pagina niet meer bij als je een store destructureert?
+ Je kopieert de huidige waarde en verliest de reactieve verbinding
- Pinia verwijdert de eigenschap
- Een store mag alleen in templates gebruikt worden
! Gebruik `storeToRefs` voor state en getters. Acties mag je er gewoon uit halen.
? Wat beschermt een navigation guard?
+ De route in de browser, niet de gegevens in de API
- Elk verzoek aan de API
- De database
! Wie de API rechtstreeks aanroept, komt de router nooit tegen.
? Waarvoor dient `finally` in een laadactie?
+ "Laden" uitzetten na succes en na een fout
- Het verzoek herhalen
- De foutmelding tonen
! Zonder finally kan een mislukt verzoek de pagina eeuwig laten laden.
```
