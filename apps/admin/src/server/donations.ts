import { CURRENCY_OF, DonationInput, type DonationRow, Id, RECEIPT_STEPS_FOR } from "@shared/model";
import * as db from "@shared/server/db";
import { deleteFiles } from "@shared/server/files";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { found } from "./found";
import { hasContent, receiptFrom, uploadReceipts } from "./uploads";

const checkRecipients = async (row: DonationRow) => {
  const charities = await db.listCharities();
  for (const { charityId } of row.allocations) {
    const charity = charities.find((c) => c.id === charityId);
    if (!charity) throw new Error("One of the recipients no longer exists.");
    if (CURRENCY_OF[charity.type] !== row.currency) throw new Error(`${charity.name} isn't paid in ${row.currency}.`);
  }
};

export const listDonations = createServerFn({ method: "GET" }).handler(() => db.listDonations());

export const getDonation = createServerFn({ method: "GET" })
  .validator(Id)
  .handler(async ({ data: id }) => ({
    donation: found(await db.getDonation(id)),
    receipts: await db.listReceipts(id),
  }));

export const createDonation = createServerFn({ method: "POST" })
  .validator((form: unknown) => {
    if (!(form instanceof FormData)) throw new Error("Expected a form.");
    const row = DonationInput.parse(JSON.parse(String(form.get("input"))));
    const receipts = RECEIPT_STEPS_FOR[row.currency].map((step) => receiptFrom(form, step, `${step}:`));

    return { row, receipts: receipts.filter(hasContent) };
  })
  .handler(async ({ data }) => {
    await checkRecipients(data.row);
    const recordReceipts = await uploadReceipts(data.receipts);
    const id = await db.createDonation(data.row);
    await recordReceipts(id);

    return id;
  });

export const updateDonation = createServerFn({ method: "POST" })
  .validator(z.object({ id: Id, input: DonationInput }))
  .handler(async ({ data }) => {
    await checkRecipients(data.input);
    await db.updateDonation(data.id, data.input);
  });

export const deleteDonation = createServerFn({ method: "POST" })
  .validator(Id)
  .handler(async ({ data: id }) => {
    const receipts = await db.listReceipts(id);
    await deleteFiles(receipts.flatMap((r) => (r.objectKey ? [r.objectKey] : [])));
    await db.deleteDonation(id);
  });
