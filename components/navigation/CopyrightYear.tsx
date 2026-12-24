"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** Renders the current year dynamically on the client so static/cached server shells remain valid under cacheComponents. */
export function CopyrightYear({ fallbackYear }: { fallbackYear: number }) {
  const year = useSyncExternalStore(
    noopSubscribe,
    () => new Date().getFullYear(),
    () => fallbackYear
  );
  return <span>{year}</span>;
}
