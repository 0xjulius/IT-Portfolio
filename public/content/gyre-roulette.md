## Agora Play – Selainpohjainen demokasino: arkkitehtuuri, pelisuunnittelu ja pelipsykologia
 
**Agora Play** on React-pohjainen, selaimessa toimiva demokasino, jonka ytimessä on **Gyre**, 15-paikkainen rulettipeli. Rulettia täydentävät Crash-, Hilo- ja Plinko-pelit sekä yhteinen lobby-kokonaisuus: sivupalkki, chat, saldo ja reaaliaikaiselta tuntuva vetohistoria.
 
Projekti on **ohjelmistoportfolion esittelyprojekti**. Siinä ei ole oikeaa rahaa, oikeita käyttäjiä eikä maksuliikennettä. Kaikki saldot ovat demokrediittejä, jotka eivät ole lunastettavissa tai siirrettävissä. Tämä sanotaan käyttäjälle selvästi aloitusmodaalissa ja demolompakon ikkunassa.
 
Tämä artikkeli käy läpi, miten järjestelmä on rakennettu, miksi tietyt ratkaisut tehtiin ja mitä pelisuunnittelun taustalla olevasta psykologiasta kannattaa tietää. Jälkimmäinen on tärkeää sekä hyvän pelikokemuksen että vastuullisen suunnittelun kannalta.
 
---
 
## 1. Lähtökohta ja suunnitteluhaasteet
 
Alkuperäinen ajatus oli tehdä perinteistä kasinorulettia yksinkertaisempi ja nopeatempoisempi peli: yksi pitkä kerroin ja kaksi tasaista. Sen ympärille rakennettiin hiottu, responsiivinen ja audiovisuaalisesti rikas käyttöliittymä.
 
Selainpohjainen peli asettaa neljä teknistä vaatimusta:
 
- **Tilan eheys:** saldo, panokset, historia ja pelivaihe (panostus vs. pyörintä) pysyvät synkronissa, vaikka käyttäjä vaihtaa peliä kesken kierroksen.
- **Visuaalinen sulavuus:** DOM-päivitykset, taustahiukkaset ja 3D-malli eivät saa pätkiä pääpelin animaatiota.
- **Satunnaisuuden uskottavuus:** pelaajan on voitava luottaa siihen, ettei tulosta ole manipuloitu.
- **Responsiivisuus:** sama kokemus toimii puhelimessa ja työpöydällä.
---
 
## 2. Sovelluksen kokonaisarkkitehtuuri
 
## 2.1 Teknologiapino
 
| Kerros | Teknologia | Rooli |
|---|---|---|
| Rakennus | Vite + TypeScript | Nopea HMR, tiukka tyypitys |
| UI | React, React Router | Komponenttipohjainen käyttöliittymä ja sivureititys |
| Tyylit | Tailwind CSS | Gradientit, sisävarjot, `backdrop-blur`, responsiiviset luokat |
| Animaatio | Framer Motion | Modaalit, saldon ja historiapalkin mikrodynamiikka |
| 3D | `@react-three/fiber`, `@react-three/drei`, three | Leijuva kolikko/patsas (GLB-malli) |
| Ikonit | lucide-react | Sivupalkki, header, chat |
| Efektit | Canvas 2D | Kultahiukkaset ja salamaefekti |
| Julkaisu | Vercel | `vercel.json` hoitaa SPA-reitityksen |
 
## 2.2 Sovelluskuori (`App.tsx`)
 
`App.tsx` toimii koko sovelluksen kuorena. Se on kiinteä, koko näytön täyttävä `flex`-asettelu, jossa on kolme aluetta:
 
1. **Vasen sivupalkki** (`SideBar.tsx`)
2. **Keskialue**: `Header` ja scrollautuva pelialue, jossa pelit vaihtuvat `<Routes>`-elementin sisällä
3. **Oikea chat** (`Chat.tsx`)
**Saldo on nostettu `App`-komponentin tilaan** (`useState(2000)`). Jokainen peli saa propseina `balance` ja `setBalance`. Näin saldo säilyy, kun pelaaja vaihtaa Rulettista Crashiin tai Hiloon, eikä jokaisella pelillä ole omaa, epäsynkronista kopiotaan. Header-komponentin Deposit-nappi lisää demosaldoon 2 000 yksikköä.
 
