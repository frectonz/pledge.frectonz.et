import type { Id } from "@shared/model";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { deleteDonation } from "~/server/donations";
import { ErrorText, useAction } from "./ui";

export function DeleteDonation({ id }: { id: Id }) {
  const router = useRouter();
  const navigate = useNavigate();
  const remove = useServerFn(deleteDonation);
  const [confirming, setConfirming] = useState(false);
  const action = useAction(async () => {
    await remove({ data: id });
    await router.invalidate();
    await navigate({ to: "/" });
  });

  return (
    <section className="panel box">
      <h2>Delete</h2>

      <p>This removes the payment, its recipients and all of its receipts.</p>

      <ErrorText error={action.error} />

      {confirming ? (
        <div className="row">
          <button type="button" disabled={action.pending} onClick={() => void action.run()}>
            Yes, delete
          </button>
          <button type="button" className="ghost" onClick={() => setConfirming(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <button type="button" className="ghost" onClick={() => setConfirming(true)}>
          Delete donation
        </button>
      )}
    </section>
  );
}
