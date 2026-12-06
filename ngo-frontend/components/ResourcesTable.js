export default function ResourcesTable({ resources, extra, extraHeader = "Action" }) {
  if (!resources.length) return <div className="empty">Nothing here yet.</div>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Qty</th>
            <th>Pickup location</th>
            <th>Expiry</th>
            <th>Status</th>
            {extra && <th>{extraHeader}</th>}
          </tr>
        </thead>
        <tbody>
          {resources.map((r) => (
            <tr key={r.id}>
              <td>{r.title}</td>
              <td>{r.category}</td>
              <td>{r.quantity}</td>
              <td>{r.pickup_location}</td>
              <td>{r.expiry_date || "None"}</td>
              <td>
                <span className={`badge ${r.status}`}>{r.status}</span>
              </td>
              {extra && <td>{extra(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
