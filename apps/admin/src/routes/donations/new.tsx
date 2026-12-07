import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { DonationForm } from "~/components/DonationForm";
import { listCharities } from "~/server/charities";
import { createDonation } from "~/server/donations";

export const Route = createFileRoute("/donations/new")({
  loader: () => listCharities(),
  component: NewDonation,
});

function NewDonation() {
  const charities = Route.useLoaderData();
  const create = useServerFn(createDonation);
  const router = useRouter();
  const navigate = useNavigate();

  return (
    <>
      <div className="title">
        <h1>New donation</h1>
      </div>

      <section className="panel box" style={{ maxWidth: "40rem" }}>
        {charities.length === 0 ? (
          <p>
            Add a charity first on the <Link to="/charities">Charities</Link> page.
          </p>
        ) : (
          <DonationForm
            charities={charities}
            withReceipts
            submitLabel="Save donation"
            onSubmit={async (input, form) => {
              form.set("input", JSON.stringify(input));
              const id = await create({ data: form });
              await router.invalidate();
              await navigate({ to: "/donations/$id", params: { id } });
            }}
          />
        )}
      </section>
    </>
  );
}