Aktiivinen peli päätellään osoitteesta (`location.pathname`) eikä erillisestä tilasta. Selaimen takaisin-painike, suorat linkit ja sivunlataus toimivat siksi oikein ilman lisäkoodia.
 
| Reitti | Komponentti | Peli |
|---|---|---|
| `/` | `RouletteGame` → `GyreRoulette` | Gyre Roulette |
| `/crash` | `CrashGame` | Crash |
| `/plinko` | `PlinkoGame` | Plinko |
| `/hilo` | `HiloGame` | Hilo (kortit) |
 
## 2.3 Responsiivinen lobby
 
- **Sivupalkki** (`SideBar.tsx`) kutistuu ikonitilaan alle 1 280 pikselin leveällä näytöllä. Alle `md`-leveydellä se muuttuu näytön alareunan navigaatiopalkiksi, jossa on myös chat-painike. Keskeneräiset pelit (Duels, Dice, Towers, Mines) näkyvät harmaina "Soon"-kohteina, joten tuleva tuotevalikoima on nähtävissä.
- **Chat** (`Chat.tsx`) on työpöydällä kiinteä, kutistettava sivupalkki ja mobiilissa koko ruudun modaali. Viestit tulevat mock-datasta (`data/mockData.ts`) 7 sekunnin välein, ja lista vierittyy automaattisesti uusimpaan viestiin. Käyttäjä voi kirjoittaa omia viestejään.
- **Modaalit** (`WelcomeModal`, `RulesModal`, `DemoWalletModal`) käyttävät samaa `AnimatePresence`-mallia: fade-in, pieni skaalaus ja taustan sumennus.
---
 
## 3. Pelit
 
## 3.1 Gyre Roulette

![Projektin kuvakaappaus](/images/agora/roulette.png)
> Kuvakaappaus: Roulette-pelin käyttöliittymän toiminnallisuuden esittely.

Gyre on 15-paikkainen ruletti (numerot 0–14):
 
| Väri | Numerot | Kerroin | Todennäköisyys |
|---|---|---|---|
| Red | 1–7 | 2x | 7/15 ≈ 46,7 % |
| Black | 8–14 | 2x | 7/15 ≈ 46,7 % |
| Green | 0 | 14x | 1/15 ≈ 6,7 % |
 
**Pelin elinkaari:**
 
1. **Odotustila:** 15 sekunnin ajastin tikittää.
2. **Panostus:** panos vähennetään saldosta heti, ja `wagers`-tila päivittyy. Useita värejä voi pelata samalla kierroksella.
3. **Arvonta:** ajastimen päättyessä `secureRandomInt` arpoo luvun 0–14.
4. **Lukujonon rakennus:** laattajono muodostetaan niin, että arvottu numero on varmasti oikeassa indeksissä.
5. **Animaatio:** laattajonoa liikutetaan `transform: translateX()` -siirtymällä ja `cubic-bezier`-hidastuksella 4,2 sekunnin ajan. Pyörimisääni soi.
6. **Tulos:** voitot lasketaan, voittokortti välähtää ja tulosääni soi tasan 4 200 ms jälkeen.
7. **Uusi kierros:** ajastin alkaa alusta.
**Miksi laattajono eikä pyörivä ympyrä?** Leveä flex-konteineri, jota liikutetaan vain `translateX`-muunnoksella, ajetaan selaimessa GPU:n kompositointikerroksella. Animaatio pysyy sulavana, vaikka React päivittää muuta käyttöliittymää. Lisäksi lopputulos tiedetään jo ennen animaation alkua, joten animaatio on puhdasta visualisointia eikä vaikuta tulokseen millään tavalla.
 
**Nollavoitto (Green):** kun pelaaja osuu nollaan, `RouletteGame` käynnistää dramaattisen sekvenssin: ruutu tummenee (`bg-black/80`), `LightningCanvas` piirtää salaman ja `0.wav` soi. Salama poistuu 600 ms:n kohdalla ja tummennus 1 200 ms:n kohdalla. Harvinainen tapahtuma saa näin oman, muistettavan hetkensä.
 
