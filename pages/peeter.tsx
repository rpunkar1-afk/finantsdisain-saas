import Head from "next/head";
import PeeterChat from "../components/PeeterChat";

export default function PeeterPage() {
  return (
    <div className="page-wide">
      <Head>
        <title>Vestlus Peetriga – Finantsdisain</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <h1>Vestlus Peetriga</h1>
      <p className="text-soft">
        Üks küsimus korraga. Küsimused on kindlaks määratud ja vastused jäävad sinu brauserisse.
      </p>
      <PeeterChat />
    </div>
  );
}
