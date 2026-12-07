import { env } from "cloudflare:workers";
import type { Currency } from "@shared/model";
import { listDonations } from "@shared/server/db";
import { createServerFn } from "@tanstack/react-start";

export const getTimeline = createServerFn({ method: "GET" }).handler(async () => {
  const donations = await listDonations();
  const months = new Map<string, { month: string; usdCents: number; gifts: Gift[] }>();

  for (const d of donations.toReversed()) {
    const key = d.donatedOn.slice(0, 7);
    const month = months.get(key) ?? { month: key, usdCents: 0, gifts: [] };
    month.usdCents += d.usdCents;
    for (const a of d.allocations) {
      month.gifts.push({
        key: `${d.id}:${a.charityId}`,
        charityName: a.charityName,
        charityWebsite: a.charityWebsite,
        currency: d.currency,
        amountCents: a.amountCents,
        usdCents: a.usdCents,
        etbPerUsd: d.etbPerUsd,
      });
    }
    months.set(key, month);
  }

  return {
    turnstileSitekey: env.TURNSTILE_SITEKEY ?? "",
    totalUsdCents: donations.reduce((sum, d) => sum + d.usdCents, 0),
    charityCount: new Set(donations.flatMap((d) => d.allocations.map((a) => a.charityId))).size,
    months: [...months.values()],
  };
});

export interface Gift {
  readonly key: string;
  readonly charityName: string;
  readonly charityWebsite: string | null;
  readonly currency: Currency;
  readonly amountCents: number;
  readonly usdCents: number;
  readonly etbPerUsd: number | null;
}

export type Timeline = Awaited<ReturnType<typeof getTimeline>>;
