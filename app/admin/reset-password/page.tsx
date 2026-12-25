import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/admin/ResetPasswordForm";

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

async function ResetPasswordGate({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const resolved = await searchParams;
  const rawToken = Array.isArray(resolved.token)
    ? resolved.token[0]
    : resolved.token;

  return <ResetPasswordForm token={rawToken?.trim() ?? ""} />;
}

export default function AdminResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <Suspense fallback={<ResetPasswordForm token="" />}>
      <ResetPasswordGate searchParams={searchParams} />
    </Suspense>
  );
}
