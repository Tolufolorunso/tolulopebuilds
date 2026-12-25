import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Section } from "@/components/layout";
import { AppButton, StateView } from "@/components/ui";
import { getAdminSessionResult } from "@/lib/auth/session";

async function ProtectedAdminGate({ children }: { children: ReactNode }) {
  const result = await getAdminSessionResult();

  if (result.status === "unavailable") {
    return (
      <Section tone="surface">
        <StateView
          variant="error"
          title="Admin dashboard temporarily unavailable"
          description={result.message}
          action={
            <AppButton variant="primary" pill href="/admin/login">
              Back to Sign in
            </AppButton>
          }
        />
      </Section>
    );
  }

  if (result.status !== "authenticated") {
    redirect("/admin/login");
  }

  return <AdminShell admin={result.admin}>{children}</AdminShell>;
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <Section tone="surface">
          <StateView
            variant="loading"
            title="Loading studio dashboard"
            description="Verifying your admin session."
          />
        </Section>
      }
    >
      <ProtectedAdminGate>{children}</ProtectedAdminGate>
    </Suspense>
  );
}
