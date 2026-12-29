import type { Metadata } from "next";
import Link from "next/link";
import Footer from "../../components/Footer";
import { Header, ListenButton } from "../../components/Player";

const title = "Iñaki Sanz — AKYYES.TV";
const description = "La historia figurada de Iñaki Sanz y de cómo el techno, la bachata y el rap melódico acabaron en la misma sesión.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/inaki-sanz" },
  openGraph: {
    url: "/inaki-sanz", title, description, type: "article", locale: "es_ES", siteName: "AKYYES.TV",
    images: [{ url: "/akyyes-logo.webp", width: 790, height: 796, alt: "AKYYES.TV" }],
  },
};

export default function InakiSanz() {
  return (
    <main id="inicio">
      <Header />
      <div className="wrap bio">
        <p className="label">Biografía figurada</p>
        <h1>Iñaki Sanz</h1>
        <p className="lead">Tres músicas que no se hablaban y un tipo en medio haciendo las presentaciones.</p>

        <section>
          <h2>Una pared muy fina</h2>
          <p>Iñaki tenía dos platos, una mesa de segunda mano y una pared muy fina. Al otro lado vivía una vecina que cada noche, a las once, ponía bachata mientras recogía la cocina. Abajo, en el portal, un chaval ensayaba rimas sobre una base triste que salía del móvil. Y él, en medio, intentaba cuadrar un disco de techno.</p>
          <p>Una noche se le fue la mano con el volumen y se quedó quieto, esperando la bronca. No llegó. La vecina subió su guitarra, el chaval levantó la voz y, durante unos segundos, los tres sonaron juntos. El bombo sostenía, la guitarra contestaba y la voz contaba lo que pasaba entre los dos.</p>
          <p>No lo había mezclado él. Solo fue el primero en darse cuenta.</p>
          <p>A la noche siguiente lo intentó a propósito y le salió fatal. A la décima, la vecina llamó a la puerta para pedirle que lo repitiera.</p>
        </section>

        <section>
          <h2>Un día entero, tres pulsos</h2>
          <p>Con el tiempo se mudó de aquella casa, pero la mezcla se fue con él. Hoy cada estilo le marca una parte del día.</p>
          <h3>Techno, para arrancar</h3>
          <p>Es su mañana. Café, auriculares y un bombo que no pregunta qué tal has dormido. Le pone orden a lo que viene y le recuerda que casi todo se arregla sin perder el paso.</p>
          <h3>Bachata, para quedarse</h3>
          <p>Llega por la tarde, cuando afloja el ritmo. Es la mesa larga, la llamada que tenía pendiente y bailar en la cocina aunque se enfríe la cena. Le enseñó que acercarse también tiene su compás.</p>
          <h3>Rap melódico, para decirlo</h3>
          <p>Es de noche, cuando ya no hay que quedar bien con nadie. Una voz suelta en tres frases lo que él llevaba todo el día sin saber explicar.</p>
        </section>

        <p className="end">Por eso no elige. Un día entero necesita algo que empuje, algo que abrace y alguien que lo cuente. AKYYES.TV es ese día puesto en antena.</p>

        <div className="actions">
          <ListenButton />
          <Link className="pill outline" href="/#diario">Leer el diario</Link>
          <Link className="pill outline" href="/">Volver a la radio</Link>
        </div>
        <p className="note">Esta historia es figurada. Se inspira en la música que pincha Iñaki, no en hechos reales.</p>
      </div>
      <Footer />
    </main>
  );
}
