import Image from "next/image";
import { Check, Code2, Globe, ShieldCheck, Sparkles } from "lucide-react";
import { PageContainer } from "@/components/layout";
import {
  EditorialReveal,
  ParallaxLayer,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion";
import { AppButton } from "@/components/ui";
import styles from "./HeroSection.module.css";

export interface HeroSectionProps {
  imageSrc?: string;
}

export function HeroSection({
  imageSrc = "/images/hero-studio.jpg",
}: HeroSectionProps) {
  return (
    <section id="top" className={styles.hero}>
      <PageContainer>
        <div className={styles.grid}>
          <StaggerGroup immediate staggerDelay={0.075} className={styles.copy}>
            <StaggerItem y={14}>
              <span className={styles.eyebrow}>
                <span className={styles.eyebrowDot} aria-hidden="true" />
                DIGITAL SOLUTIONS FOR AMBITIOUS BUSINESSES
              </span>
            </StaggerItem>

            <StaggerItem y={18}>
              <h1 className={styles.title}>
                We build digital solutions that move your business{" "}
                <span className={styles.titleAccent}>forward.</span>
              </h1>
            </StaggerItem>

            <StaggerItem y={16}>
              <p className={styles.description}>
                From professional websites to custom applications and practical AI
                automation, Tolulopebuilds helps businesses and organisations work
                smarter, serve people better, and grow with technology.
              </p>
            </StaggerItem>

            <StaggerItem y={16}>
              <div className={styles.actions}>
                <AppButton variant="primary" pill href="/contact" showArrow>
                  Start a Project
                </AppButton>
                <AppButton variant="secondary" pill href="/services">
                  Explore Services
                </AppButton>
              </div>
            </StaggerItem>

            <StaggerItem y={14}>
              <div className={styles.metaRow}>
                <span className={styles.metaItem}>
                  <Check size={16} strokeWidth={2.2} aria-hidden="true" />
                  Websites &amp; custom apps
                </span>
                <span className={styles.metaItem}>
                  <Globe size={16} strokeWidth={2} aria-hidden="true" />
                  Serving businesses worldwide
                </span>
                <span className={styles.metaItem}>
                  <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
                  Clear scope, direct delivery
                </span>
              </div>
            </StaggerItem>
          </StaggerGroup>

          <EditorialReveal
            immediate
            direction="scale"
            delay={0.12}
            className={styles.stage}
          >
            <ParallaxLayer offset={24} className={styles.arc} ariaHidden />
            <ParallaxLayer
              offset={-18}
              className={styles.arcInner}
              ariaHidden
            />

            <ParallaxLayer
              offset={-22}
              className={`${styles.floatChip} ${styles.chipTop}`}
              ariaHidden
            >
              <span className={styles.chipIcon}>
                <Code2 size={15} strokeWidth={2} />
              </span>
              <span>Web &amp; Mobile Build</span>
            </ParallaxLayer>

            <ParallaxLayer
              offset={14}
              scaleRange={[0.985, 1.015]}
              className={styles.mediaFrame}
            >
              <Image
                src={imageSrc}
                alt="Tolulopebuilds founder working on a laptop in a bright minimalist studio"
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 48vw"
                className={styles.mediaArt}
              />
            </ParallaxLayer>

            <ParallaxLayer
              offset={-26}
              className={`${styles.floatChip} ${styles.chipBottom}`}
              ariaHidden
            >
              <span className={styles.chipIcon}>
                <Sparkles size={15} strokeWidth={2} />
              </span>
              <span>Automation &amp; AI</span>
            </ParallaxLayer>
          </EditorialReveal>
        </div>
      </PageContainer>
    </section>
  );
}
