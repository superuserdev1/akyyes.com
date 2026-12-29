export function Logo() {
  return <img className="logo" src="/akyyes-logo.webp" alt="" width="40" height="40" />;
}

export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <a className="brand" href={footer ? "#inicio" : "/"} aria-label="AKYYES.TV, portada">
      <Logo />
      <span>AKYYES<span className="accent">.TV</span>
        {footer && <small>Radio digital en directo</small>}
      </span>
    </a>
  );
}
