"use client";

import Link from "next/link";
import { useState } from "react";
import { diary } from "../data/diary";

export default function Diary() {
  const [page, setPage] = useState(0);
  const entry = diary[page];
  return (
    <section id="diario" aria-labelledby="diary-title">
      <div className="wrap notebook">
        <div className="photo">
          <img loading="lazy" src="/cocina.webp" width="840" height="840" alt="Auriculares y una radio en la mesa de la cocina, de madrugada" />
          <span>AKYYES.TV &nbsp; / &nbsp; ARCHIVO DE CABINA</span>
        </div>
        <div>
          <p className="kicker">Cuaderno de ficción &nbsp; / &nbsp; <Link href="/inaki-sanz">Conoce a Iñaki ↗</Link></p>
          <h2 id="diary-title">Diario de Iñaki</h2>
          <div className="entries" role="group" aria-label="Elegir relato">
            {diary.map((item, index) =>
              <button key={item.number} aria-pressed={page === index} onClick={() => setPage(index)}
                aria-label={`Entrada ${item.number}. ${item.title}`}>Nº {item.number}</button>)}
          </div>
          <article aria-live="polite" aria-atomic="true">
            <h3>{entry.title}</h3>
            {entry.text.map((paragraph, index) => <p key={paragraph}>
              {index === 0 && <strong>{entry.time} &nbsp;—&nbsp; </strong>}{paragraph}
            </p>)}
          </article>
        </div>
      </div>
    </section>
  );
}
