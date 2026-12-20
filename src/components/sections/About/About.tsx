"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";

import { siteConfig } from "@/config/site";
import Tag from "@/components/ui/Tag/Tag";
import HeroActions from "@/components/sections/Hero/HeroActions";
import { useReveal } from "@/lib/useReveal";
import { useExperienceYears } from "@/lib/useExperienceYears";
import styles from "./about.module.scss";

const STACK_GROUPS = ["mobile", "web", "websites", "tools"] as const;

export default function About() {
  const t = useTranslations("about");
  const years = useExperienceYears();
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef);

  return (
    <div className={styles.about} ref={rootRef}>
      <h1 className={styles.title}>{t("title")}</h1>

      {/* --- Intro --- */}
      <section className={styles.intro} data-reveal>
        <p className={styles.intro_lead}>{t("intro.heading")}</p>
        <p className={styles.intro_text}>{t("intro.p1")}</p>
        <p className={styles.intro_text}>{t("intro.p3")}</p>
      </section>

      {/* --- Combined experience --- */}
      <section className={styles.block}>
        <h2 className={styles.block_heading} data-reveal>
          {t("experience.heading")}
        </h2>
        <div className={styles.track} data-reveal>
          <span className={styles.track_value}>
            {years === null ? siteConfig.experienceStartYear : `${years}+`}
            <span className={styles.track_unit}>
              {years === null
                ? t("experience.since")
                : t("experience.unit", { years })}
            </span>
          </span>
          <div>
            <p className={styles.track_label}>{t("experience.label")}</p>
            <p className={styles.track_desc}>{t("experience.desc")}</p>
          </div>
        </div>
      </section>

      {/* --- Stack by category --- */}
      <section className={styles.block}>
        <h2 className={styles.block_heading} data-reveal>
          {t("stack.heading")}
        </h2>
        <div className={styles.groups}>
          {STACK_GROUPS.map((group) => (
            <div className={styles.group} key={group} data-reveal>
              <p className={styles.group_label}>{t(`stack.${group}`)}</p>
              <ul className={styles.group_tags}>
                {siteConfig.skills[group].map((tech) => (
                  <Tag key={tech}>{tech}</Tag>
                ))}
                <Tag muted>{t("stack.more")}</Tag>
              </ul>
            </div>
          ))}
        </div>
        <p className={styles.stack_note} data-reveal>
          {t("stack.note")}
        </p>
      </section>

      {/* --- CTA (reuses the hero actions) --- */}
      <section className={styles.cta} data-reveal>
        <p className={styles.cta_line}>{t("ctaLine")}</p>
        <HeroActions />
      </section>
    </div>
  );
}
