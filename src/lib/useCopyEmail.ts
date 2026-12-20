"use client";

import { useEffect, useRef, useState } from "react";

import { siteConfig } from "@/config/site";

/**
 * Copies the site email to the clipboard and exposes a short-lived `copied`
 * flag for confirmation UI. Pair with a `mailto:` href so users with a mail
 * client still get the compose window.
 */
export function useCopyEmail() {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  const resetCopy = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setCopied(false);
    setCopyError(false);
  };

  const copyEmail = async () => {
    resetCopy();
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      timeoutRef.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyError(true);
    }
  };

  return { copied, copyError, copyEmail, resetCopy };
}
