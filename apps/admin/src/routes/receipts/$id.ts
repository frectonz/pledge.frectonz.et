import { Id } from "@shared/model";
import { getReceipt } from "@shared/server/db";
import { serveFile } from "@shared/server/files";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/receipts/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = Id.safeParse(params.id);
        const receipt = id.success ? await getReceipt(id.data) : null;
        if (!receipt?.objectKey) return new Response("Not found", { status: 404 });
        return serveFile(receipt.objectKey, receipt.filename);
      },
    },
  },
});
