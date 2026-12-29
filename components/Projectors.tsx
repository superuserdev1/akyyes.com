"use client";

import { useEffect, useRef, useState } from "react";
import { ListenButton } from "./Player";

const scenes = [
  { title: "Relieve", genre: "Techno", color: "#ccff36", bg: "#101807" },
  { title: "Órbita", genre: "Bachata", color: "#ff603d", bg: "#280b0a" },
  { title: "Nebulosa", genre: "Rap melódico", color: "#bf9aff", bg: "#190e2d" },
];

const { sin, cos, PI } = Math;
function draw(ctx: CanvasRenderingContext2D, id: number, t: number, x: number, y: number) {
  const { width, height } = ctx.canvas;
  const scale = height > width ? width / 470 : Math.min(width / 600, height / 350);
  const scene = scenes[id];
  ctx.fillStyle = scene.bg;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width * (.5 + x * .12), height * (.5 + y * .14));
  ctx.scale(scale, scale);
  ctx.fillStyle = ctx.strokeStyle = scene.color;
  if (id === 0) {
    // Layer solid ridges from back to front, hiding the lines behind each crest.
    ctx.beginPath();
    ctx.arc(50, -65, 69, 0, 2 * PI);
    ctx.fill();
    ctx.fillStyle = scene.bg;
    ctx.lineWidth = 1.65;
    for (let row = 0; row < 53; row++) {
      ctx.beginPath();
      const p = row * .093;
      for (let u = -720; u <= 720; u += 4) {
        const a = u * .016 + t + p;
        const ridge = 47 * sin(a) + 35 * cos(.024 * u - p - t * .45) + 12 * sin(3 * a + p);
        ctx.lineTo(u, 5 + row * 5 + ridge + 24 * cos(u * .009 + p));
      }
      ctx.lineTo(720, 600);
      ctx.lineTo(-720, 600);
      ctx.fill();
      ctx.stroke();
    }
  } else if (id === 1) {
    ctx.rotate(.55 + t * .22);
    ctx.lineWidth = 2.5;
    for (let n = 0; n < 110; n++) {
      const a = n * PI / 55;
      ctx.beginPath();
      ctx.ellipse(135 * cos(a), 86 * sin(a), 90 + 28 * cos(t + 3 * a),
        48 + 14 * sin(a * 2 - t), a + t * .6, 0, 2 * PI);
      ctx.stroke();
    }
  } else {
    ctx.rotate(t * .16 - .25);
    for (let arm = 0; arm < 44; arm++) {
      const phase = arm * PI / 22;
      ctx.beginPath();
      for (let n = 0; n < 90; n++) {
        const a = phase + n * .043 + .36 * sin(t + phase * 3);
        const r = 28 + n * 3.45;
        const u = r * cos(a);
        const v = r * .64 * sin(a) + 28 * sin(t + a * 4 + n * .095);
        const size = 1.8 + 1.5 * cos(a * 3 - t + n * .13);
        ctx.moveTo(u + size, v);
        ctx.arc(u, v, size, 0, 2 * PI);
      }
      ctx.fill();
    }
  }
  ctx.restore();
}

function Visual({ id, speed = 0 }: { id: number; speed?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const point = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext("2d");
    if (!node || !ctx) return;
    let frame = 0;
    let last = performance.now();
    const paint = () => {
      draw(ctx, id, elapsed.current, point.current.x, point.current.y);
    };
    function tick(now: number) {
      if (now - last >= 32) {
        elapsed.current += Math.min(80, now - last) * .00065 * speed;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio, 1920 / Math.max(node.clientWidth, node.clientHeight));
      node.width = Math.round(node.clientWidth * dpr);
      node.height = Math.round(node.clientHeight * dpr);
      paint();
    });
    observer.observe(node);
    if (speed) frame = requestAnimationFrame(tick);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [id, speed]);
  return <canvas aria-hidden="true" ref={canvas} onPointerMove={event => {
    if (!speed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    point.current = { x: 2 * (event.clientX - rect.left) / rect.width - 1, y: 2 * (event.clientY - rect.top) / rect.height - 1 };
  }} />;
}

export default function Projectors() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, select] = useState<number | null>(null);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  function open(id: number) {
    setPaused(matchMedia("(prefers-reduced-motion: reduce)").matches);
    select(id);
    dialog.current?.showModal();
  }
  return (
    <section className="wrap lab" id="proyectores" aria-labelledby="lab-title">
      <p className="kicker accent"><span aria-hidden="true">✳</span> Laboratorio visual</p>
      <h2 id="lab-title">Proyectores experimentales</h2>
      <p>Elige una imagen, mueve el dedo o el ratón y dale tu ritmo.</p>
      <div className="posters">
        {scenes.map((scene, i) =>
          <button key={scene.title} onClick={() => open(i)} aria-haspopup="dialog" aria-label={`Abrir ${scene.title} · ${scene.genre}`}>
            <div className="print">
              <Visual id={i} />
              <span className="kicker" style={{ color: scene.color }}>EXP. 0{i + 1}</span>
            </div>
            <div className="caption"><div>{scene.title}<small>{scene.genre}</small></div><span aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 16 16 4M4 4h12v12"/>
              </svg>
            </span></div>
          </button>)}
      </div>
      <dialog ref={dialog} onClose={() => select(null)} aria-label="Proyector experimental">
        <button className="close" aria-label="Cerrar proyector" onClick={() => dialog.current?.close()}>×</button>
        {selected !== null && <>
          <Visual id={selected} speed={paused ? 0 : speed} />
          <div className="switcher" role="group" aria-label="Proyección">
            {scenes.map((scene, i) => <button key={scene.title} aria-pressed={i === selected} onClick={() => select(i)}>{scene.title}</button>)}
          </div>
          <div className="console">
            <button onClick={() => setPaused(!paused)}>{paused ? "Animar" : "Pausar imagen"}</button>
            <label>Velocidad <input type="range" min=".25" max="2" step=".25" value={speed} onChange={event => setSpeed(event.target.valueAsNumber)} /></label>
            <ListenButton />
          </div>
        </>}
      </dialog>
    </section>
  );
}
