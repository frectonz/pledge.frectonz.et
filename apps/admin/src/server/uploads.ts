import type { Id, ReceiptStep } from "@shared/model";
import * as db from "@shared/server/db";
import { putFile } from "@shared/server/files";

export interface ReceiptUpload {
  readonly step: ReceiptStep;
  readonly file: File | null;
  readonly link: string | null;
}

export const receiptFrom = (form: FormData, step: ReceiptStep, prefix = ""): ReceiptUpload => {
  const file = form.get(`${prefix}file`);
  const link = String(form.get(`${prefix}link`) ?? "").trim();

  return { step, file: file instanceof File && file.size > 0 ? file : null, link: link || null };
};

export const hasContent = (r: ReceiptUpload) => r.file !== null || r.link !== null;

const noFile = { objectKey: null, filename: null, contentType: null };

export const uploadReceipts = async (receipts: ReadonlyArray<ReceiptUpload>) => {
  const stored = await Promise.all(
    receipts.map(async (r) => ({
      step: r.step,
      link: r.link,
      ...(r.file ? await putFile(`receipts/${crypto.randomUUID()}`, r.file) : noFile),
    })),
  );

  return async (donationId: Id) => {
    for (const r of stored) await db.addReceipt({ donationId, ...r });
  };
};
