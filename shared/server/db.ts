import { env } from "cloudflare:workers";
import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { type CharityRow, type Donation, type DonationRow, type Id, toUsdCents } from "../model";
import { allocations, charities, donations, receipts, recommendations, relations } from "./schema";

const db = drizzle(env.DB, { relations });

export const listCharities = async () => {
  return db.query.charities.findMany({ orderBy: { name: "asc" } });
};

export const getCharity = async (id: Id) => {
  const charity = await db.query.charities.findFirst({ where: { id } });

  return charity ?? null;
};

export const createCharity = async (charity: CharityRow) => {
  const id = crypto.randomUUID();

  await db.insert(charities).values({ id, ...charity });

  return id;
};

export const updateCharity = async (id: Id, charity: CharityRow) => {
  await db.update(charities).set(charity).where(eq(charities.id, id));
};

const findDonations = async (filter: { id?: Id; charityId?: Id }) => {
  const { id, charityId } = filter;

  const rows = await db.query.donations.findMany({
    ...(id ? { where: { id } } : charityId ? { where: { allocations: { charityId } } } : {}),
    orderBy: { donatedOn: "desc", createdAt: "desc" },
    with: {
      allocations: {
        ...(charityId ? { where: { charityId } } : {}),
        orderBy: { amountCents: "desc" },
        with: { charity: { columns: { name: true, website: true } } },
      },
      receipts: { columns: { id: true } },
    },
  });

  return rows.map(({ receipts, allocations, ...d }): Donation => {
    const usd = (cents: number) => toUsdCents(cents, d.currency, d.etbPerUsd);
    const total = allocations.reduce((sum, a) => sum + a.amountCents, d.feeCents);

    return {
      ...d,
      receiptCount: receipts.length,
      totalCents: total,
      usdCents: usd(total),
      allocations: allocations.map((a) => ({
        charityId: a.charityId,
        charityName: a.charity.name,
        charityWebsite: a.charity.website,
        amountCents: a.amountCents,
        usdCents: usd(a.amountCents),
      })),
    };
  });
};

export const listDonations = () => findDonations({});

export const listDonationsTo = (charityId: Id) => findDonations({ charityId });

export const getDonation = async (id: Id) => {
  const [donation] = await findDonations({ id });

  return donation ?? null;
};

export const createDonation = async ({ allocations: shares, ...row }: DonationRow) => {
  const id = crypto.randomUUID();

  await db.batch([
    db.insert(donations).values({ id, ...row }),
    db.insert(allocations).values(shares.map((a) => ({ donationId: id, ...a }))),
  ]);

  return id;
};

export const updateDonation = async (id: Id, { allocations: shares, ...row }: DonationRow) => {
  await db.batch([
    db.update(donations).set(row).where(eq(donations.id, id)),
    db.delete(allocations).where(eq(allocations.donationId, id)),
    db.insert(allocations).values(shares.map((a) => ({ donationId: id, ...a }))),
  ]);
};

export const deleteDonation = async (id: Id) => {
  await db.batch([
    db.delete(receipts).where(eq(receipts.donationId, id)),
    db.delete(allocations).where(eq(allocations.donationId, id)),
    db.delete(donations).where(eq(donations.id, id)),
  ]);
};

export const listReceipts = async (donationId: Id) => {
  return db.query.receipts.findMany({ where: { donationId }, orderBy: { createdAt: "asc" } });
};

export const getReceipt = async (id: Id) => {
  const receipt = await db.query.receipts.findFirst({ where: { id } });

  return receipt ?? null;
};

export const addReceipt = async (receipt: typeof receipts.$inferInsert) => {
  await db.insert(receipts).values(receipt);
};

export const deleteReceipt = async (id: Id) => {
  await db.delete(receipts).where(eq(receipts.id, id));
};

export const listRecommendations = async () => {
  return db.select().from(recommendations).orderBy(desc(recommendations.createdAt));
};

export const addRecommendation = async (recommendation: {
  charityName: string;
  website: string | null;
  contact: string;
  message: string | null;
}) => {
  await db.insert(recommendations).values(recommendation);
};

export const deleteRecommendation = async (id: Id) => {
  await db.delete(recommendations).where(eq(recommendations.id, id));
};
