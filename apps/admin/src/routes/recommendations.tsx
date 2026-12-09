import type { Id } from "@shared/model";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ErrorText, useAction } from "~/components/ui";
import { deleteRecommendation, listRecommendations } from "~/server/recommendations";

export const Route = createFileRoute("/recommendations")({
  loader: () => listRecommendations(),
  component: Recommendations,
});

function Recommendations() {
  const recommendations = Route.useLoaderData();
  const remove = useServerFn(deleteRecommendation);
  const router = useRouter();
  const action = useAction(async (id: Id) => {
    await remove({ data: id });
    await router.invalidate();
  });

  return (
    <>
      <div className="title">
        <div>
          <h1>Recommendations</h1>
          <p className="muted">Charities visitors suggested on the public page.</p>
        </div>
      </div>

      <ErrorText error={action.error} />

      {recommendations.length === 0 ? (
        <p className="box empty">No recommendations yet.</p>
      ) : (
        <table className="box">
          <thead>
            <tr>
              <th>Charity</th>
              <th>Contact</th>
              <th>Why</th>
              <th className="hide-small">Received</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {recommendations.map((r) => (
              <tr key={r.id}>
                <td>
                  {r.website ? (
                    <a href={r.website} target="_blank" rel="noopener noreferrer">
                      {r.charityName}
                    </a>
                  ) : (
                    r.charityName
                  )}
                </td>
                <td style={{ whiteSpace: "pre-wrap" }}>{r.contact}</td>
                <td style={{ whiteSpace: "pre-wrap" }}>{r.message}</td>
                <td className="hide-small">{r.createdAt.slice(0, 10)}</td>
                <td className="num">
                  <button
                    type="button"
                    className="ghost"
                    disabled={action.pending}
                    onClick={() => void action.run(r.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
