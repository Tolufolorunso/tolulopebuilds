import { ProspectsWorkspace } from "@/components/admin/ProspectsWorkspace";
import { StateView } from "@/components/ui";
import { isGeminiProspectingConfigured } from "@/lib/ai/prospecting";
import { AuthServiceUnavailableError } from "@/lib/auth/supabase";
import { requireAdminPageSession } from "@/lib/auth/session";
import { isResendConfigured } from "@/lib/email/resend";

export default async function AdminProspectsPage() {
  try {
    await requireAdminPageSession();
  } catch (error) {
    if (error instanceof AuthServiceUnavailableError) {
      return (
        <StateView
          variant="error"
          title="Admin dashboard temporarily unavailable"
          description={error.message}
        />
      );
    }
    throw error;
  }

  return (
    <ProspectsWorkspace
      geminiConfigured={isGeminiProspectingConfigured()}
      resendConfigured={isResendConfigured()}
    />
  );
}
