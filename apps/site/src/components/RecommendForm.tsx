import { firstIssue, RecommendationInput } from "@shared/model";
import { useServerFn } from "@tanstack/react-start";
import { type SubmitEvent, useState } from "react";
import { recommend } from "~/server/recommend";
import { HumanCheck } from "./HumanCheck";

type Status = { kind: "idle" | "sending" | "sent" } | { kind: "error"; message: string };

export function RecommendForm({ sitekey }: { sitekey: string }) {
  const send = useServerFn(recommend);
  const [token, setToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = RecommendationInput.safeParse({
      charityName: form.get("charityName"),
      website: form.get("website"),
      contact: form.get("contact"),
      message: form.get("message"),
      turnstileToken: token ?? "",
    });
    if (!input.success) return setStatus({ kind: "error", message: firstIssue(input.error) });

    setStatus({ kind: "sending" });
    try {
      await send({ data: input.data });
      setStatus({ kind: "sent" });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Something went wrong." });
    }
    setToken(null);
    setAttempt((n) => n + 1);
  };

  if (status.kind === "sent") {
    return (
      <div className="next box">
        <h2>Thank you!</h2>
        <p>I'll take a look.</p>
        <button type="button" className="ghost" onClick={() => setStatus({ kind: "idle" })}>
          Recommend another
        </button>
      </div>
    );
  }

  return (
    <form className="next box" onSubmit={submit}>
      <h2>Where should it go next?</h2>

      <p>Recommend a charity, especially one working in Ethiopia.</p>

      <div className="grid">
        <label>
          Charity name
          <input name="charityName" required maxLength={200} />
        </label>
        <label>
          Website (optional)
          <input name="website" type="url" maxLength={500} placeholder="https://" />
        </label>
        <label className="full">
          How to reach them
          <textarea name="contact" required rows={3} maxLength={2000} placeholder="Phone, email, Telegram or address" />
        </label>
        <label className="full">
          Why this one?
          <textarea name="message" rows={3} maxLength={4000} />
        </label>
      </div>

      <HumanCheck key={attempt} sitekey={sitekey} onToken={setToken} />

      {status.kind === "error" && (
        <p className="error" role="alert">
          {status.message}
        </p>
      )}

      <button type="submit" disabled={status.kind === "sending"}>
        {status.kind === "sending" ? "Sending" : "Recommend"}
      </button>
    </form>
  );
}
