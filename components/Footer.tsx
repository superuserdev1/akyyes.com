import { contact } from "../data/contact";
import { Brand } from "./Brand";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Brand footer />
        <div>
          <p>{contact.city}</p>
          <p>Booking · <a href={contact.bookingEmail ? "mailto:" + contact.bookingEmail : undefined}>{contact.bookingEmail || "[email de booking]"}</a></p>
          <a className="legal" href={contact.legalUrl || undefined}>Aviso legal</a>
          {!contact.legalUrl && <span> [enlace]</span>}
        </div>
      </div>
    </footer>
  );
}
