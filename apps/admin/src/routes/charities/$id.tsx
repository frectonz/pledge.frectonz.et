import { etb, usd } from "@shared/format";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { CharityForm } from "~/components/CharityForm";
import { idParams } from "~/params";
import { getCharity, updateCharity } from "~/server/charities";

export const Route = createFileRoute("/charities/$id")({
  params: idParams,
  loader: ({ params }) => getCharity({ data: params.id }),
  component: CharityPage,
});

function CharityPage() {
  const { charity, donations } = Route.useLoaderData();
  const update = useServerFn(updateCharity);
  const router = useRouter();
  const [saved, setSaved] = useState(false);

  return (
    <>
      <div className="title">
        <div>
          <h1>{charity.name}</h1>
          <p className="muted">
            {donations.length} donations ·{" "}
            {usd(donations.reduce((sum, d) => sum + (d.allocations[0]?.usdCents ?? 0), 0))} total
          </p>
        </div>
      </div>

      <div className="columns">
        <section className="panel box">
          <h2>Details</h2>
          {saved && <p className="muted">Saved.</p>}
          <CharityForm
            key={JSON.stringify(charity)}
            charity={charity}
            submitLabel="Save changes"
            onSubmit={async (input) => {
              await update({ data: { id: charity.id, input } });
              await router.invalidate();
              setSaved(true);
            }}
          />
        </section>
        {donations.length === 0 ? (
          <p className="box empty">No donations to this charity yet.</p>
        ) : (
          <table className="box">
            <thead>
              <tr>
                <th>Date</th>
                <th className="num">Paid</th>
                <th className="num">USD</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((d) => (
                <tr key={d.id}>
                  <td>
                    <Link to="/donations/$id" params={{ id: d.id }}>
                      {d.donatedOn}
                    </Link>
                  </td>
                  <td className="num">{d.currency === "ETB" ? etb(d.allocations[0]?.amountCents ?? 0) : "via GWWC"}</td>
                  <td className="num">{usd(d.allocations[0]?.usdCents ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
