import { Id, RECEIPT_STEPS } from "@shared/model";
import * as db from "@shared/server/db";
import { deleteFiles } from "@shared/server/files";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { found } from "./found";
import { hasContent, receiptFrom, uploadReceipts } from "./uploads";

export const addReceipt = createServerFn({ method: "POST" })
  .validator((form: unknown) => {
    if (!(form instanceof FormData)) throw new Error("Expected a form.");

    return {
      donationId: Id.parse(form.get("donationId")),
      receipt: receiptFrom(form, z.enum(RECEIPT_STEPS).parse(form.get("step"))),
    };
  })
  .handler(async ({ data }) => {
    const donation = found(await db.getDonation(data.donationId));
    if (!hasContent(data.receipt)) throw new Error("Attach a receipt file, a receipt link, or both.");
    const record = await uploadReceipts([data.receipt]);
    await record(donation.id);
  });

export const deleteReceipt = createServerFn({ method: "POST" })
  .validator(Id)
  .handler(async ({ data: id }) => {
    const receipt = found(await db.getReceipt(id));
    if (receipt.objectKey) await deleteFiles([receipt.objectKey]);
    await db.deleteReceipt(id);
  });
