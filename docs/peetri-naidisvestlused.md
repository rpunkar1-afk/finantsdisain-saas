# Peetri näidisvestlused

Koostatud skriptiga `scripts/chat/conversations.mjs` päris vestlusloogikaga. Ettevõtted ja arvud on väljamõeldud.

## 1. Väike ettevõte

**Peeter:** Millega saan aidata?  
_Nupud: Ettevõtte rahastus · Korteriühistu remont · Otsin toetust · Ma ei tea veel_

**Kasutaja:** Mul on väike OÜ ja tahan laenu

**Peeter:** Kas ettevõttel on praegu maksuvõlg?  
_Nupud: Jah, on · Ei ole_

**Kasutaja:** Ei ole

**Peeter:** Kui vana ettevõte on?  
_Nupud: Kuni 6 kuud · 6–12 kuud · 1–3 aastat · Üle 3 aasta_

**Kasutaja:** 1–3 aastat

**Peeter:** Kuidas on käive viimastel kuudel käitunud?  
_Nupud: Ühtlane ja kasvab · Ühtlane, ei kasva · Kõigub mõõdukalt · Kõigub palju ja väheneb_

**Kasutaja:** kasvab

**Peeter:** Kas raamatupidamine on korras ja arved makstud õigel ajal?  
_Nupud: Korras, viiviseid pole · Korras, väikesed viivised · Ebaühtlane, viiviseid pole · Ebaühtlane, viivistega_

**Kasutaja:** Korras, viiviseid pole

**Peeter:** Mitu korda katab vaba raha laenumaksed (DSCR)?  
_Nupud: Ma ei tea, arvutame_

**Kasutaja:** 1,4

**Peeter:** Mitu protsenti kuludest on püsikulud?  
_Nupud: Ma ei tea, arvutame_

**Kasutaja:** 40

**Tulemus: Sinu eelhinnang on valmis** · skoor 85/100, madal risk

See on Finantsdisaini enda hinnang, mitte panga otsus.

- Sinu DSCR on vahemikus 1.4 - 1.6. Täispunktid saab alates 1,6: suurenda rahavoogu või vähenda laenumakseid.
- Praegune kulustruktuur: "40 - 60%". Vähenda püsikulude osakaalu, et jõuda järgmisse läveni.

Kogutud: Teema: Ettevõtte rahastus; Maksuvõlg: Ei ole; Vanus: 1–3 aastat; Käive: Ühtlane ja kasvab; Arved ja raamatupidamine: Korras, viiviseid pole; DSCR: 1,4 korda; Püsikulude osakaal: 40 %

## 2. Maksuvõlaga ettevõte

**Peeter:** Millega saan aidata?  
_Nupud: Ettevõtte rahastus · Korteriühistu remont · Otsin toetust · Ma ei tea veel_

**Kasutaja:** Ettevõtte rahastus

**Peeter:** Kas ettevõttel on praegu maksuvõlg?  
_Nupud: Jah, on · Ei ole_

**Kasutaja:** jah

**Peeter:** Kui suur see võlg on?

**Kasutaja:** 2 500

**Peeter:** Kui vana ettevõte on?  
_Nupud: Kuni 6 kuud · 6–12 kuud · 1–3 aastat · Üle 3 aasta_

**Kasutaja:** Üle 3 aasta

**Peeter:** Kuidas on käive viimastel kuudel käitunud?  
_Nupud: Ühtlane ja kasvab · Ühtlane, ei kasva · Kõigub mõõdukalt · Kõigub palju ja väheneb_

**Kasutaja:** kõigub mõõdukalt

**Peeter:** Kas raamatupidamine on korras ja arved makstud õigel ajal?  
_Nupud: Korras, viiviseid pole · Korras, väikesed viivised · Ebaühtlane, viiviseid pole · Ebaühtlane, viivistega_

**Kasutaja:** Korras, väikesed viivised

**Peeter:** Mitu korda katab vaba raha laenumaksed (DSCR)?  
_Nupud: Ma ei tea, arvutame_

**Kasutaja:** ma ei tea

**Peeter:** Kui palju raha jääb aastas laenumakseteks?

**Kasutaja:** 12 tuhat

**Peeter:** Kui suured on laenu- ja liisingumaksed aastas?

**Kasutaja:** 10000

**Peeter:** Mitu protsenti kuludest on püsikulud?  
_Nupud: Ma ei tea, arvutame_

**Kasutaja:** ei tea

**Peeter:** Kui suured on püsikulud kuus?

**Kasutaja:** 1500

