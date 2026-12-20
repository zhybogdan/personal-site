"use client";

import { useTranslations } from "next-intl";

import Button from "@/components/ui/Button/Button";
import ContactPanel from "@/components/ui/ContactPanel/ContactPanel";
import styles from "./heroActions.module.scss";

export default function HeroActions() {
  const t = useTranslations("hero");

  return (
    <div className={styles.actions}>
      <Button href="/portfolio" magnetic>
        {t("cta")}
      </Button>

      <ContactPanel />
    </div>
  );
}
