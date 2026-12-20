"use client";

import { useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";

function subscribe(onChange: () => void) {
  const interval = window.setInterval(onChange, 60_000);
  window.addEventListener("focus", onChange);
  return () => {
    window.clearInterval(interval);
    window.removeEventListener("focus", onChange);
  };
}

function getSnapshot() {
  return Math.max(0, new Date().getUTCFullYear() - siteConfig.experienceStartYear);
}

// Use a localized "since" fallback during SSR. Reading the clock after hydration
// keeps statically generated pages current without a rebuild or hydration mismatch.
const getServerSnapshot = () => null;

export function useExperienceYears() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
