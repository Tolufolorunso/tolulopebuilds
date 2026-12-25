import Link from "next/link";
import { PageHero, Section } from "@/components/layout";
import { PublicShell } from "@/components/navigation";
import { ScrollReveal } from "@/components/ui";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./legal.module.css";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How Tolulopebuilds collects, stores, and handles project enquiry information submitted through this website.",
  path: "/privacy",
});

export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="This policy explains what personal information Tolulopebuilds collects through this website, why it is collected, and how you can ask for it to be updated or removed."
      />

      <Section tone="paper">
        <ScrollReveal>
          <article className={styles.article}>
          <section className={styles.block}>
            <h2 className={styles.heading}>1. Information you provide</h2>
            <p className={styles.paragraph}>
              When you submit a project enquiry through our{" "}
              <Link href="/contact" className={styles.inlineLink}>
                contact page
              </Link>
              , we collect the information you choose to enter in the form:
            </p>
            <ul className={styles.list}>
              <li>Full name and work email address</li>
              <li>Country and optional company or organisation name</li>
              <li>The service you are interested in and your project description</li>
              <li>
                Optional desired timeline and how you heard about Tolulopebuilds
              </li>
            </ul>
          </section>

          <section className={styles.block}>
            <h2 className={styles.heading}>2. How we use this information</h2>
            <p className={styles.paragraph}>
              We use your enquiry details solely to review your request,
              communicate with you about your potential project, and manage our
              studio follow-up workflow. We do not sell, rent, or trade your
              personal information to third parties, and we do not add you to
              unsolicited marketing lists.
            </p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.heading}>3. Storage and security</h2>
            <p className={styles.paragraph}>
              Submitted enquiries are stored in a private Postgres database
              accessible only to authorised studio administration. We apply
              server-side validation, spam filtering, and temporary request rate
              limiting to protect the contact endpoint from abuse. Request rate
              limiting uses transient network address checks in memory and is not
              sold or shared.
            </p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.heading}>4. Data retention and your choices</h2>
            <p className={styles.paragraph}>
              We keep enquiry records only as long as needed to respond to your
              request, maintain business records for active or past discussions,
              or comply with applicable legal obligations. You may request access
              to, correction of, or deletion of your enquiry information at any
              time by contacting us through the{" "}
              <Link href="/contact" className={styles.inlineLink}>
                contact page
              </Link>{" "}
              and noting your email address and request.
            </p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.heading}>5. External links</h2>
            <p className={styles.paragraph}>
              Where this website links to external services (such as an optional
              WhatsApp chat link or social profile), those external platforms
              operate under their own privacy policies and terms.
            </p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.heading}>6. Changes to this policy</h2>
            <p className={styles.paragraph}>
              We may update this Privacy Policy as our services or technical
              setup evolve. Any changes will be published directly on this page.
            </p>
          </section>
          </article>
        </ScrollReveal>
      </Section>
    </PublicShell>
  );
}
