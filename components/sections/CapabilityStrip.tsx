import { PageContainer } from "@/components/layout/PageContainer";
import { EditorialReveal } from "@/components/motion";
import styles from "./CapabilityStrip.module.css";

const CAPABILITIES = [
  "Websites",
  "Web applications",
  "Mobile applications",
  "AI solutions",
  "Business automation",
];

export function CapabilityStrip() {
  return (
    <section className={styles.strip} aria-label="Core capabilities">
      <PageContainer>
        <div className={styles.inner}>
          <EditorialReveal direction="up" distance={12} duration={0.5}>
            <span className={styles.label}>Core capabilities</span>
          </EditorialReveal>
          <ul className={styles.list}>
            {CAPABILITIES.map((item, index) => (
              <li key={item}>
                <EditorialReveal
                  direction="up"
                  distance={12}
                  duration={0.5}
                  delay={0.04 + index * 0.055}
                  className={styles.item}
                >
                  <span className={styles.dot} aria-hidden="true" />
                  <span>{item}</span>
                </EditorialReveal>
              </li>
            ))}
          </ul>
        </div>
      </PageContainer>
    </section>
  );
}
