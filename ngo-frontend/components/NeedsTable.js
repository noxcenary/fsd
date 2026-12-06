export default function NeedsTable({ needs, extra, extraHeader = "Status" }) {
  if (!needs.length) return <div className="empty">No needs to show yet.</div>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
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
          {needs.map((n) => (
            <tr key={n.id}>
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
