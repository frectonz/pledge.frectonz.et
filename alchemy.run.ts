import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Drizzle from "@alchemy.run/drizzle";
import * as Alchemy from "alchemy";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

const ADMIN_EMAIL = "fraol0912@gmail.com";

export default Alchemy.Stack(
  "Pledge",
  {
    providers: Layer.mergeAll(Cloudflare.providers(), Drizzle.providers()),
    state: Cloudflare.state(),
  },
  Effect.gen(function* () {
    const bucket = yield* Cloudflare.R2.Bucket("Bucket", { name: "pledge-receipts" });
    const schema = yield* Drizzle.Schema("Schema", { schema: "./shared/server/schema.ts", dialect: "sqlite" });
    const database = yield* Cloudflare.D1.Database("Database", { name: "pledge", migrations: schema });
    const widget = yield* Cloudflare.Turnstile.Widget("RecommendWidget", {
      name: "pledge-recommend",
      domains: ["pledge.frectonz.et"],
      mode: "managed",
    });

    const site = yield* Cloudflare.Website.Vite("Site", {
      name: "pledge-site",
      rootDir: "apps/site",
      domain: "pledge.frectonz.et",
      workersDev: false,
      env: {
        DB: database,
        BUCKET: bucket,
        TURNSTILE_SITEKEY: widget.sitekey,
        TURNSTILE_SECRET: widget.secret,
      },
    });

    const admin = yield* Cloudflare.Website.Vite("Admin", {
      name: "pledge-admin",
      rootDir: "apps/admin",
      domain: "admin.pledge.frectonz.et",
      workersDev: false,
      access: { name: "Pledge Admin", policies: [{ decision: "allow", include: [{ email: ADMIN_EMAIL }] }] },
      env: { DB: database, BUCKET: bucket },
    });

    return {
      bucketName: bucket.bucketName,
      databaseId: database.databaseId,
      siteUrl: site.url,
      adminUrl: admin.url,
    };
  }),
);