## 3.2 Crash

![Projektin kuvakaappaus](/images/agora/crash.png)
> Kuvakaappaus: Crash-pelin käyttöliittymän toiminnallisuuden esittely.

Crash-pelissä kerroin nousee ajan funktiona, ja pelaajan on kotiutettava ennen kuin peli "kaatuu". Tämä näkyy vetohistoriassa (`LiveBetsHistory`) kolmena tilana:
 
- **In flight** (`playing`): veto on käynnissä, tila pulssaa keltaisena.
- **Cash Out** (`won`): kotiutuskerroin ja voitto näkyvät vihreinä.
- **Crashed** (`lost`): panos menetetty, punainen merkintä.

## 3.3 Hilo

![Projektin kuvakaappaus](/images/agora/hilo.png)
> Kuvakaappaus: HiLo-pelin käyttöliittymän toiminnallisuuden esittely.
 
Hilo on korttipeli, jossa pelaaja arvaa, onko seuraava kortti suurempi vai pienempi. Kertoimet kumuloituvat askel askeleelta, ja pelaaja voi milloin tahansa kotiuttaa. `HistoryCardTooltip` näyttää jokaisesta historiakortista tiedot (panos, kerroin, maksu ja voitto) neljässä eri tilassa: aloituskortti, ohitettu kortti, nykyinen kortti ja kotiutus.
 
Tooltip renderöidään **React-portaalilla** suoraan `document.body`-elementtiin. Näin se ei jää minkään `overflow: hidden` -vanhemman alle piiloon. Sijainti lasketaan kohdekortin `getBoundingClientRect()`-arvosta, ja se rajataan ikkunan reunojen sisään 12 pikselin marginaalilla.
 
## 3.4 Plinko

![Projektin kuvakaappaus](/images/agora/plinko.png)
> Kuvakaappaus: Plinko-pelin käyttöliittymän toiminnallisuuden esittely.

Plinko on pudotuspeli, jossa pallo valuu tappien läpi eri kertoimien lokeroihin. Sille on omat tausta- ja ääniresurssinsa (`plinko-bg.png`, `drop.wav`).
 
---
 
## 4. Satunnaisuus ja pelin rehellisyys
 
## 4.1 Ongelma: `Math.random()` ei riitä
 
JavaScriptin `Math.random()` ei ole tarkoitettu tilanteisiin, joissa ennustamattomuudella on merkitystä. Peli, joka väittää olevansa reilu, tarvitsee kryptografisesti vahvan satunnaisuuden lähteen, vaikka kyse olisi vain demosta.
 
## 4.2 Ratkaisu: Web Crypto API
 
Gyre käyttää selaimen `crypto.getRandomValues()` -rajapintaa. MDN:n dokumentaation mukaan menetelmä palauttaa kryptografisesti vahvoja satunnaislukuja, ja sen taustalla on käyttöjärjestelmän entropialähteellä siemennetty pseudosatunnaislukugeneraattori [1]. Tarkkaan ottaen kyse on siis CSPRNG:stä eikä "aidosti fysikaalisesta" satunnaisuudesta, mutta se riittää tähän käyttöön.
 
## 4.3 Modulo-harhan poisto
 
Luvun 0–14 saaminen pelkällä `value % 15`-laskulla vääristäisi jakaumaa, koska 2³² ei ole jaollinen 15:llä. Pienimmät luvut saisivat hieman liikaa osumia. `secureRandomInt` poistaa harhan **hylkäysotannalla**: liian suuret raakaluvut heitetään pois ja arvotaan uudelleen.
 
```ts
// Periaate (yksinkertaistettu esimerkki)
function secureRandomInt(maxExclusive: number): number {
  const range = 0x100000000; // 2^32
  const limit = range - (range % maxExclusive);
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % maxExclusive;
}
```
 