**Peeter:** Kui suured on kõik kulud kokku kuus?

**Kasutaja:** 5000

**Tulemus: Alusta maksuvõlast** · skoor 52/100, keskmine risk

Küsi Maksu- ja Tolliametilt, kas võlga saab ajatada. Laenu- ja toetuseandjad kontrollivad maksuvõlga.

- Maksuvõlg on 1000 EUR või rohkem. Lepi Maksu- ja Tolliametiga kokku maksegraafik ja tasu võlg täielikult enne taotluse esitamist — see on enamikul laenuandjatel eliminatsioonikriteerium.
- Sinu DSCR on vahemikus 1.2 - 1.4. Täispunktid saab alates 1,6: suurenda rahavoogu või vähenda laenumakseid.
- Praegune raamatupidamise kvaliteet: "Järjepidev, väiksed viivised". Paranda järjepidevust või tasu viivised.

Kogutud: Teema: Ettevõtte rahastus; Maksuvõlg: Jah, on; Maksuvõla summa: 2500 €; Vanus: Üle 3 aasta; Käive: Kõigub mõõdukalt; Arved ja raamatupidamine: Korras, väikesed viivised; DSCR: ei tea; Vaba raha aastas: 12 000 €; Laenumaksed aastas: 10 000 €; Püsikulude osakaal: ei tea; Püsikulud kuus: 1500 €; Kõik kulud kuus: 5000 €

## 3. KÜ renoveerimine

**Peeter:** Millega saan aidata?  
_Nupud: Ettevõtte rahastus · Korteriühistu remont · Otsin toetust · Ma ei tea veel_

**Kasutaja:** meie ühistu katus vajab remonti

**Peeter:** Kas üldkoosolek on remondi või laenu otsustanud?  
_Nupud: Jah, vähemalt 2/3 poolt · Jah, üle poole poolt · Otsust veel pole_

**Kasutaja:** jah, üle poole

**Peeter:** Mitu protsenti majanduskuludest on liikmetel võlgu?  
_Nupud: Ma ei tea_

**Kasutaja:** 4%

**Peeter:** Kui suur on hooldusfondi kate kuus eurodes ruutmeetri kohta?  
_Nupud: Ma ei tea_

**Kasutaja:** 0,8

**Peeter:** Mis energiaklass on majal?  
_Nupud: A · B · C · D · E · F · G · Märgist pole_

**Kasutaja:** E

**Peeter:** Kas tehniline konsultant on kaasatud?  
_Nupud: Jah · Ei_

**Kasutaja:** ei

**Tulemus: Olulisi takistusi ei leitud** · skoor 65/100, keskmine risk

See on eelhinnang. Otsuse teeb pank või toetuse andja.

- Kontrolli, kas laenuandja nõuab 2/3 häälteenamust, ja vajadusel kutsu kokku uus üldkoosolek.
- Kaasa tehniline konsultant projekti ettevalmistamiseks ja eelarve koostamiseks.
- Kaalu hooldusfondi sissemaksete suurendamist üle 1.0 EUR/m² kuus taseme, tugevamaks taotluseks.
- Pane kokku dokumendid: üldkoosoleku protokoll, hooldusfondi väljavõte, energiamärgis ja tehniline kirjeldus. Küsi pangalt laenutingimused ja vaata toetuste lehelt, kas mõni voor on avatud.

Kogutud: Teema: Korteriühistu remont; Üldkoosoleku otsus: Jah, üle poole poolt; Liikmete võlad: 4 %; Hooldusfondi kate: 0,8 €/m² kuus; Energiamärgis: E; Tehniline konsultant: Ei

## 4. Toetuse otsija

**Peeter:** Millega saan aidata?  
_Nupud: Ettevõtte rahastus · Korteriühistu remont · Otsin toetust · Ma ei tea veel_

**Kasutaja:** otsin toetust

**Peeter:** Kellele toetust otsid?  
_Nupud: Ettevõttele · Korteriühistule_

**Kasutaja:** ettevõttele

**Tulemus: 4 programmi vaatamiseks**

Kontrolli tingimused ja tähtajad ametlikult lehelt enne, kui midagi planeerid.

- Starditoetus (EIS): vajab kontrolli
- Ettevõtja teadus- ja arendustöötaja toetus (EIS): peagi
- Kagu-Eesti ettevõtluse arengutoetuse andmine (2021-2027) (RTK): vajab kontrolli
- Tööstussümbioosi lahenduste rakendamine (KIK): avatud

Kogutud: Teema: Otsin toetust; Toetuse taotleja: Ettevõttele

## 5. Segane kasutaja

