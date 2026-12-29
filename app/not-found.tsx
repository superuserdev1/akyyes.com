import { Brand } from "../components/Brand";

export default function NotFound() {
  return (
    <main className="wrap missing">
      <Brand />
      <h1><span className="accent">404</span><br />Página no encontrada</h1>
      <a className="pill" href="/">Volver a la portada</a>
    </main>
  );
}