Käyttöliittymän "Provably Random" -merkintä on rehellinen kuvaus siitä, että arvonta on tilastollisesti tasainen. Se ei ole sama asia kuin "provably fair" -hajautusketjut, joita oikeissa kryptokasinoissa käytetään. Tässä demossa ei ole palvelinta, jota vastaan tulosta pitäisi todentaa.
 
---
 
## 5. Pelin matematiikka: talon etu
 
Gyren kolme panostusvaihtoehtoa on suunniteltu niin, että kaikilla on **sama odotusarvo**:
 
- Red tai Black: 7/15 × 2 = 14/15 ≈ **93,33 %** (talon etu ≈ 6,67 %)
- Green: 1/15 × 14 = 14/15 ≈ **93,33 %** (talon etu ≈ 6,67 %)
Pelaajan pitkän aikavälin odotettu tappio on siis 6,67 senttiä jokaista pelattua dollaria kohden riippumatta siitä, minkä värin hän valitsee. Valinta vaikuttaa vain **vaihteluun**: Green voittaa harvoin mutta suurella kertoimella, Red ja Black tasaisemmin. Vertailun vuoksi eurooppalaisessa rulettissa (37 paikkaa) talon etu on 2,70 % ja amerikkalaisessa (38 paikkaa) 5,26 %. Gyren korkeampi marginaali on tietoinen demo-ratkaisu, ja pelaajalle se tulee selväksi sääntöikkunan kertoimista.
 
Jos pelaaja panostaa samalla kierroksella sekä Redille että Blackille, nolla (1/15) vie molemmat panokset. Nolla on siis aina talon etu, ei "ylimääräinen" tulos.
 
---
 
## 6. Ääni ja animaatio
 
## 6.1 Äänten hallinta
 
Selaimen autoplay-rajoitukset ja React-renderöintisyklit tekevät äänestä yllättävän hankalan:
 
- **`App.tsx`** hallitsee globaalia taustamusiikkia `bgMusicRef`-viittauksella.
- **`GyreRoulette.tsx`** ylläpitää omaa `internalMuted`-tilaansa paikallista mykistysnappia varten.
- Äänet ladataan kerran muistiin (`preload="auto"`), ja nopeat efektit kloonataan (`cloneNode`). Sama ääni voi näin soida useana päällekkäisenä instanssina, esimerkiksi nopeasti peräkkäin sijoitetuissa panoksissa.
- Äänien synkronointi tehdään `setTimeout`-kutsuilla, jotka on sidottu animaation tarkkaan kestoon.
Resurssit löytyvät `public/sounds/`-kansiosta: `bet`, `win`, `lose`, `done`, `rolling`, `0`, `drop` ja `card-flick`.
 
## 6.2 Visuaalinen taustakerros
 
- **`GoldDust`**: 180 hiutaleen `<canvas>`-partikkelijärjestelmä. Hiukkaset nousevat hitaasti ylöspäin ja tuikkivat opasiteettia vaihdellen. Animaatiosilmukka siivotaan `cancelAnimationFrame`-kutsulla, ja ikkunan koon muutos huomioidaan.
- **`LightningCanvas`**: salama muodostetaan rekursiivisella keskipistesiirtymäalgoritmilla (midpoint displacement), jossa jokainen jänne jaetaan kahtia ja keskipistettä siirretään satunnaisesti. Piirto tehdään kolmella kerroksella: leveä sininen hehku, kirkkaampi keskikerros ja valkoinen ydin. Efekti kestää noin 12 ruutua (45 ms välein) ja päättyy itse.
- **`CoinCanvas`**: `react-three-fiber`-näkymä, joka lataa GLB-mallin (`/models/model.glb`). `GlobalMouseRig` kääntää mallia kohti hiirtä (`lerp`-pehmennys) ja lisää hitaan siniaaltoon perustuvan leijunnan. Kun jokin modaali avautuu, kolikko piilotetaan (`isHidden`), ettei se kilpaile huomiosta. `Model.tsx` esilataa mallin (`useGLTF.preload`), jotta ensimmäinen renderöinti on nopea.
---
 
# 7. Pelipsykologia: mitä käyttöliittymän taustalla kannattaa tietää
 
