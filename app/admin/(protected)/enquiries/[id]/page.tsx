import { notFound } from "next/navigation";
import { EnquiryDetailClient } from "@/components/admin/EnquiryDetailClient";
import { StateView } from "@/components/ui";
import { AuthServiceUnavailableError } from "@/lib/auth/cloudhike";
import { requireAdminPageSession } from "@/lib/auth/session";
import { getAdminEnquiryDetail } from "@/lib/db/queries/admin-enquiries";
import { enquiryIdSchema } from "@/lib/validation/admin-enquiries";

interface AdminEnquiryDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEnquiryDetailPage({
  params,
}: AdminEnquiryDetailPageProps) {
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

  const { id } = await params;
  const parsedId = enquiryIdSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  let detail;
  try {
    detail = await getAdminEnquiryDetail(parsedId.data);
  } catch {
    return (
      <StateView
        variant="error"
        title="We couldn’t load this information. Please try again."
        description="This enquiry could not be loaded right now."
      />
    );
  }

  if (!detail) {
    notFound();
  }

  const serializedEnquiry = {
    ...detail.enquiry,
    createdAt: detail.enquiry.createdAt.toISOString(),
    updatedAt: detail.enquiry.updatedAt.toISOString(),
    archivedAt: detail.enquiry.archivedAt
      ? detail.enquiry.archivedAt.toISOString()
      : null,
  };

  const serializedAuditEvents = detail.auditEvents.map((event) => ({
    ...event,
    createdAt: event.createdAt.toISOString(),
  }));

  return (
    <EnquiryDetailClient
      initialEnquiry={serializedEnquiry}
      initialAuditEvents={serializedAuditEvents}
    />
  );
}
