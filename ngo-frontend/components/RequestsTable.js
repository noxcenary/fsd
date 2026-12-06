// Table of requests. The first column is a fixed gutter: urgent (HIGH) rows show an
// exclamation flag in it, other rows leave it empty, so every row stays aligned.
export default function RequestsTable({ requests, extra, extraHeader = "Status" }) {
  if (!requests.length) return <div className="empty">No requests to show yet.</div>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th className="flag-col" aria-label="Urgent"></th>
            <th>NGO</th>
            <th>City</th>
            <th>Item</th>
            <th>Category</th>
            <th>Qty</th>
            <th>Urgency</th>
            {extra && <th>{extraHeader}</th>}
          </tr>
        </thead>
        <tbody>
          {requests.map((n) => (
            <tr key={n.id}>
              <td className="flag-col">
                {n.urgency === "high" && (
                  <span className="urgent-flag" role="img" aria-label="High urgency" title="High urgency">
                    !
                  </span>
                )}
              </td>
              <td>{n.ngo_name}</td>
              <td>{n.city}</td>
              <td>{n.item}</td>
              <td>{n.category}</td>
              <td>{n.quantity}</td>
              <td>
                <span className={`badge ${n.urgency}`}>{n.urgency}</span>
              </td>
              {extra && <td>{extra(n)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
