import Diary from "../components/Diary";
import Projectors from "../components/Projectors";
import type { Metadata } from "next";
import Footer from "../components/Footer";
import { Header, Hero, Broadcast } from "../components/Player";
import { genres, schedule, weekUrl } from "../data/schedule";
import { description, site, title } from "../data/site";

export const metadata: Metadata = {
  alternates: { canonical: site },
  openGraph: {
    url: site, title, description, type: "website", locale: "es_ES", siteName: "AKYYES.TV",
    images: [{ url: new URL("/akyyes-logo.webp", site), width: 790, height: 796, alt: "AKYYES.TV" }],
  },
};

const station = {
  "@context": "https://schema.org",
  "@type": "RadioStation",
  name: "AKYYES.TV",
  url: site.origin,
  genre: genres.map(item => item.name),
};

function Schedule() {
  return (
    <section className="wrap lineup" id="parrilla">
      <div>
        <h2>Parrilla</h2>
        <Broadcast />
        {schedule.length > 0 && <ul>
          {schedule.map(show => <li key={show.time + show.title}>
            <strong>{show.time}</strong> {show.title} · {show.dj} / {show.genre}
          </li>)}
        </ul>}
        {weekUrl && <a href={weekUrl}>Ver semana completa →</a>}
      </div>
      <div id="generos">
        {genres.map((genre, i) => <div key={genre.name}>
          <span className="kicker accent">0{i + 1}</span>
          <div><h3>{genre.name}</h3><p>{genre.text}</p></div>
        </div>)}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main id="inicio">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(station).replace(/</g, "\\u003c") }} />
      <Header />
      <Hero />
      <Projectors />
      <Diary />
      <Schedule />
      <Footer />
    </main>
  );
}
