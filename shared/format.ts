import type { Currency } from "./model";

const number = (cents: number, digits: { minimumFractionDigits: number; maximumFractionDigits: number }) =>
  (cents / 100).toLocaleString("en-US", digits);

const exact = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

export const usd = (cents: number) => `$${number(cents, exact)}`;

export const etb = (cents: number) => `${number(cents, exact)} ETB`;

export const money = (cents: number, currency: Currency) => (currency === "USD" ? usd(cents) : etb(cents));

export const usdShort = (cents: number) =>
  `$${number(cents, cents % 100 === 0 ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : exact)}`;

export const etbShort = (cents: number) =>
  `${number(cents, { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ETB`;

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

export const day = (iso: string, month: "long" | "short" = "long") =>
  utc(iso).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: "UTC" });

export const month = (yyyyMm: string) =>
  utc(`${yyyyMm}-01`).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
