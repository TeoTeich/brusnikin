import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TGLogo from "../assets/icons/TGlogo.svg";
import VKLogo from "../assets/icons/VKlogo.svg";
import type { ContactsResponse, ContactItem } from "../interfaces";

const API_BASE = "https://api.masterbrus.com/contacts";

export default function ContactsPage() {
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(API_BASE, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Request failed: ${res.status} ${res.statusText}`);
        }

        const data: ContactsResponse = await res.json();
        setContacts(data.contacts ?? []);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, []);

  return (
    <div className="contacts-page">
      <h1 className="contacts-page__heading">Контакты</h1>

      {loading && <p className="contacts-page__message">Загрузка…</p>}

      {!loading && error && (
        <p className="contacts-page__message contacts-page__message--error">
          Ошибка: {error}
        </p>
      )}

      {!loading && !error && contacts.length === 0 && (
        <p className="contacts-page__message">Контакты не найдены.</p>
      )}

      {!loading && !error && contacts.length > 0 && (
        <div className="contacts-list">
          {contacts
            .map((item, idx) => ({ item, idx, ...getContactDetails(item.description) }))
            .sort((a, b) => Number(!a.name || !a.email) - Number(!b.name || !b.email))
            .map(({ item, idx, name, email }) => (
              <ContactCard
                key={`${item.title}-${idx}`}
                item={item}
                name={name}
                email={email}
              />
            ))}
        </div>
      )}

      <div className="menu-page__social-icons">
        <Link to="https://vk.com/brusnikintsy" aria-label="ВКонтакте">
            <img src={VKLogo} alt="" />
        </Link>
        <Link to="https://t.me/brusnikintsy" aria-label="Telegram">
            <img src={TGLogo} alt="" />
        </Link>
      </div>
    </div>
  );
}

function getContactDetails(description: string) {
  const parsed = new DOMParser().parseFromString(description, "text/html");
  const visibleText = parsed.body.textContent?.replace(/\u00a0/g, " ").trim() ?? "";
  const email = visibleText.match(/[^\s<>]+@[^\s<>]+/)?.[0] ?? "";
  const name = email
    ? visibleText.replace(email, "").replace(/\s+/g, " ").trim()
    : "";

  return { name, email };
}

function ContactCard({
  item,
  name,
  email,
}: {
  item: ContactItem;
  name: string;
  email: string;
}) {
  if (name && email) {
    return (
      <article className="contact-card contact-card--person">
        <h2 className="contact-card__title">{item.title}</h2>
        <p className="contact-card__name">{name}</p>
        <a className="contact-card__email" href={`mailto:${email}`}>
          {email}
        </a>
      </article>
    );
  }

  return (
    <article className="contact-card contact-card--info">
      <h2 className="contact-card__title">{item.title}</h2>
      <div
        className="contact-card__description"
        dangerouslySetInnerHTML={{ __html: item.description }}
      />
    </article>
  );
}