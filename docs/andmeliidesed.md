# Andmeliidesed (seis 29.12.2026)

„Proovitud“ tähendab, et tegin päris päringu. „Otsing“ tähendab, et info pärineb ametliku lehe otsinguväljavõttest, lehte ennast ei avanud. „Kontrollimata“ tuleb enne otsustamist üle vaadata.

## Kasutusel

| Liides | Annab | Tingimused | Seis |
|---|---|---|---|
| [EMTA avaandmed](https://www.emta.ee/en/private-client/board-news-and-contacts/news-press-information-statistics/statistics-and-open-data) (CSV, 66 MB) | nimi, maakond ja vald, tegevusala, käive ja töötajad kvartalite kaupa | tasuta, lepinguta, uueneb kord kvartalis; uuendamine: `node scripts/update-emta.mjs` | proovitud, ehitatud (registrikoodiga eeltäitmine) |
| [Maa-ameti In-ADS](https://geoportaal.maaruum.ee/docs/aadress/In-ADS_kasutustingimused.pdf) | asukohast vald ja maakond | tasuta, lepinguta, kuni 3000 päringut 10 minutis, teenuse taset ei garanteerita | proovitud, ehitatud |

## Saadaval failina (lepingut pole vaja)

Sisselugemine pole veel ehitatud, sest faili veergusid pole ma näinud. Leht näitab automaatpäringule robotikontrolli.

| Allikas | Annab | Uueneb | Seis |
|---|---|---|---|
| [Äriregistri avaandmed](https://avaandmed.ariregister.rik.ee/en/downloading-open-data) (CSV) | nimi, registrikood, aadress; aruannete põhinäitajad (müügitulu, töötajad, bilanss, kasum) | kord kuus | otsing; litsents kontrollimata |

## Vajab lepingut

| Liides | Annab | Tingimused | Seis |
|---|---|---|---|
| [Äriregistri API](https://avaandmed.ariregister.rik.ee/en/open-data-api/introduction-api-services) | aruanded ja nende esitamine, müügitulu tegevusalade kaupa | leping RIK-iga; hind kontrollimata | otsing |

## Ei ole automaatselt saadaval või pole teada

| Vajadus | Seis | Lahendus praegu |
|---|---|---|
| Ettevõtte otsing nime järgi (äriregistri veebileht) | proovitud: robotikontroll | avaandmete fail või leping |
| Maja ehitusaasta, pindala, energiamärgis (ehitisregister) | proovitud: robotikontroll; avaliku API tingimused kontrollimata | ühistu sisestab ise |
| Maksuvõlg | ettevõtte kaupa päring on olemas, masinliides kontrollimata | klient kinnitab ise |
| Deklaratsioonide sisu | pole avalik | klient laeb faili üles |
| Pangaväljavõte | pangaliidese (PSD2) kasutamine eeldab tegevusluba: kontrollimata | klient laeb PDF-i üles (on olemas) |
| Toetustaotluse automaatne esitamine (e-toetus, e-PRIA) | avalikku liidest pole ma otsinud ega näinud | koostame mustandi, klient esitab ise |

## Muud vajalikud võtmed

- `ANTHROPIC_API_KEY`: dokumentide lugemine ja GitHubi toetuste kontroll. Kohalik võti puudub, GitHubi oma on vigane.
