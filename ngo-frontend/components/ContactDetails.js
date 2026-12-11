export function formatContactSummary(contact) {
  if (!contact) return "";
  const parts = [contact.name, contact.phone, contact.email, contact.city].filter(Boolean);
  return parts.join(" · ");
}

export function ContactDetails({ contact, emptyLabel = "—" }) {
  if (!contact) return <span className="muted">{emptyLabel}</span>;
  return (
    <div className="contact-cell">
      <strong>{contact.name}</strong>
      {contact.phone ? (
        <span>
          <a href={`tel:${contact.phone}`}>{contact.phone}</a>
        </span>
      ) : (
        <span className="muted">No phone listed</span>
      )}
      {contact.email && (
        <span>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </span>
      )}
      {contact.city && <span className="muted">{contact.city}</span>}
    </div>
  );
}
