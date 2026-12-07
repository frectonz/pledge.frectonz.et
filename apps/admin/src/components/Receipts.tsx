import { type Donation, type Id, RECEIPT_STEP_LABELS, RECEIPT_STEPS, type Receipt } from "@shared/model";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { addReceipt, deleteReceipt } from "~/server/receipts";
import { ErrorText, SubmitButton, useAction } from "./ui";

export function Receipts({ donation, receipts }: { donation: Donation; receipts: ReadonlyArray<Receipt> }) {
  const router = useRouter();
  const upload = useServerFn(addReceipt);
  const remove = useServerFn(deleteReceipt);

  const add = useAction(async (form: HTMLFormElement) => {
    await upload({ data: new FormData(form) });
    form.reset();
    await router.invalidate();
  });
  const removal = useAction(async (id: Id) => {
    await remove({ data: id });
    await router.invalidate();
  });

  return (
    <section className="panel box">
      <h2>Receipts</h2>

      {receipts.length === 0 ? (
        <p className="muted">No receipts yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Step</th>
              <th>File</th>
              <th>Link</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {receipts.map((r) => (
              <tr key={r.id}>
                <td>{RECEIPT_STEP_LABELS[r.step]}</td>
                <td>
                  {r.objectKey && (
                    <a href={`/receipts/${r.id}`} target="_blank" rel="noopener">
                      {r.filename ?? "file"}
                    </a>
                  )}
                </td>
                <td>
                  {r.link && (
                    <a href={r.link} target="_blank" rel="noopener">
                      receipt link
                    </a>
                  )}
                </td>
                <td className="num">
                  <button
                    type="button"
                    className="ghost"
                    disabled={removal.pending}
                    onClick={() => void removal.run(r.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ErrorText error={removal.error} />

      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          void add.run(event.currentTarget);
        }}
      >
        <input type="hidden" name="donationId" value={donation.id} />
        <div className="columns">
          <label>
            Step
            <select name="step" defaultValue={donation.currency === "USD" ? "gwwc" : "conversion"}>
              {RECEIPT_STEPS.map((step) => (
                <option key={step} value={step}>
                  {RECEIPT_STEP_LABELS[step]}
                </option>
              ))}
            </select>
          </label>
          <label>
            File
            <input name="file" type="file" accept="image/*,application/pdf" />
          </label>
        </div>
        <label>
          Receipt link
          <input name="link" type="url" placeholder="https://" />
        </label>
        <ErrorText error={add.error} />
        <SubmitButton pending={add.pending} label="Add receipt" pendingLabel="Uploading" />
      </form>
    </section>
  );
}
