"use client";

import { useState } from "react";

export default function Email() {
  const [closed, setClosed] = useState(false);
  return (
    <form autoComplete="off" noValidate onSubmit={(event) => {
      event.preventDefault();
      event.currentTarget.reset();
      setClosed(true);
    }}>
      <label htmlFor="email">Tu email</label>
      <div className="signup">
        <input id="email" type="email" placeholder="tu@email.com" autoComplete="off" />
        <button className="pill" type="submit">Avísame</button>
      </div>
      <p className="notice" role="status">{closed && "Las altas por email todavía no están abiertas."}</p>
    </form>
  );
}
