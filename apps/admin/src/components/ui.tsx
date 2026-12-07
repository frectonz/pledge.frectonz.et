import { useState } from "react";

export const errorMessage = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong.");

export function useAction<A extends unknown[]>(action: (...args: A) => Promise<unknown>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (...args: A) => {
    setPending(true);
    setError(null);
    try {
      await action(...args);
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    } finally {
      setPending(false);
    }
  };

  return { run, pending, error, setError };
}

export function ErrorText({ error }: { error: string | null }) {
  if (!error) return null;

  return (
    <p className="error" role="alert">
      {error}
    </p>
  );
}

export function SubmitButton({
  pending,
  label,
  pendingLabel = "Saving",
}: {
  pending: boolean;
  label: string;
  pendingLabel?: string;
}) {
  return (
    <div>
      <button type="submit" disabled={pending}>
        {pending ? pendingLabel : label}
      </button>
    </div>
  );
}

export const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim() || null;
