"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { description } from "../data/site";
import { Brand, Logo } from "./Brand";

const stream = process.env.NEXT_PUBLIC_STREAM_URL;
const nowPlaying = process.env.NEXT_PUBLIC_NOWPLAYING_URL;
const noSignal = "El directo todavía no tiene señal.";
const fallback = {
  title: "[Nombre de la sesión]",
  dj: "[DJ residente]",
  listeners: "[Nº]",
  next: "[sesión] · [hora]",
};

function label(value: unknown, placeholder: string) {
  return typeof value === "string" && value.trim() ? value.trim() : placeholder;
}

function useNowPlaying() {
  const [info, setInfo] = useState(fallback);
  useEffect(() => {
    const url = nowPlaying;
    if (!url) return;
    let controller: AbortController;
    async function refresh(endpoint: string) {
      controller?.abort();
      const request = controller = new AbortController();
      try {
        const response = await fetch(endpoint, { signal: request.signal, cache: "no-store", credentials: "omit" });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (request.signal.aborted) return;
        const next = data.next;
        setInfo({
          title: label(data.title, fallback.title),
          dj: label(data.dj, fallback.dj),
          listeners: Number.isSafeInteger(data.listeners) && data.listeners >= 0
            ? String(data.listeners) : label(data.listeners, fallback.listeners),
          next: next && typeof next === "object"
            ? label(next.title, "[sesión]") + " · " + label(next.time, "[hora]")
            : label(next, fallback.next),
        });
      } catch {
        if (!request.signal.aborted) setInfo(fallback);
      }
    }
    void refresh(url);
    const timer = setInterval(() => void refresh(url), 15000);
    return () => { clearInterval(timer); controller.abort(); };
  }, []);
  return info;
}

function Equalizer({ active }: { active: boolean }) {
  return <span aria-hidden="true" className={active ? "eq playing" : "eq"}><i /><i /><i /><i /><i /></span>;
}

function Control({ playing, size = 16 }: { playing: boolean; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      <path d={playing ? "M8 5v14M16 5v14" : "M8 5l11 7-11 7z"} />
    </svg>
  );
}

export default function Player() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const info = useNowPlaying();
  const play = useCallback(async () => {
    if (!stream || !audio.current) return setError(noSignal);
    setError("");
    try {
      await audio.current.play();
    } catch (reason) {
      if (!(reason instanceof DOMException && reason.name === "AbortError")) setError(noSignal);
    }
  }, []);
  const pause = useCallback(() => audio.current?.pause(), []);
  const toggle = () => audio.current?.paused ? play() : pause();
  const action = playing ? "Pausar" : "Escuchar en directo";

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    session.setActionHandler("play", play);
    session.setActionHandler("pause", pause);
    return () => {
      session.setActionHandler("play", null);
      session.setActionHandler("pause", null);
    };
  }, [play, pause]);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !("MediaMetadata" in window)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: info.title, artist: info.dj, album: "AKYYES.TV",
      artwork: [{ src: "/akyyes-logo.webp", type: "image/webp" }],
    });
  }, [info.title, info.dj]);

  return (
    <>
      <audio ref={audio} src={stream || undefined} preload="none"
        onPlaying={() => { setError(""); setPlaying(true); }}
        onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onError={() => { setPlaying(false); setError(noSignal); }} />
      <header>
        <div className="wrap bar">
          <div className="signature">
            <Brand />
            <p className="byline">By <span>Iñaki Sanz</span></p>
          </div>
          <nav aria-label="Secciones">
            <a href="#generos">Géneros</a>
            <a href="#parrilla">Parrilla</a>
            <a href="#comunidad">Comunidad</a>
          </nav>
          <p className="house">La emisora que siempre suena en{" "}
            <a href="https://chillen.casa" target="_blank" rel="noopener">
              <img src="/chillen-casa.svg" alt="chillen.casa" width="116" height="28" />
            </a>
          </p>
          <button className={playing ? "pill live" : "pill"} onClick={toggle} aria-label={playing ? "Pausar el directo" : "Escuchar"}>
            {playing ? <><span className="dot" />En directo</> : <><Control playing={false} />Escuchar</>}
          </button>
        </div>
        {error && <p className="signal" role="status">{error}</p>}
      </header>
      <section className="wrap hero" aria-labelledby="radio">
        <div>
          <div className="badge"><span className="dot" />En directo <span>·</span><span>24/7</span></div>
          <h1 id="radio">Techno.<br />Bachata.<br /><span className="accent">Rap melódico.</span></h1>
          <p className="intro">{description}</p>
          <div className="actions">
            <button className="pill" onClick={toggle}><Control playing={playing} />{action}</button>
            <a className="pill outline" href="#comunidad">Únete a la comunidad</a>
          </div>
          <p className="listeners"><span>{info.listeners}</span> oyentes conectados ahora · Sin registro · Gratis</p>
        </div>
        <aside className="player" aria-label="Reproductor">
          <div className="art"><Logo /></div>
          <div className="details">
            <p className="kicker accent">Sonando ahora</p>
            <h2>{info.title}</h2>
            <p className="dj">{info.dj}</p>
            <div className="controls">
              <Equalizer active={playing} />
              <button className="pill round" aria-label={action} onClick={toggle}><Control size={22} playing={playing} /></button>
            </div>
            <div className="kicker onair"><span className="dot" />LIVE</div>
            <div className="progress" aria-hidden="true" />
            <p className="next">Siguiente: <span>{info.next}</span></p>
          </div>
        </aside>
      </section>
      {playing && <div className="mini">
        <div className="wrap">
          <Equalizer active />
          <p>{info.title} <span>· {info.dj}</span></p>
          <button className="pill" onClick={pause}>Pausa</button>
        </div>
      </div>}
    </>
  );
}
