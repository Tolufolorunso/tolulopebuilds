import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/admin/ResetPasswordForm";
import {
  createSupabaseServerClient,
  hasSupabaseAuthCookie,
} from "@/lib/auth/supabase";

interface ResetPasswordPageProps {
  searchParams: Promise<{ token_hash?: string | string[]; error?: string | string[] }>;
}

async function ResetPasswordGate({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string | string[]; error?: string | string[] }>;
}) {
  const resolved = await searchParams;
  const rawTokenHash = Array.isArray(resolved.token_hash)
    ? resolved.token_hash[0]
    : resolved.token_hash;
  const rawError = Array.isArray(resolved.error)
    ? resolved.error[0]
    : resolved.error;
  const tokenHash = rawTokenHash?.trim() ?? "";

  let hasSession = false;
  if (!tokenHash && (await hasSupabaseAuthCookie())) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data } = await supabase.auth.getUser();
      hasSession = Boolean(data.user?.id);
    } catch {
      hasSession = false;
    }
  }

  return (
    <ResetPasswordForm
      tokenHash={tokenHash}
      hasSession={hasSession}
      linkError={rawError === "invalid_link"}
    />
  );
}

export default function AdminResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <Suspense fallback={<ResetPasswordForm tokenHash="" hasSession={false} />}>
      <ResetPasswordGate searchParams={searchParams} />
    </Suspense>
  );
}
