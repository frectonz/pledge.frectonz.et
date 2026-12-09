import {
  CHARITY_TYPE_LABELS,
  CHARITY_TYPES,
  type Charity,
  CharityInput,
  type CharityType,
  firstIssue,
} from "@shared/model";
import { type SubmitEvent, useState } from "react";
import { ErrorText, SubmitButton, useAction } from "./ui";

export function CharityForm(props: {
  charity?: Charity;
  submitLabel: string;
  onSubmit: (input: CharityInput) => Promise<unknown>;
}) {
  const c = props.charity;
  const [type, setType] = useState<CharityType>(c?.type ?? "local");
  const action = useAction(props.onSubmit);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const input: CharityInput = {
      name: String(form.get("name") ?? ""),
      website: String(form.get("website") ?? ""),
      type,
      paymentDetails: String(form.get("paymentDetails") ?? ""),
    };
    const parsed = CharityInput.safeParse(input);
    if (!parsed.success) return action.setError(firstIssue(parsed.error));
    if ((await action.run(input)) && !c) formElement.reset();
  };

  return (
    <form className="stack" onSubmit={submit}>
      <label>
        Name
        <input name="name" required maxLength={200} defaultValue={c?.name ?? ""} />
      </label>

      <label>
        Type
        <select value={type} onChange={(e) => setType(e.target.value as CharityType)}>
          {CHARITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {CHARITY_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </label>

      <label>
        Website (optional)
        <input name="website" type="url" placeholder="https://" defaultValue={c?.website ?? ""} />
      </label>

      {type === "local" && (
        <label>
          Payment details (optional: bank, account)
          <textarea name="paymentDetails" rows={3} defaultValue={c?.paymentDetails ?? ""} />
        </label>
      )}

      <ErrorText error={action.error} />
      <SubmitButton pending={action.pending} label={props.submitLabel} />
    </form>
  );
}
