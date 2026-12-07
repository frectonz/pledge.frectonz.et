import { money, usd } from "@shared/format";
import type { Donation } from "@shared/model";
import { Link } from "@tanstack/react-router";

export function Allocations({ donation }: { donation: Donation }) {
  const etb = donation.currency === "ETB";
  const inUsd = (cents: number) => usd(Math.round(cents / (donation.etbPerUsd ?? 1)));

  return (
    <table className="box">
      <thead>
        <tr>
          <th>Recipient</th>
          <th className="num">{donation.currency}</th>
          {etb && <th className="num">USD</th>}
        </tr>
      </thead>

      <tbody>
        {donation.allocations.map((a) => (
          <tr key={a.charityId}>
            <td>
              <Link to="/charities/$id" params={{ id: a.charityId }}>
                {a.charityName}
              </Link>
            </td>
            <td className="num">{money(a.amountCents, donation.currency)}</td>
            {etb && <td className="num">{usd(a.usdCents)}</td>}
          </tr>
        ))}
        {donation.feeCents > 0 && (
          <tr>
            <td className="muted">Payment fee</td>
            <td className="num">{money(donation.feeCents, donation.currency)}</td>
            {etb && <td className="num">{inUsd(donation.feeCents)}</td>}
          </tr>
        )}
        <tr className="sum">
          <td>Total</td>
          <td className="num">{money(donation.totalCents, donation.currency)}</td>
          {etb && <td className="num">{usd(donation.usdCents)}</td>}
        </tr>
      </tbody>
    </table>
  );
}
