"use client";

import { useId, useRef } from "react";
import { useTranslations } from "next-intl";
import { FaTelegramPlane } from "react-icons/fa";
import { FiArrowUpRight, FiCheck, FiCopy, FiMail, FiX } from "react-icons/fi";

import { siteConfig } from "@/config/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { useCopyEmail } from "@/lib/useCopyEmail";
import { cn } from "@/lib/cn";
import styles from "./contactPanel.module.scss";

const icons = { telegram: FaTelegramPlane, email: FiMail };

export default function ContactPanel() {
  const t = useTranslations("contact");
  const a11y = useTranslations("a11y");
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const previousOverflow = useRef<string | null>(null);
  const backdropPointer = useRef(false);
  const { copied, copyError, copyEmail, resetCopy } = useCopyEmail();

  function unlockScroll() {
    if (previousOverflow.current !== null) {
      document.documentElement.style.overflow = previousOverflow.current;
      previousOverflow.current = null;
    }
  }

  const { contextSafe } = useGSAP(
    () => () => {
      animationRef.current?.kill();
      dialogRef.current?.close();
      unlockScroll();
    },
    { scope: dialogRef },
  );

  const open = () =>
    contextSafe(() => {
      const dialog = dialogRef.current;
      const card = cardRef.current;
      if (!dialog || !card || dialog.open) return;
      resetCopy();
      animationRef.current?.kill();
      previousOverflow.current = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
      dialog.showModal();
      dialog
        .querySelector<HTMLAnchorElement>("a")
        ?.focus({ preventScroll: true });

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const mobile = window.matchMedia("(max-width: 576px)").matches;
      animationRef.current = gsap
        .timeline()
        .fromTo(
          dialog,
          { "--shade": 0 },
          { "--shade": 1, duration: reduced ? 0.1 : 0.26 },
          0,
        )
        .fromTo(
          card,
          { opacity: 0, y: reduced ? 0 : mobile ? 64 : 20 },
          {
            opacity: 1,
            y: 0,
            duration: reduced ? 0.1 : 0.28,
            ease: "power2.out",
          },
          0,
        )
        .fromTo(
          card.querySelectorAll("[data-contact-row]"),
          { opacity: 0, y: reduced ? 0 : 8 },
          {
            opacity: 1,
            y: 0,
            stagger: reduced ? 0 : 0.045,
            duration: reduced ? 0.1 : 0.2,
          },
          reduced ? 0 : 0.08,
        );
    })();

  const close = () =>
    contextSafe(() => {
      const dialog = dialogRef.current;
      if (!dialog?.open) return;
      animationRef.current?.kill();
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const mobile = window.matchMedia("(max-width: 576px)").matches;
      animationRef.current = gsap
        .timeline({
          onComplete: () => {
            dialog.close();
            // The close event fires a frame later; reopening before it would
            // save the locked overflow as the value to restore.
            unlockScroll();
          },
        })
        .to(dialog, { "--shade": 0, duration: reduced ? 0.1 : 0.18 }, 0)
        .to(
          cardRef.current,
          {
            opacity: 0,
            y: reduced ? 0 : mobile ? 40 : 12,
            duration: reduced ? 0.1 : 0.18,
            ease: "power2.in",
          },
          0,
        );
    })();

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={cn(styles.trigger, "hover-cursor")}
        aria-haspopup="dialog"
        aria-controls={id}
        onClick={open}
      >
        {t("trigger")} <FiArrowUpRight aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        id={id}
        className={styles.dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        data-lenis-prevent
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const controls = event.currentTarget.querySelectorAll<HTMLElement>(
            "a[href], button:not(:disabled)",
          );
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
        onClose={() => {
          // Ignore a late event from a previous close if already reopened.
          if (dialogRef.current?.open) return;
          unlockScroll();
          triggerRef.current?.focus({ preventScroll: true });
        }}
        onPointerDown={(event) => {
          backdropPointer.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (backdropPointer.current && event.target === event.currentTarget)
            close();
          backdropPointer.current = false;
        }}
      >
        <div ref={cardRef} className={styles.card}>
          <button
            type="button"
            className={cn(styles.close, "hover-cursor")}
            aria-label={t("close")}
            onClick={close}
          >
            <FiX aria-hidden="true" />
          </button>
          <p className={styles.eyebrow}>{t("eyebrow")}</p>
          <h2 id={`${id}-title`} className={styles.title}>
            {t("title")}
            <span aria-hidden="true">.</span>
          </h2>
          <p id={`${id}-description`} className={styles.description}>
            {t("description")}
          </p>
          <div className={styles.channels}>
            {siteConfig.contactChannels.map((channel, index) => {
              const Icon = icons[channel.key];
              return (
                <a
                  key={channel.key}
                  href={channel.href}
                  className={cn(
                    styles.channel,
                    index === 0 && styles.primary,
                    "hover-cursor",
                  )}
                  target={channel.external ? "_blank" : undefined}
                  rel={channel.external ? "noopener noreferrer" : undefined}
                  aria-label={
                    channel.external
                      ? `${t(`${channel.key}.label`)}, ${a11y("opensInNewTab")}`
                      : undefined
                  }
                  data-contact-row
                >
                  <span className={styles.icon}>
                    <Icon aria-hidden="true" />
                  </span>
                  <span className={styles.channelText}>
                    <span className={styles.channelName}>
                      {t(`${channel.key}.label`)}
                    </span>
                    <span className={styles.channelHint}>
                      {t(`${channel.key}.hint`)}
                    </span>
                  </span>
                  <FiArrowUpRight className={styles.arrow} aria-hidden="true" />
                </a>
              );
            })}
          </div>
          <div className={styles.copySection}>
            <div className={styles.copyRow}>
              <span className={styles.address}>{siteConfig.email}</span>
              <button
                type="button"
                className={cn(styles.copy, "hover-cursor")}
                onClick={copyEmail}
                aria-label={t("copyLabel")}
              >
                {copied ? (
                  <FiCheck aria-hidden="true" />
                ) : (
                  <FiCopy aria-hidden="true" />
                )}
                <span>{copied ? t("copied") : t("copy")}</span>
              </button>
            </div>
            <p className={styles.status} role="status" aria-live="polite">
              {copyError ? t("copyError") : copied ? t("copySuccess") : ""}
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
