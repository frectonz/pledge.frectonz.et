import { defineRelations, sql } from "drizzle-orm";
import { check, index, integer, primaryKey, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { CHARITY_TYPES, CURRENCIES, RECEIPT_STEPS } from "../model";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

const createdAt = () => text("created_at").notNull().default(sql`(datetime('now'))`);

export const charities = sqliteTable("charities", {
  id: id(),
  name: text("name").notNull(),
  website: text("website"),
  type: text("type", { enum: CHARITY_TYPES }).notNull(),
  paymentDetails: text("payment_details"),
  createdAt: createdAt(),
});

export const donations = sqliteTable(
  "donations",
  {
    id: id(),
    donatedOn: text("donated_on").notNull(),
    currency: text("currency", { enum: CURRENCIES }).notNull(),
    etbPerUsd: real("etb_per_usd"),
    reference: text("reference"),
    feeCents: integer("fee_cents").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [
    index("donations_donated_on").on(t.donatedOn),
    check("donations_fee", sql`${t.feeCents} >= 0`),
    check("donations_rate", sql`${t.currency} = 'USD' OR ${t.etbPerUsd} > 0`),
  ],
);

export const allocations = sqliteTable(
  "allocations",
  {
    donationId: text("donation_id")
      .notNull()
      .references(() => donations.id, { onDelete: "cascade" }),
    charityId: text("charity_id")
      .notNull()
      .references(() => charities.id),
    amountCents: integer("amount_cents").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.donationId, t.charityId] }),
    index("allocations_charity_id").on(t.charityId),
    check("allocations_amount", sql`${t.amountCents} > 0`),
  ],
);

export const receipts = sqliteTable(
  "receipts",
  {
    id: id(),
    donationId: text("donation_id")
      .notNull()
      .references(() => donations.id, { onDelete: "cascade" }),
    step: text("step", { enum: RECEIPT_STEPS }).notNull(),
    objectKey: text("object_key"),
    filename: text("filename"),
    contentType: text("content_type"),
    link: text("link"),
    createdAt: createdAt(),
  },
  (t) => [
    index("receipts_donation_id").on(t.donationId),
    check("receipts_content", sql`${t.objectKey} IS NOT NULL OR ${t.link} IS NOT NULL`),
  ],
);

export const recommendations = sqliteTable("recommendations", {
  id: id(),
  charityName: text("charity_name").notNull(),
  website: text("website"),
  contact: text("contact"),
  message: text("message"),
  createdAt: createdAt(),
});

export const relations = defineRelations({ charities, donations, allocations, receipts, recommendations }, (r) => ({
  donations: {
    allocations: r.many.allocations({ from: r.donations.id, to: r.allocations.donationId }),
    receipts: r.many.receipts({ from: r.donations.id, to: r.receipts.donationId }),
  },
  allocations: {
    charity: r.one.charities({ from: r.allocations.charityId, to: r.charities.id, optional: false }),
  },
}));