**Peeter:** Millega saan aidata?  
_Nupud: Ettevõtte rahastus · Korteriühistu remont · Otsin toetust · Ma ei tea veel_

**Kasutaja:** eee ma ei tea

**Peeter:** Kelle asjaga on tegu?  
_Nupud: Ettevõtte · Korteriühistu · Mul on alles idee_

**Kasutaja:** mis mõttes

**Peeter:** Ma ei saanud sellest aru. Vali palun üks nupp.

**Peeter:** Kelle asjaga on tegu?  
_Nupud: Ettevõtte · Korteriühistu · Mul on alles idee_

**Kasutaja:** meil on firma

**Peeter:** Mis on praegu kõige suurem mure?  
_Nupud: Raha saab otsa · Vaja on investeerida · Maksuvõlg_

**Kasutaja:** raha on otsas

**Peeter:** Kas ettevõttel on praegu maksuvõlg?  
_Nupud: Jah, on · Ei ole_

**Kasutaja:** ei

**Peeter:** Kui vana ettevõte on?  
_Nupud: Kuni 6 kuud · 6–12 kuud · 1–3 aastat · Üle 3 aasta_

**Kasutaja:** 1–3 aastat

**Peeter:** Kuidas on käive viimastel kuudel käitunud?  
_Nupud: Ühtlane ja kasvab · Ühtlane, ei kasva · Kõigub mõõdukalt · Kõigub palju ja väheneb_

**Kasutaja:** nii ja naa

**Peeter:** Ma ei saanud sellest aru. Vali palun üks nupp.

**Peeter:** Kuidas on käive viimastel kuudel käitunud?  
_Nupud: Ühtlane ja kasvab · Ühtlane, ei kasva · Kõigub mõõdukalt · Kõigub palju ja väheneb_

**Kasutaja:** Kõigub palju ja väheneb

**Peeter:** Kas raamatupidamine on korras ja arved makstud õigel ajal?  
_Nupud: Korras, viiviseid pole · Korras, väikesed viivised · Ebaühtlane, viiviseid pole · Ebaühtlane, viivistega_

**Kasutaja:** Ebaühtlane, viivistega

**Peeter:** Mitu korda katab vaba raha laenumaksed (DSCR)?  
_Nupud: Ma ei tea, arvutame_

**Kasutaja:** umbes palju

**Peeter:** Kirjuta üks arv, näiteks 1,4 või 45 000.

**Peeter:** Mitu korda katab vaba raha laenumaksed (DSCR)?  
_Nupud: Ma ei tea, arvutame_

**Kasutaja:** 1 või 2

**Peeter:** Kirjuta üks arv, näiteks 1,4 või 45 000.

**Peeter:** Mitu korda katab vaba raha laenumaksed (DSCR)?  
_Nupud: Ma ei tea, arvutame_

**Kasutaja:** 0,9

**Peeter:** Mitu protsenti kuludest on püsikulud?  
_Nupud: Ma ei tea, arvutame_

**Kasutaja:** 70

*(Kasutaja vajutab „Muuda“ vastuse „Maksuvõlg“ juures.)*

**Peeter:** Kas ettevõttel on praegu maksuvõlg?  
_Nupud: Jah, on · Ei ole_

**Kasutaja:** jah

**Peeter:** Kui suur see võlg on?

**Kasutaja:** 800

**Tulemus: Alusta maksuvõlast** · skoor 20/100, kõrge risk

Küsi Maksu- ja Tolliametilt, kas võlga saab ajatada. Laenu- ja toetuseandjad kontrollivad maksuvõlga.

- DSCR on alla 1.2 — kriitiline tase. Suurenda rahavoogu (lisamüük, hinnatõus) või vähenda lühiajalisi kohustusi enne laenutaotlust.
- Raamatupidamine on ebajärjepidev ja sisaldab viiviseid. Tee raamatupidamise kandeid iga kuu ja tasu kõik viivised enne taotlust.
- Käibe volatiilsus on kõrge ja trend langev. Selgita pangale kirjalikult hooajalisuse põhjused ja koosta tegevuskava tulubaasi stabiliseerimiseks.

Kogutud: Teema: Ma ei tea veel; Kelle asi: Ettevõtte; Peamine mure: Raha saab otsa; Maksuvõlg: Jah, on; Maksuvõla summa: 800 €; Vanus: 1–3 aastat; Käive: Kõigub palju ja väheneb; Arved ja raamatupidamine: Ebaühtlane, viivistega; DSCR: 0,9 korda; Püsikulude osakaal: 70 %
