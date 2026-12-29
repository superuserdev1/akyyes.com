"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { session } from "../data/session";
import { description } from "../data/site";
import { Brand, Logo } from "./Brand";

const stream = process.env.NEXT_PUBLIC_STREAM_URL;
const looping = !stream;
const source = stream || session.audio;
const listen = looping ? "Escuchar ahora" : "Escuchar en directo";
const nowPlaying = process.env.NEXT_PUBLIC_NOWPLAYING_URL;
const noSignal = looping ? "La sesión no carga ahora mismo. Prueba en un minuto." : "El directo no tiene señal ahora mismo.";
const noCount = "[Nº]";
const fallback = {
  title: looping ? session.title : "[Nombre de la sesión]",
  dj: looping ? session.dj : "[DJ residente]",
  listeners: noCount,
  next: looping ? session.next : "[sesión] · [hora]",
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

type PlayerState = {
  info: typeof fallback;
  playing: boolean;
  loading: boolean;
  error: string;
  toggle: () => void;
};

const PlayerContext = createContext<PlayerState | null>(null);

function usePlayer() {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("El reproductor necesita PlayerProvider.");
  return player;
}

// Lives in the root layout so the radio keeps playing between pages.
export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const info = useNowPlaying();
  const play = useCallback(async () => {
    if (!audio.current) return;
    setError("");
    setLoading(true);
    try {
      await audio.current.play();
    } catch (reason) {
      setLoading(false);
      if (!(reason instanceof DOMException && reason.name === "AbortError")) setError(noSignal);
    }
  }, []);
  const pause = useCallback(() => audio.current?.pause(), []);
  const toggle = () => { if (audio.current?.paused) void play(); else pause(); };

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
    <PlayerContext value={{ info, playing, loading, error, toggle }}>
      <audio ref={audio} src={source} loop={looping} preload="none"
        onPlaying={() => { setError(""); setLoading(false); setPlaying(true); }}
        onPause={() => { setLoading(false); setPlaying(false); }} onEnded={() => setPlaying(false)}
        onError={() => { setLoading(false); setPlaying(false); setError(noSignal); }} />
      {children}
      {playing && <div className="mini">
        <div className="wrap">
          <Equalizer active />
          <p>{info.title} <span>· {info.dj}</span></p>
          <button className="pill" onClick={pause}>Pausa</button>
        </div>
      </div>}
    </PlayerContext>
  );
}

export function Header() {
  const { playing, loading, error, toggle } = usePlayer();
  return (
    <header>
      <div className="wrap bar">
        <div className="signature">
          <Brand />
          <p className="byline">by <Link href="/inaki-sanz">Iñaki Sanz</Link></p>
        </div>
        <nav aria-label="Secciones">
          <Link href="/#generos">Géneros</Link>
          <Link href="/#parrilla">Parrilla</Link>
          <Link href="/#comunidad">Comunidad</Link>
        </nav>
        <p className="house">La emisora que siempre suena en{" "}
          <a href="https://chillen.casa" target="_blank" rel="noopener">
            <img src="/chillen-casa.svg" alt="chillen.casa" width="116" height="28" />
          </a>
        </p>
        <button className={playing ? "pill live" : "pill"} onClick={toggle} aria-label={playing ? "Pausar la radio" : loading ? "Conectando" : "Escuchar"}>
          {playing ? <><span className="dot" />{looping ? "Sonando" : "En directo"}</> : loading ? "Conectando…" : <><Control playing={false} />Escuchar</>}
        </button>
      </div>
      {error && <p className="signal" role="status">{error}</p>}
    </header>
  );
}

export function ListenButton() {
  const { playing, loading, toggle } = usePlayer();
  return <button className="pill" onClick={toggle}><Control playing={playing} />{playing ? "Pausar" : loading ? "Conectando…" : listen}</button>;
}

export function Hero() {
  const { info, playing, toggle } = usePlayer();
  return (
    <section className="wrap hero" aria-labelledby="radio">
      <div>
        <div className="badge"><span className="dot" />{looping ? "En pruebas" : "En directo"} <span>·</span><span>24/7</span></div>
        <h1 id="radio">Techno.<br />Bachata.<br /><span className="accent">Rap melódico.</span></h1>
        <p className="intro">{description}</p>
        <div className="actions">
          <ListenButton />
          <a className="pill outline" href="#comunidad">Únete a la comunidad</a>
        </div>
        <p className="listeners">{info.listeners !== noCount && <><span>{info.listeners}</span> oyentes conectados ahora · </>}Sin registro · Gratis</p>
      </div>
      <aside className="player" aria-label="Reproductor">
        <div className="art"><Logo /></div>
        <div className="details">
          <p className="kicker accent">Sonando ahora</p>
          <h2>{info.title}</h2>
          <p className="dj">{info.dj}</p>
          <div className="controls">
            <Equalizer active={playing} />
            <button className="pill round" aria-label={playing ? "Pausar" : listen} onClick={toggle}><Control size={22} playing={playing} /></button>
          </div>
          <div className="kicker onair"><span className="dot" />{looping ? "En bucle" : "LIVE"}</div>
          <div className="progress" aria-hidden="true" />
          <p className="next">Siguiente: <span>{info.next}</span></p>
          {looping && <p className="credit">
            <a href={session.source} target="_blank" rel="noopener">«{session.title}», de {session.dj}</a>, con licencia{" "}
            <a href={session.licenseUrl} target="_blank" rel="noopener license">{session.license}</a>
          </p>}
        </div>
      </aside>
    </section>
  );
}
