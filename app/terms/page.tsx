import Link from "next/link";
import { PageHero, Section } from "@/components/layout";
import { PublicShell } from "@/components/navigation";
import { ScrollReveal } from "@/components/ui";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "../privacy/legal.module.css";

export const metadata = buildPageMetadata({
  title: "Terms of Use",
  description:
    "Website terms governing use of the Tolulopebuilds website and project enquiry form.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PublicShell>
      <PageHero
        eyebrow="Legal"
        title="Terms of Use"
        description="These terms describe how you may use the Tolulopebuilds website and clarify how project enquiries and agreements work."
      />

      <Section tone="paper">
        <ScrollReveal>
          <article className={styles.article}>
          <section className={styles.block}>
            <h2 className={styles.heading}>1. Use of this website</h2>
            <p className={styles.paragraph}>
              This website provides general information about Tolulopebuilds, our
              digital services, and published work. By accessing or using this
              site, you agree to use it lawfully and not to attempt automated
              scraping, spam submissions, denial-of-service activity, or
              unauthorised access to private routes or APIs.
            </p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.heading}>
              2. Enquiries do not create a binding contract
            </h2>
            <p className={styles.paragraph}>
              Submitting an enquiry through our{" "}
              <Link href="/contact" className={styles.inlineLink}>
                contact form
              </Link>{" "}
              starts a conversation about your project and does not create a
              binding commercial agreement, guarantee availability, or establish
              fixed pricing. Any paid project engagement begins only after both
              parties agree in writing to a specific scope, deliverables,
              timeline, and fee structure.
            </p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.heading}>3. Intellectual property</h2>
            <p className={styles.paragraph}>
              Unless stated otherwise, the text, branding, layout, and original
              assets published on this website belong to Tolulopebuilds. You may
              browse and link to public pages for legitimate reference, but you
              may not copy, republish, or misrepresent our brand or materials as
              your own without written permission.
            </p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.heading}>4. Accuracy and availability</h2>
            <p className={styles.paragraph}>
              We aim to keep website descriptions accurate and the site reliably
              available, but content is provided on an &ldquo;as is&rdquo; basis
              without warranties of uninterrupted availability or fitness for a
              particular purpose. Published projects are labelled honestly by
              project type (client, concept, or internal).
            </p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.heading}>5. Privacy</h2>
            <p className={styles.paragraph}>
              Information submitted through this website is handled in accordance
              with our{" "}
              <Link href="/privacy" className={styles.inlineLink}>
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.heading}>6. Updates to these terms</h2>
            <p className={styles.paragraph}>
              We may revise these Terms of Use from time to time. Continued use
              of the website after changes are posted indicates acceptance of the
              updated terms.
            </p>
          </section>
          </article>
        </ScrollReveal>
      </Section>
    </PublicShell>
  );
}
