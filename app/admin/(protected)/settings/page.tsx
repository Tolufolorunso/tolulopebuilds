import { SettingsForm } from "@/components/admin/SettingsForm";
import { StateView } from "@/components/ui";
import { AuthServiceUnavailableError } from "@/lib/auth/supabase";
import { requireAdminPageSession } from "@/lib/auth/session";
import { DatabaseUnavailableError } from "@/lib/db/errors";
import { getAdminSiteSettings } from "@/lib/db/queries/admin-settings";
import { isResendConfigured } from "@/lib/email/resend";

export default async function AdminSettingsPage() {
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

  let snapshot;
  try {
    snapshot = await getAdminSiteSettings();
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return (
        <StateView
          variant="error"
          title="Settings unavailable"
          description="We couldn't load this information. Please try again."
        />
      );
    }
    return (
      <StateView
        variant="error"
        title="Settings unavailable"
        description="We couldn't load this information. Please try again."
      />
    );
  }

  return (
    <SettingsForm
      initialSettings={snapshot.settings}
      initialHasPersistedRow={snapshot.hasPersistedRow}
      envFallbackConfigured={snapshot.envFallbackConfigured}
      emailNotificationsConfigured={isResendConfigured()}
    />
  );
}
