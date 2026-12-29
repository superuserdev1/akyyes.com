import { contact, networks } from "../data/contact";
import { Brand } from "./Brand";

export default function Footer() {
  return (
    <footer id="comunidad">
      <div className="wrap">
        <Brand footer />
        <p className="house">La emisora que siempre suena en
          <a href="https://chillen.casa" target="_blank" rel="noopener">
            <img src="/chillen-casa.svg" alt="chillen.casa" width="116" height="28" />
          </a>
        </p>
        {contact.city && <span>{contact.city}</span>}
        {contact.bookingEmail && <a href={"mailto:" + contact.bookingEmail}>Booking</a>}
        {networks.filter(item => item.url).map(item =>
          <a key={item.name} href={item.url}>{item.name} {item.label}</a>)}
        {contact.legalUrl && <a href={contact.legalUrl}>Aviso legal</a>}
        <a href="#inicio">Volver arriba ↑</a>
      </div>
    </footer>
  );
}
