"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { session } from "../data/session";
import { Brand, Logo, Stamp } from "./Brand";

const stream = process.env.NEXT_PUBLIC_STREAM_URL;
const looping = !stream;
const source = stream || session.audio;
const listen = looping ? "Escuchar ahora" : "Escuchar en directo";
const nowPlaying = process.env.NEXT_PUBLIC_NOWPLAYING_URL;
const noSignal = looping ? "La sesión no carga ahora mismo. Prueba en un minuto." : "El directo no tiene señal ahora mismo.";
const noCount = "";
const fallback = {
  title: looping ? session.title : "Sesión en directo",
  dj: looping ? session.dj : "AKYYES.TV",
  listeners: noCount,
  next: looping ? session.next : "",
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
            ? [label(next.title, ""), label(next.time, "")].filter(Boolean).join(" · ")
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
      <path fill="currentColor" d={playing ? "M6 5h4v14H6zM15 5h4v14h-4z" : "M6 4l13 8-13 8z"} />
    </svg>
  );
}

type PlayerState = {
  info: typeof fallback;
  playing: boolean;
  loading: boolean;
  error: string;
  toggle: () => void;
  volume: number;
  changeVolume: (v: number) => void;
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
  const [volume, setVolume] = useState(1);
  function changeVolume(value: number) {
    if (!audio.current) return;
    audio.current.volume = value;
    audio.current.muted = value === 0;
    setVolume(value);
  }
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
    <PlayerContext value={{ info, playing, loading, error, toggle, volume, changeVolume }}>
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
          <span>by <Link href="/inaki-sanz">Iñaki Sanz</Link></span>
        </div>
        <nav aria-label="Secciones">
          <Link href="/#inicio">Radio</Link>
          <Link href="/#proyectores">Proyectores</Link>
          <Link href="/#diario">Diario de Iñaki</Link>
          <Link href="/#parrilla">Parrilla</Link>
        </nav>
        <button className="pill outline" onClick={toggle}>
          <Equalizer active={playing} />{playing ? "Pausar" : loading ? "Conectando…" : "Escuchar"}
        </button>
      </div>
      {error && <p className="signal" role="status">{error}</p>}
    </header>
  );
}

export function ListenButton() {
  const { playing, loading, toggle } = usePlayer();
  return <button className="pill" onClick={toggle}><Control playing={playing} />{playing ? "Pausar radio" : loading ? "Conectando…" : listen}</button>;
}

function Volume() {
  const { volume, changeVolume } = usePlayer();
  const previous = useRef(1);
  function mute() {
    if (volume) previous.current = volume;
    changeVolume(volume ? 0 : previous.current);
  }
  return <div className="volume">
    <button aria-label={volume ? "Silenciar" : "Activar sonido"} onClick={mute}>
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z" />
        <path d={volume ? "M16 9q3 3 0 6M19 6q6 6 0 12" : "M16 10l5 5m0-5-5 5"}/>
      </svg>
    </button>
    <input aria-label="Volumen" type="range" min="0" max="1" step=".01" value={volume} onChange={event => changeVolume(event.target.valueAsNumber)} />
  </div>;
}

function Deck() {
  const { info, playing, toggle } = usePlayer();
  return (
    <aside className="deck" aria-label="Reproductor">
      <div className="wrap">
        <div className="track">
          <div className={playing ? "disc spin" : "disc"}><Logo /></div>
          <div>
            <p className="kicker accent">{playing ? "Sonando ahora" : looping ? "Sesión de prueba" : "En directo"}</p>
            <h2>{info.title}</h2>
            <p>{info.dj}</p>
          </div>
        </div>
        <div className={playing ? "wave playing" : "wave"} aria-hidden="true">
          {Array.from({ length: 136 }, (_, n) =>
            <i key={n} style={{
              height: (7 + Math.round(88 * Math.abs(Math.sin(n * 21.78) * Math.cos(n * .123) * Math.sin(n * .36)))) + "%",
              animationDelay: -(n % 11) * .17 + "s",
            }} />)}
        </div>
        <span className="loop kicker">{looping ? "↻ En bucle" : "● En directo"}</span>
        <Volume />
        <button className="round" aria-label={playing ? "Pausar sesión" : "Reproducir sesión"} onClick={toggle}>
          <Control playing={playing} size={19} />
        </button>
      </div>
    </aside>
  );
}

export function Hero() {
  const { info } = usePlayer();
  return (
    <>
      <section className="hero" aria-labelledby="radio">
        <div className="wrap">
          <div className="kicker status"><span className="dot" />{looping ? "En pruebas" : "En directo"} <b>/</b> Radio online 24/7</div>
          <h1 id="radio">Techno.<br />Bachata.<br /><span className="accent">Rap melódico.</span></h1>
          <p className="intro">Tres ritmos, una sola cabina. La radio de <Link href="/inaki-sanz">Iñaki Sanz</Link>.</p>
          <div className="actions">
            <ListenButton />
            <a className="pill outline" href="#proyectores">
              <svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.5"/></svg>
              Ver proyectores
            </a>
          </div>
          {info.listeners !== noCount && <p>{info.listeners} oyentes conectados</p>}
          <Stamp />
        </div>
      </section>
      <Deck />
    </>
  );
}

export function Broadcast() {
  const { info } = usePlayer();
  return <div className="broadcast">
    <p className="kicker accent">{looping ? "Ahora · En bucle" : "Ahora · En directo"}</p>
    <h3>{info.title} · {info.dj}</h3>
    {info.next && <p>Después &nbsp; / &nbsp; {info.next}</p>}
    <ListenButton />
    {looping && <p className="credit">
      <a href={session.source} target="_blank" rel="noopener">«{session.title}», de {session.dj}</a> · {" "}
      <a href={session.licenseUrl} target="_blank" rel="noopener license">{session.license}</a>
    </p>}
  </div>;
}