Hyvä pelisuunnittelija ymmärtää, miksi tietyt ratkaisut tuntuvat koukuttavilta. Tämä tieto on tarpeen myös siksi, että vastuullisuus voidaan huomioida jo suunnitteluvaiheessa. Alla on kolme tutkimukseen perustuvaa havaintoa, jotka liittyvät suoraan Gyren ratkaisuihin.
 
## 7.1 Värit eivät ole yksiselitteisiä
 
Gyren värikoodaus (punainen, musta, vihreä) on ruletin perinne, mutta värien psykologiasta kannattaa olla varovainen. Elliotin ja Maierin laaja katsaus päätyy siihen, että väri voi kantaa merkitystä ja vaikuttaa tunteisiin, ajatteluun ja käyttäytymiseen. Kirjoittajat korostavat kuitenkin, että tutkimuskenttä on vielä kehittymässä ja että rajaehdot ja yleistettävyys todellisiin tilanteisiin vaativat lisätutkimusta, ennen kuin vahvoja sovellussuosituksia voi antaa [2].
 
Elliot huomauttaa myöhemmässä katsauksessaan, että väritutkimus on keskittynyt eniten punaiseen. Hän muistuttaa lisäksi, että värin merkitys riippuu siitä fyysisestä ja psykologisesta kontekstista, jossa se havaitaan (color-in-context-teoria) [3].
 
**Käytännön johtopäätös:** väitteet kuten "punainen saa pelaamaan enemmän" ovat liian yksinkertaisia. Gyren väripaletti on ennen kaikkea **toiminnallinen** (kolme selvästi erottuvaa vaihtoehtoa) ja esteettinen (lämmin kulta-beige-teema), ei psykologinen manipulaatiokeino.
 
## 7.2 Uhkapelurin harhaluulo (gambler's fallacy)
 
Rulettikierrokset ovat toisistaan riippumattomia. Jos musta on tullut viisi kertaa peräkkäin, mustan todennäköisyys kuudennella kerralla on yhä täsmälleen sama kuin ennenkin. Silti ihmiset uskovat toisin.
 
Klassinen esimerkki on Monte Carlon kasino 18.8.1913, jolloin pallo päätyi mustalle 26 kertaa peräkkäin. Pelaajat alkoivat lyödä rahaa punaisen päälle yhä isommilla panoksilla, koska "punaisen täytyy jo tulla" [5]. Ilmiö on tutkimuksissakin todennettu: Clotfelter ja Cook osoittivat lottoaineistossa, että pelaajat välttävät numeroita, jotka ovat juuri voittaneet [4].
 
**Suunnittelun kannalta:** Gyren historiapalkki (15 viimeisintä tulosta) on hyödyllinen pelaajan tiedoksi, mutta se myös ruokkii harhaluuloa, koska se saa menneet tulokset näyttämään ennusteilta. Siksi sääntöikkunassa on hyvä toistaa, että jokainen kierros on riippumaton.
 
## 7.3 Läheltä piti -efekti (near-miss)
 
Cambridgen yliopiston tutkijat Clark ja kollegat mittasivat aivokuvantamisella, miten ihmiset reagoivat uhkapelien lopputuloksiin. Tulos oli kiinnostava ristiriita: "läheltä piti" -tulokset koettiin epämiellyttävämpinä kuin täysin ohi menneet, mutta ne **lisäsivät halua jatkaa pelaamista**. Vaikutus näkyi vain silloin, kun pelaaja koki hallitsevansa pelin kulkua itse. Lisäksi läheltä piti -tilanteet aktivoivat aivojen palkkiopiirejä (muun muassa striatumia ja insulaa) samaan tapaan kuin rahavoitot, vaikka rahaa ei tullut [6].
 
**Yhteys Gyreen:** rulettilaatta pysähtyy hitaasti ja naapurinumerot ovat näkyvissä. Jos pelaajan valitsema väri jää yhden laatan päähän voittavasta, kokemus muistuttaa läheltä piti -tilannetta, ja pelaaja on valinnut värin itse eli kokee hallintaa. Tämä on havainto pelin suunnittelusta eikä väite, jonka tutkimus olisi suoraan todentanut juuri tästä pelistä. Satunnaisessa pelissä läheltä piti ei kuitenkaan kerro mitään seuraavasta tuloksesta.
 
