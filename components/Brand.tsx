import Link from "next/link";

export function Logo() {
  return <img className="logo" src="/akyyes-logo.webp" alt="" width="44" height="44" />;
}

export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link className="brand" href="/#inicio" aria-label="AKYYES.TV, portada">
      <Logo />
      <span>AKYYES<span className="accent">.TV</span>
        {footer && <small>Radio independiente</small>}
      </span>
    </Link>
  );
}

export function Stamp() {
  return (
    <svg className="stamp" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="59" fill="currentColor" />
      <path id="ring" d="M60 60m-44,0a44,44 0 1,1 88,0a44,44 0 1,1 -88,0" fill="none"/>
      <text fill="black" fontSize="12" fontWeight="900" letterSpacing="1.5">
        <textPath href="#ring" textLength="275">AKYYES.TV ✳ RADIO CLUB ✳ 24/7 ✳ </textPath>
      </text>
      <g fill="none" stroke="#080908" strokeWidth="4.3" strokeLinecap="round">
        <path d="M28 66v-8a32 32 0 0 1 64 0v8M40 69q18 29 40 0"/>
        <path strokeWidth="6" d="M51 48v10m18-10v10"/>
        <path strokeWidth="10" d="M29 61v11m62-11v11"/>
      </g>
    </svg>
  );
}
