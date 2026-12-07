import { money, usd } from "@shared/format";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Allocations } from "~/components/Allocations";
import { DeleteDonation } from "~/components/DeleteDonation";
import { DonationForm } from "~/components/DonationForm";
import { Receipts } from "~/components/Receipts";
import { idParams } from "~/params";
import { listCharities } from "~/server/charities";
import { getDonation, updateDonation } from "~/server/donations";

export const Route = createFileRoute("/donations/$id")({
  params: idParams,
  loader: async ({ params }) => {
    const [detail, charities] = await Promise.all([getDonation({ data: params.id }), listCharities()]);

    return { ...detail, charities };
  },
  component: DonationPage,
});

function DonationPage() {
  const { donation, receipts, charities } = Route.useLoaderData();
  const router = useRouter();
  const update = useServerFn(updateDonation);
  const [saved, setSaved] = useState(false);

  return (
    <>
      <div className="title">
        <div>
          <h1>
            {money(donation.totalCents, donation.currency)} on {donation.donatedOn}
          </h1>
          <p className="muted">
            {donation.currency === "ETB"
              ? `@ ${donation.etbPerUsd} ETB per USD · about ${usd(donation.usdCents)}`
              : "via GWWC"}
            {donation.reference && ` · ref ${donation.reference}`}
          </p>
        </div>
      </div>

      <Allocations donation={donation} />

      <Receipts donation={donation} receipts={receipts} />

      <div className="columns">
        <section className="panel box">
          <h2>Edit</h2>
          {saved && <p className="muted">Saved.</p>}
          <DonationForm
            key={JSON.stringify(donation)}
            charities={charities}
            donation={donation}
            submitLabel="Save changes"
            onSubmit={async (input) => {
              await update({ data: { id: donation.id, input } });
              await router.invalidate();
              setSaved(true);
            }}
          />
        </section>
        <DeleteDonation id={donation.id} />
      </div>
    </>
  );
}
