import { money, usd } from "@shared/format";
import {
  CHARITY_TYPE_LABELS,
  type Charity,
  CURRENCY_OF,
  type Currency,
  type Donation,
  DonationInput,
  firstIssue,
  type Id,
  RECEIPT_STEP_LABELS,
  RECEIPT_STEPS_FOR,
} from "@shared/model";
import { type SubmitEvent, useState } from "react";
import { ErrorText, SubmitButton, useAction } from "./ui";

interface Recipient {
  readonly key: number;
  readonly charityId: Id | "";
  readonly amount: string;
}

let nextKey = 0;
const recipient = (charityId: Id | "" = "", amount = ""): Recipient => ({ key: nextKey++, charityId, amount });

const toAmount = (cents: number) => (cents / 100).toFixed(2);

export function DonationForm(props: {
  charities: ReadonlyArray<Charity>;
  donation?: Donation;
  withReceipts?: boolean;
  submitLabel: string;
  onSubmit: (input: DonationInput, form: FormData) => Promise<unknown>;
}) {
  const d = props.donation;
  const paidIn = (currency: Currency) => props.charities.filter((c) => CURRENCY_OF[c.type] === currency);

  const [currency, setCurrency] = useState<Currency>(d?.currency ?? "USD");
  const [recipients, setRecipients] = useState<ReadonlyArray<Recipient>>(() =>
    d ? d.allocations.map((a) => recipient(a.charityId, toAmount(a.amountCents))) : [recipient(paidIn("USD")[0]?.id)],
  );
  const [fee, setFee] = useState(d?.feeCents ? toAmount(d.feeCents) : "");
  const [rate, setRate] = useState(d?.etbPerUsd?.toString() ?? "");
  const action = useAction(props.onSubmit);

  const choices = paidIn(currency);
  const totalCents = Math.round(
    [...recipients.map((r) => r.amount), fee].reduce((sum, a) => sum + (Number(a) || 0), 0) * 100,
  );

  const changeCurrency = (next: Currency) => {
    setCurrency(next);
    setRecipients([recipient(paidIn(next)[0]?.id)]);
  };

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input: DonationInput = {
      donatedOn: String(form.get("donatedOn") ?? ""),
      currency,
      etbPerUsd: currency === "ETB" && rate !== "" ? Number(rate) : null,
      reference: String(form.get("reference") ?? ""),
      fee: Number(fee) || 0,
      allocations: recipients.map((r) => ({ charityId: r.charityId, amount: Number(r.amount) })),
    };
    const parsed = DonationInput.safeParse(input);
    if (!parsed.success) return action.setError(firstIssue(parsed.error));
    void action.run(input, form);
  };

  return (
    <form className="stack" onSubmit={submit}>
      <div className="columns">
        <label>
          Paid
          <select
            value={currency}
            disabled={!!d}
            onChange={(e) => changeCurrency(e.target.value === "ETB" ? "ETB" : "USD")}
          >
            <option value="USD">{CHARITY_TYPE_LABELS.gwwc}</option>
            <option value="ETB">{CHARITY_TYPE_LABELS.local}</option>
          </select>
        </label>
        <label>
          Date
          <input
            name="donatedOn"
            type="date"
            required
            defaultValue={d?.donatedOn ?? new Date().toISOString().slice(0, 10)}
          />
        </label>
      </div>

      <label>
        Reference (optional)
        <input
          name="reference"
          maxLength={100}
          placeholder={currency === "USD" ? "GWWC reference, e.g. T6FS86" : "Bank reference"}
          defaultValue={d?.reference ?? ""}
        />
      </label>

      <Recipients currency={currency} choices={choices} recipients={recipients} onChange={setRecipients} />

      <div className="columns">
        <label>
          Payment fee in {currency} (optional)
          <input type="number" step="0.01" min="0" value={fee} onChange={(e) => setFee(e.target.value)} />
        </label>
        {currency === "ETB" && (
          <label>
            ETB per USD (from the Zemen conversion receipt)
            <input
              type="number"
              step="0.0001"
              min="0"
              required
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </label>
        )}
      </div>

      <p className="total">
        Total <b>{money(totalCents, currency)}</b>
        {currency === "ETB" && Number(rate) > 0 && totalCents > 0 && (
          <span className="muted"> · about {usd(Math.round(totalCents / Number(rate)))}</span>
        )}
      </p>

      {props.withReceipts && <ReceiptFields currency={currency} />}

      <ErrorText error={action.error} />
      <SubmitButton pending={action.pending} label={props.submitLabel} />
    </form>
  );
}

function Recipients(props: {
  currency: Currency;
  choices: ReadonlyArray<Charity>;
  recipients: ReadonlyArray<Recipient>;
  onChange: (recipients: ReadonlyArray<Recipient>) => void;
}) {
  const { currency, choices, recipients, onChange } = props;
  const update = (key: number, change: Partial<Recipient>) =>
    onChange(recipients.map((r) => (r.key === key ? { ...r, ...change } : r)));
  const unused = choices.find((c) => !recipients.some((r) => r.charityId === c.id));

  return (
    <div className="recipients">
      <span>Recipients</span>

      {choices.length === 0 && (
        <p className="muted hint">No charities are paid in {currency} yet. Add one on the Charities page.</p>
      )}

      {recipients.map((r) => (
        <div className="recipient" key={r.key}>
          <select
            aria-label="Charity"
            value={r.charityId}
            onChange={(e) => update(r.key, { charityId: e.target.value })}
          >
            {choices.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            aria-label={`Amount in ${currency}`}
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder={currency}
            value={r.amount}
            onChange={(e) => update(r.key, { amount: e.target.value })}
          />
          <button
            type="button"
            className="ghost"
            disabled={recipients.length === 1}
            onClick={() => onChange(recipients.filter((x) => x.key !== r.key))}
          >
            Remove
          </button>
        </div>
      ))}

      <div>
        <button
          type="button"
          className="ghost"
          disabled={!unused}
          onClick={() => onChange([...recipients, recipient(unused?.id)])}
        >
          Add recipient
        </button>
      </div>
    </div>
  );
}

function ReceiptFields({ currency }: { currency: Currency }) {
  return (
    <div className="stack">
      <h3 className="receipts-title">Receipts</h3>

      {RECEIPT_STEPS_FOR[currency].map((step) => (
        <fieldset key={step} className="receipt">
          <legend>{RECEIPT_STEP_LABELS[step]}</legend>
          <label>
            File
            <input name={`${step}:file`} type="file" accept="image/*,application/pdf" />
          </label>
          <label>
            Receipt link
            <input name={`${step}:link`} type="url" placeholder="https://" />
          </label>
        </fieldset>
      ))}
    </div>
  );
}
