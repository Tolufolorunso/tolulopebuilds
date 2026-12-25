import { PublicShell } from "@/components/navigation";
import { Section } from "@/components/layout";
import { AppButton, StateView } from "@/components/ui";

export default function NotFound() {
  return (
    <PublicShell>
      <Section tone="paper">
        <StateView
          variant="empty"
          title="Page not found"
          description="The page you are looking for does not exist or is no longer available. You can return to the homepage or explore our services."
          action={
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "var(--space-3)",
              }}
            >
              <AppButton variant="primary" pill href="/" showArrow>
                Back to Home
              </AppButton>
              <AppButton variant="secondary" pill href="/services">
                Explore Services
              </AppButton>
            </div>
          }
        />
      </Section>
    </PublicShell>
  );
}
