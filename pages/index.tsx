import Head from "next/head";
import Link from "next/link";

const WHO = [
  { href: "/vke", title: "Väikeettevõte", text: "Kontrolli laenuvalmidust ja saa raport koos tegevuskavaga." },
  { href: "/ky", title: "Korteriühistu", text: "Vaata, mis on remondilaenu või toetuse taotlusest puudu." },
  { href: "/grants", title: "Toetuse otsija", text: "Vaata toetusprogramme koos ametliku allikaga." },
];

export default function Home() {
  return (
    <div className="page-wide">
      <Head>
        <title>Finantsdisain – pane paberid korda enne panka minekut</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <section className="home-hero">
        <div>
          <h1>Enne kui lähed panka, pane paberid korda.</h1>
          <p className="lead">Lisa oma andmed. Saad skoori, näed, mis on nõrk, ja mida teha järgmisena.</p>
          <Link href="/vke" className="button">
            Alusta hindamist
          </Link>
          <p className="text-soft">Laenuotsuse teeb alati pank.</p>
        </div>
        <aside className="sheet" aria-label="Näidistoimik">
          <span className="stamp">NÄIDIS</span>
          <h2>Näide OÜ · finantsvalmidus</h2>
          <dl className="rows">
            <div><dt>Maksuvõlg</dt><dd>puudub</dd></div>
            <div><dt>Ettevõtte vanus</dt><dd>1–3 aastat</dd></div>
            <div><dt>Pangaväljavõte</dt><dd>lisamata</dd></div>
            <div><dt>Järgmine samm</dt><dd>laadi väljavõte</dd></div>
          </dl>
        </aside>
      </section>
      <ul className="who">
        {WHO.map((w) => (
          <li key={w.href}>
            <Link href={w.href}>
              <strong>{w.title}</strong>
              <span>{w.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
