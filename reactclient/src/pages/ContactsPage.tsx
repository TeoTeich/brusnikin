import { useEffect, useState } from "react";
import type { ContactsResponse, ContactItem } from "../interfaces";
import "./ContactsPage.css";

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
          {contacts.map((item, idx) => (
            <ContactCard key={idx} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

function ContactCard({ item }: { item: ContactItem }) {
  return (
    <article className="contact-card">
      <h2 className="contact-card__title">{item.title}</h2>
      <div
        className="contact-card__description"
        dangerouslySetInnerHTML={{ __html: item.description }}
      />
    </article>
  );
}