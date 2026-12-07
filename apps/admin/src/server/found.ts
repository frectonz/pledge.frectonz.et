import { notFound } from "@tanstack/react-router";

export const found = <T>(value: T | null): T => {
  if (value === null) throw notFound();

  return value;
};
