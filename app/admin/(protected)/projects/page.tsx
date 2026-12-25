import { ProjectsWorkspace } from "@/components/admin/ProjectsWorkspace";
import { StateView } from "@/components/ui";
import { AuthServiceUnavailableError } from "@/lib/auth/cloudhike";
import { requireAdminPageSession } from "@/lib/auth/session";

export default async function AdminProjectsPage() {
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

  return <ProjectsWorkspace />;
}
