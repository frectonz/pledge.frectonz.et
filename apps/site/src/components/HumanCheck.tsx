import { useEffect, useRef } from "react";

interface Turnstile {
  render(
    node: HTMLElement,
    options: { sitekey: string; callback: (token: string) => void; "expired-callback": () => void },
  ): string;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let script: Promise<Turnstile> | undefined;

const loadTurnstile = () =>
  (script ??= new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    tag.async = true;
    tag.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile didn't load.")));
    tag.onerror = () => reject(new Error("Turnstile didn't load."));
    document.head.append(tag);
  }));

export function HumanCheck({ sitekey, onToken }: { sitekey: string; onToken: (token: string | null) => void }) {
  const node = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let id: string | undefined;
    let cancelled = false;
    void loadTurnstile().then((turnstile) => {
      if (cancelled || !node.current) return;
      id = turnstile.render(node.current, { sitekey, callback: onToken, "expired-callback": () => onToken(null) });
    });
    return () => {
      cancelled = true;
      if (id) window.turnstile?.remove(id);
    };
  }, [sitekey, onToken]);

  return <div className="turnstile" ref={node} />;
}
