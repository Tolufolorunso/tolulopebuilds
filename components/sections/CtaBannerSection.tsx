import { Section } from "@/components/layout";
import { ScrollScaleSection } from "@/components/motion";
import { AppButton } from "@/components/ui";
import styles from "./CtaBannerSection.module.css";

export function CtaBannerSection() {
  return (
    <Section tone="paper" className={styles.section}>
      <ScrollScaleSection>
        <div className={styles.banner}>
          <div className={styles.copy}>
            <h2 className={styles.title}>Have a project in mind?</h2>
            <p className={styles.description}>
              Tell us what you are trying to achieve. We will review the details
              and discuss the next step.
            </p>
          </div>
          <div className={styles.action}>
            <AppButton variant="inverted" pill href="/contact" showArrow>
              Start a Project
            </AppButton>
          </div>
        </div>
      </ScrollScaleSection>
    </Section>
  );
}
