import { ChevronDown } from "lucide-react";
import styles from "./FaqAccordion.module.css";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqAccordionProps {
  items: FaqItem[];
  className?: string;
}

export function FaqAccordion({ items, className }: FaqAccordionProps) {
  if (items.length === 0) return null;

  return (
    <div className={`${styles.list} ${className ?? ""}`.trim()}>
      {items.map((item) => (
        <details key={item.question} className={styles.item}>
          <summary className={styles.summary}>
            <span>{item.question}</span>
            <span className={styles.icon} aria-hidden="true">
              <ChevronDown size={16} strokeWidth={2.2} />
            </span>
          </summary>
          <p className={styles.answer}>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
