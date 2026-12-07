declare module "cloudflare:workers" {
  import type { D1Database, R2Bucket } from "@cloudflare/workers-types";

  export const env: {
    readonly DB: D1Database;
    readonly BUCKET: R2Bucket;
    readonly TURNSTILE_SECRET?: string;
    readonly TURNSTILE_SITEKEY?: string;
  };
}