## 7.4 Mitä tästä seuraa suunnittelulle
 
- Pidä talon etu ja kertoimet **näkyvillä** (sääntöikkuna).
- Muistuta, että kierrokset ovat toisistaan riippumattomia.
- Älä lisää mekaniikkoja, jotka tarkoituksella tuottavat läheltä piti -tilanteita.
- Ilmoita selvästi, että kyseessä on demo ilman oikeaa rahaa. Tämä toteutuu `WelcomeModal`-ikkunassa (kaksikielinen, hyväksyntä tallennetaan `sessionStorage`en) ja `DemoWalletModal`issa.
---
 
## 8. Tila ja data
 
Kaikki data elää Reactin tilassa ilman tietokantaa:
 
| Tila | Sijainti | Sisältö |
|---|---|---|
| `balance` | `App.tsx` | Jaettu saldo kaikille peleille |
| `wagers` | `GyreRoulette` | Aktiiviset panokset (Red, Green, Black) |
| `history` | `GyreRoulette` | 15 viimeisintä tulosta |
| `outcomes` | `GyreRoulette` | Kierroksen voittotiedot visuaalista palautetta varten |
| `LiveBetItem[]` | Crash/Hilo | Live-vetolista (`playing` / `won` / `lost`) |
| `UserBetItem[]` | `MyBetsHistory` | Omat vedot aikaleimoineen |
| `isModalOpen` | `RouletteGame` | Piilottaa 3D-kolikon modaalin ajaksi |
 
`useRef` säilyttää arvot, joiden muutos ei saa laukaista uudelleenrenderöintiä kesken animaation, ja `useState` hoitaa kaiken, minkä käyttäjän pitää nähdä.
 
**Vetohistorian lajittelu** (`LiveBetsHistory`): "All Bets" -välilehdellä käyttäjän oma veto on aina ylimpänä ja muut suurimmasta panoksesta pienimpään. "My Bets" näyttää uusimman ensin. Rivit värikoodataan tilan mukaan (vihreä voitto, punainen tappio, keltainen käynnissä), jotta tila näkyy yhdellä silmäyksellä. Omille vedoille tallennetaan aikaleima (`placedAt`), joka muotoillaan suomalaiseen muotoon (`fi-FI`).
 
---
 
## 9. Reunatapaukset ja kestävyys
 
- **Panosten validointi:** ei negatiivisia summia, tekstisyötteitä eikä saldon ylittäviä panoksia. Virheestä annetaan visuaalinen välähdys.
- **Tuplaklikkausten esto:** kun spin käynnistyy, panosnapit lukitaan eikä uutta arvontaa sallita kesken animaation.
- **Siivous:** Canvas-animaatiot ja `setInterval`-ajastimet pysäytetään `useEffect`-siivousfunktioissa, jotta muistivuotoja ei synny reitinvaihdoissa.
- **Responsiivisuus:** Tailwindin responsiiviset luokat järjestävät panosnapit tiiviiksi ruudukoksi puhelimessa ja leveäksi riviksi työpöydällä.
---
 
## 10. Projektin rakenne
 
