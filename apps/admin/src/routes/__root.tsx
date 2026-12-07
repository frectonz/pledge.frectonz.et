import {
  createRootRoute,
  type ErrorComponentProps,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import { errorMessage } from "~/components/ui";
import styles from "~/styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "robots", content: "noindex" },
      { title: "Pledge Admin" },
    ],
    links: [
      { rel: "stylesheet", href: styles },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  component: () => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>

      <body>
        <nav className="top box">
          <Link to="/" className="brand">
            Pledge Admin
          </Link>
          <Link to="/" activeOptions={{ exact: true }}>
            Donations
          </Link>
          <Link to="/charities">Charities</Link>
          <Link to="/recommendations">Recommendations</Link>
        </nav>

        <main>
          <Outlet />
        </main>

        <Scripts />
      </body>
    </html>
  ),
  errorComponent: AdminError,
  notFoundComponent: () => (
    <p className="box empty">
      Nothing here. Back to <Link to="/">donations</Link>.
    </p>
  ),
});

function AdminError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();

  return (
    <div className="box empty">
      <p className="error" role="alert">
        {errorMessage(error)}
      </p>

      <button
        type="button"
        onClick={() => {
          reset();
          void router.invalidate();
        }}
      >
        Try again
      </button>
    </div>
  );
}
