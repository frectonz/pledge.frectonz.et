import { z } from "zod";
import type { charities, receipts, recommendations } from "./server/schema";

export const CURRENCIES = ["USD", "ETB"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const CHARITY_TYPES = ["gwwc", "local"] as const;
export type CharityType = (typeof CHARITY_TYPES)[number];

export const CHARITY_TYPE_LABELS: Record<CharityType, string> = {
  gwwc: "Through GWWC (USD)",
  local: "Local (ETB)",
};

export const CURRENCY_OF: Record<CharityType, Currency> = { gwwc: "USD", local: "ETB" };

export const RECEIPT_STEPS = ["gwwc", "conversion", "zemen_to_cbe", "to_charity", "other"] as const;
export type ReceiptStep = (typeof RECEIPT_STEPS)[number];

export const RECEIPT_STEP_LABELS: Record<ReceiptStep, string> = {
  gwwc: "Giving What We Can receipt",
  conversion: "Zemen Bank USD to ETB conversion",
  zemen_to_cbe: "Zemen to CBE transfer",
  to_charity: "Transfer to charity",
  other: "Other",
};

export const RECEIPT_STEPS_FOR: Record<Currency, ReadonlyArray<ReceiptStep>> = {
  USD: ["gwwc"],
  ETB: ["conversion", "zemen_to_cbe", "to_charity"],
};

export const Id = z.uuid();
export type Id = z.infer<typeof Id>;

export type Charity = typeof charities.$inferSelect;

export interface Allocation {
  readonly charityId: Id;
  readonly charityName: string;
  readonly charityWebsite: string | null;
  readonly amountCents: number;
  readonly usdCents: number;
}

export interface Donation {
  readonly id: Id;
  readonly donatedOn: string;
  readonly currency: Currency;
  readonly etbPerUsd: number | null;
  readonly reference: string | null;
  readonly feeCents: number;
  readonly totalCents: number;
  readonly usdCents: number;
  readonly receiptCount: number;
  readonly allocations: ReadonlyArray<Allocation>;
}

export type Receipt = typeof receipts.$inferSelect;

export type Recommendation = typeof recommendations.$inferSelect;

export const toUsdCents = (cents: number, currency: Currency, etbPerUsd: number | null) =>
  currency === "USD" ? cents : Math.round(cents / (etbPerUsd ?? 1));

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((value) => value || null);

const cents = (amount: number) => Math.round(amount * 100);

export const CharityInput = z.object({
  name: z.string().trim().min(1, "A charity needs a name.").max(200),
  website: optionalText(500),
  type: z.enum(CHARITY_TYPES),
  paymentDetails: optionalText(2000),
});
export type CharityInput = z.input<typeof CharityInput>;
export type CharityRow = z.output<typeof CharityInput>;

export const DonationInput = z
  .object({
    donatedOn: z.iso.date("Pick the donation date."),
    currency: z.enum(CURRENCIES),
    etbPerUsd: z.number().positive().nullable(),
    reference: optionalText(100),
    fee: z.number().min(0, "The fee can't be negative."),
    allocations: z
      .array(
        z.object({
          charityId: z.uuid("Pick a charity for every recipient."),
          amount: z.number().positive("Every recipient needs an amount greater than zero."),
        }),
      )
      .min(1, "Add at least one recipient.")
      .refine(
        (rows) => new Set(rows.map((r) => r.charityId)).size === rows.length,
        "Each recipient can only appear once.",
      ),
  })
  .refine((d) => d.currency === "USD" || d.etbPerUsd !== null, {
    message: "ETB donations need the ETB per USD rate from the Zemen conversion receipt.",
  })
  .transform((d) => ({
    donatedOn: d.donatedOn,
    currency: d.currency,
    etbPerUsd: d.currency === "ETB" ? d.etbPerUsd : null,
    reference: d.reference,
    feeCents: cents(d.fee),
    allocations: d.allocations.map((a) => ({ charityId: a.charityId, amountCents: cents(a.amount) })),
  }));
export type DonationInput = z.input<typeof DonationInput>;
export type DonationRow = z.output<typeof DonationInput>;

export const RecommendationInput = z.object({
  charityName: z.string().trim().min(1, "A charity name is required.").max(200),
  website: optionalText(500),
  contact: z.string().trim().min(1, "Please add a way to reach them.").max(2000),
  message: optionalText(4000),
  turnstileToken: z.string().min(1, "Please complete the human check first."),
});
export type RecommendationInput = z.input<typeof RecommendationInput>;

export const firstIssue = (error: z.ZodError) => error.issues[0]?.message ?? "Please check the form and try again.";
