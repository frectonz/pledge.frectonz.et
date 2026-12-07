import { money, usd } from "@shared/format";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { listDonations } from "~/server/donations";

export const Route = createFileRoute("/")({
  loader: () => listDonations(),
  component: Donations,
});

function Donations() {
  const donations = Route.useLoaderData();
  const navigate = useNavigate();
  const total = donations.reduce((sum, d) => sum + d.usdCents, 0);

  return (
    <>
      <div className="title">
        <div>
          <h1>Donations</h1>
          <p className="muted">
            {donations.length} donations · {usd(total)} total
          </p>
        </div>
        <Link className="button" to="/donations/new">
          New donation
        </Link>
      </div>

      {donations.length === 0 ? (
        <p className="box empty">No donations yet.</p>
      ) : (
        <table className="box">
          <thead>
            <tr>
              <th>Date</th>
              <th>Recipients</th>
              <th className="num hide-small">Paid</th>
              <th className="num">USD</th>
              <th className="num hide-small">Receipts</th>
            </tr>
          </thead>
          <tbody>
            {donations.map((d) => (
              <tr key={d.id} className="link" onClick={() => navigate({ to: "/donations/$id", params: { id: d.id } })}>
                <td>
                  <Link to="/donations/$id" params={{ id: d.id }}>
                    {d.donatedOn}
                  </Link>
                </td>
                <td>{d.allocations.map((a) => a.charityName).join(", ")}</td>
                <td className="num hide-small">{money(d.totalCents, d.currency)}</td>
                <td className="num">{usd(d.usdCents)}</td>
                <td className="num hide-small">{d.receiptCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
