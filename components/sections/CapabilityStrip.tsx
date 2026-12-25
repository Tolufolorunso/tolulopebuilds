import { PageContainer } from "@/components/layout/PageContainer";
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
          <span className={styles.label}>Core capabilities</span>
          <ul className={styles.list}>
            {CAPABILITIES.map((item) => (
              <li key={item} className={styles.item}>
                <span className={styles.dot} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </PageContainer>
    </section>
  );
}
