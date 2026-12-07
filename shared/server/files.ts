import { env } from "cloudflare:workers";

export const putFile = async (key: string, file: File) => {
  const contentType = file.type || "application/octet-stream";

  await env.BUCKET.put(key, await file.arrayBuffer(), { httpMetadata: { contentType } });

  return { objectKey: key, filename: file.name, contentType };
};

export const deleteFiles = async (keys: ReadonlyArray<string>) => {
  if (keys.length === 0) return;

  await env.BUCKET.delete([...keys]);
};

export const serveFile = async (key: string, filename: string | null) => {
  const object = await env.BUCKET.get(key);
  if (object === null) return new Response("Not found", { status: 404 });

  const headers = new Headers({ "content-type": object.httpMetadata?.contentType ?? "application/octet-stream" });
  if (filename) headers.set("content-disposition", `inline; filename="${filename.replaceAll('"', "")}"`);

  return new Response(await object.arrayBuffer(), { headers });
};