```text
casino
├── .gitattributes
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package-lock.json
├── package.json
├── public
│   ├── favicon.svg
│   ├── icons.svg
│   ├── images
│   │   └── bg-controls.png
│   ├── models
│   │   └── model.glb               # 3D-kolikko/patsas (CoinCanvas)
│   └── sounds
│       ├── 0.wav                   # Nollavoiton ääni
│       ├── bet.wav
│       ├── card-flick.wav          # Hilo: kortin käännös
│       ├── done.wav
│       ├── drop.wav                # Plinko: pallon pudotus
│       ├── lose.wav
│       ├── rolling.wav             # Rulettipyörän surina
│       └── win.wav
├── README.md
├── src
│   ├── App.css                     # Kustomoidut CSS-animaatiot
│   ├── App.tsx                     # Sovelluskuori, reititys ja jaettu saldo
│   ├── assets
│   │   ├── 8f14b943-3c00-4e11-87b6-d7854db8bb83.png
│   │   ├── bg-controls.png
│   │   ├── bg2.png                 # Sovelluksen taustakuva
│   │   ├── btn-bg.png
│   │   ├── crash-bg.png
│   │   ├── plinko-bg.png
│   │   ├── plinko.png
│   │   └── project23.png
│   ├── components
│   │   ├── Chat.tsx                # Lobby-chat (desktop + mobiilimodaali)
│   │   ├── CoinCanvas.tsx          # 3D-kolikon renderöinti (react-three-fiber)
│   │   ├── CrashGame.tsx
│   │   ├── DemoWalletModal.tsx     # Demosaldon vastuuvapauslauseke
│   │   ├── GoldDust.tsx            # Kultahiukkasefekti (canvas)
│   │   ├── GyreRoulette.tsx        # Rulettipelin ydin ja pelimoottori
│   │   ├── Header.tsx              # Logo, saldo, talletus, profiili
│   │   ├── HiloGame.tsx
│   │   ├── HistoryCardTooltip.tsx  # Hilo-historian portaali-tooltip
│   │   ├── LightningCanvas.tsx     # Salamaefekti nollavoitolle
│   │   ├── LiveBetsHistory.tsx     # Live-vetolista (All / My)
│   │   ├── Model.tsx               # GLB-mallin lataaja (useGLTF)
│   │   ├── MyBetsHistory.tsx       # Oma vetohistoria
│   │   ├── PlinkoGame.tsx
│   │   ├── RouletteGame.tsx        # Rulettisivun kehys (efektit + kolikko)
│   │   ├── RulesModal.tsx          # Säännöt-ponnahdusikkuna
│   │   ├── SideBar.tsx             # Lobby-navigaatio (desktop + mobiili)
│   │   └── WelcomeModal.tsx        # Aloitusmodaali (disclaimer)
│   ├── crash
│   │   └── page.tsx
│   ├── data
│   │   └── mockData.ts             # Chatin mock-viestit
│   ├── hilo
│   │   └── page.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── plinko
│   │   └── page.tsx
│   └── roulette
│       └── page.tsx
├── state
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vercel.json
└── vite.config.ts
```
 
---
 
## 11. Jatkokehitys
 
- Yhtenäistä tuotenimi (Agora Play) kaikissa näkymissä, aloitusmodaalin otsikossa ja `sessionStorage`-avaimessa.
- Siirrä jaettu saldo Context- tai tilanhallintakirjastoon, kun pelejä tulee lisää.
- Lisää vastuullisen pelaamisen työkaluja: istuntokello, tappiorajan simulointi ja yhteenveto istunnon lopussa.
- Toteuta Duels, Dice, Towers ja Mines sivupalkin "Soon"-listalta.
---
 
## Lähteet
 
[1] MDN Web Docs — Crypto: getRandomValues() method (luettu 1.12.2026)
 
https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues
 
[2] Elliot, A. J. & Maier, M. A. — Color psychology: Effects of perceiving color on psychological functioning in humans. Annual Review of Psychology 65, 95–120 (3.1.2014)
 
https://pubmed.ncbi.nlm.nih.gov/23808916/
 
[3] Elliot, A. J. — Color and psychological functioning: a review of theoretical and empirical work. Frontiers in Psychology 6:368 (2.4.2015)
 
https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00368/full
 
[4] Clotfelter, C. T. & Cook, P. J. — The "Gambler's Fallacy" in Lottery Play. NBER Working Paper 3769 (1991)
 
https://nber.org/papers/w3769
 
[5] Owen, A. M. — The Monte Carlo fallacy. Medical Journal of Australia 195(7) (3.10.2011)
 
https://www.mja.com.au/journal/2011/195/7/monte-carlo-fallacy
 
[6] Clark, L., Lawrence, A. J., Astley-Jones, F. & Gray, N. — Gambling Near-Misses Enhance Motivation to Gamble and Recruit Win-Related Brain Circuitry. Neuron 61(3), 481–490 (12.2.2009)
 
https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737