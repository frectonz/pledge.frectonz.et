import {
  createRootRoute,
  type ErrorComponentProps,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SITE_URL } from "~/pledge";
import styles from "~/styles.css?url";

const TITLE = "Fraol's 10% pledge";
const DESCRIPTION = "Every donation from my Giving What We Can pledge, month by month.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#efefef" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:image", content: `${SITE_URL}og.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "10%. Every donation from my Giving What We Can pledge, month by month." },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: styles },
      { rel: "canonical", href: SITE_URL },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  component: () => (
    <Document>
      <Outlet />
    </Document>
  ),
  errorComponent: SiteError,
  notFoundComponent: () => (
    <main className="lost box">
      <h1>Nothing here.</h1>

      <p>
        The pledge lives on the <Link to="/">home page</Link>.
      </p>
    </main>
  ),
});

function SiteError({ reset }: ErrorComponentProps) {
  const router = useRouter();

  return (
    <main className="lost box">
      <h1>Something went wrong.</h1>

      <p>The page couldn't load. Please try again in a moment.</p>

      <button
        type="button"
        onClick={() => {
          reset();
          void router.invalidate();
        }}
      >
        Try again
      </button>
    </main>
  );
}

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>

      <body>
        {children}

        <footer className="back">
          <a href="https://frectonz.et">frectonz.et</a>
        </footer>

        <Scripts />
      </body>
    </html>
  );
}
