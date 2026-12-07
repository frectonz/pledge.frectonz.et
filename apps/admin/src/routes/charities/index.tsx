import { CHARITY_TYPE_LABELS } from "@shared/model";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CharityForm } from "~/components/CharityForm";
import { createCharity, listCharities } from "~/server/charities";

export const Route = createFileRoute("/charities/")({
  loader: () => listCharities(),
  component: Charities,
});

function Charities() {
  const charities = Route.useLoaderData();
  const create = useServerFn(createCharity);
  const router = useRouter();
  const navigate = useNavigate();

  return (
    <>
      <div className="title">
        <h1>Charities</h1>
      </div>

      <div className="columns">
        {charities.length === 0 ? (
          <p className="box empty">No charities yet.</p>
        ) : (
          <table className="box">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {charities.map((c) => (
                <tr
                  key={c.id}
                  className="link"
                  onClick={() => navigate({ to: "/charities/$id", params: { id: c.id } })}
                >
                  <td>
                    <Link to="/charities/$id" params={{ id: c.id }}>
                      {c.name}
                    </Link>
                  </td>
                  <td>{CHARITY_TYPE_LABELS[c.type]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <section className="panel box">
          <h2>Add a charity</h2>
          <CharityForm
            submitLabel="Add charity"
            onSubmit={async (input) => {
              await create({ data: input });
              await router.invalidate();
            }}
          />
        </section>
      </div>
    </>
  );
}
