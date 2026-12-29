import type { Metadata } from "next";
import { Brand } from "../components/Brand";
import Email from "../components/Email";
import Player from "../components/Player";
import { genres, schedule, weekUrl } from "../data/schedule";
import { contact, networks } from "../data/contact";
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

function SocialIcon({ name }: { name: string }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {name === "Instagram" ? <><rect x="4" y="4" width="16" height="16" rx="4" /><circle cx="12" cy="12" r="3.5" /><path d="M17 7.5h.1" /></>
        : name === "TikTok" ? <path d="M11 17a3 3 0 1 1-3-3h1V5h5q1 4 5 4v3q-3 0-5-2" />
        : <><path d="M6 17a7 7 0 1 1 3 2l-4 1z" /><path d="M10 9q-1 4 5 6l1-1" /></>}
    </svg>
  );
}

function Genres() {
  return (
    <section className="wrap" id="generos">
      <h2>Tres géneros que nadie junta. Nosotros sí.</h2>
      <div className="cards">
        {genres.map((genre, i) => <article key={genre.name}>
          <div className="number">0{i + 1}</div>
          <h3>{genre.name}</h3>
          <p>{genre.text}</p>
          <strong className="accent">{genre.hours}</strong>
        </article>)}
      </div>
    </section>
  );
}

function Schedule() {
  return (
    <section className="wrap" id="parrilla">
      <h2>Quién pincha y cuándo</h2>
      <ul>
        {schedule.map((show, i) => <li key={i}>
          <strong className="accent">{show.time}</strong>
          <div>{show.title}<small>{show.dj}</small></div>
          <span>{show.genre}</span>
        </li>)}
      </ul>
      <a className="week" href={weekUrl || undefined}>Ver semana completa →{!weekUrl && <span>[enlace]</span>}</a>
    </section>
  );
}

function Community() {
  return (
    <section className="wrap" id="comunidad">
      <h2>Que no se te escape ninguna sesión.</h2>
      <Email />
      <p>También por aquí</p>
      <div className="networks">
        {networks.map(item => <a key={item.name} href={item.url || undefined}>
          <SocialIcon name={item.name} />{item.name} <span>{item.label}</span>
        </a>)}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Brand footer />
        <div>
          <p>{contact.city}</p>
          <p>Booking · <a href={contact.bookingEmail ? "mailto:" + contact.bookingEmail : undefined}>{contact.bookingEmail || "[email de booking]"}</a></p>
          <a className="legal" href={contact.legalUrl || undefined}>Aviso legal</a>
          {!contact.legalUrl && <span> [enlace]</span>}
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <main id="inicio">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(station).replace(/</g, "\\u003c") }} />
      <Player />
      <Genres />
      <Schedule />
      <Community />
      <Footer />
    </main>
  );
}
