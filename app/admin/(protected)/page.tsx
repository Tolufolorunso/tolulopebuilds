import Link from "next/link";
import { AppButton, StateView, StatusBadge, SurfaceCard } from "@/components/ui";
import {
  AuthServiceUnavailableError,
} from "@/lib/auth/cloudhike";
import { requireAdminPageSession } from "@/lib/auth/session";
import {
  ENQUIRY_STATUS_META,
  formatAdminDate,
} from "@/lib/config/enquiries";
import { getAdminDashboardOverview } from "@/lib/db/queries/admin-enquiries";
import styles from "./admin.module.css";

export default async function AdminOverviewPage() {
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

  let overview;
  try {
    overview = await getAdminDashboardOverview();
  } catch {
    return (
      <StateView
        variant="error"
        title="We couldn’t load this information. Please try again."
        description="The dashboard overview is temporarily unavailable."
      />
    );
  }

  const { counts, recentEnquiries, enquiriesByService } = overview;

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Studio Overview</h1>
          <p className={styles.subtitle}>
            Live operational summary of project enquiries and published portfolio work.
          </p>
        </div>
        <AppButton variant="primary" pill href="/admin/enquiries" showArrow>
          View Enquiries
        </AppButton>
      </div>

      <div className={styles.kpiGrid}>
        <SurfaceCard tone="paper">
          <p className={styles.kpiLabel}>Total Enquiries</p>
          <p className={styles.kpiValue}>{counts.total}</p>
        </SurfaceCard>
        <SurfaceCard tone="paper">
          <p className={styles.kpiLabel}>New</p>
          <p className={styles.kpiValue}>{counts.newCount}</p>
        </SurfaceCard>
        <SurfaceCard tone="paper">
          <p className={styles.kpiLabel}>In Progress</p>
          <p className={styles.kpiValue}>{counts.inProgressCount}</p>
        </SurfaceCard>
        <SurfaceCard tone="paper">
          <p className={styles.kpiLabel}>Won</p>
          <p className={styles.kpiValue}>{counts.wonCount}</p>
        </SurfaceCard>
        <SurfaceCard tone="paper">
          <p className={styles.kpiLabel}>Published Projects</p>
          <p className={styles.kpiValue}>{counts.publishedProjectsCount}</p>
        </SurfaceCard>
      </div>

      <div className={styles.sectionGrid}>
        <SurfaceCard tone="paper">
          <div className={styles.sectionHeadingRow}>
            <h2 className={styles.sectionTitle}>Recent Enquiries</h2>
            <AppButton variant="text" href="/admin/enquiries" showArrow>
              All Enquiries
            </AppButton>
          </div>

          {recentEnquiries.length === 0 ? (
            <StateView
              variant="empty"
              title="No enquiries yet. New project enquiries will appear here."
              description="Once visitors submit the public contact form, recent enquiries will appear in this list."
            />
          ) : (
            <ul className={styles.recentList}>
              {recentEnquiries.map((enquiry) => {
                const statusMeta = ENQUIRY_STATUS_META[enquiry.status];
                return (
                  <li key={enquiry.id}>
                    <Link
                      href={`/admin/enquiries/${enquiry.id}`}
                      className={styles.recentItem}
                    >
                      <div className={styles.recentPrimary}>
                        <p className={styles.recentName}>{enquiry.fullName}</p>
                        <p className={styles.recentMeta}>
                          {enquiry.service} • {enquiry.country} •{" "}
                          {formatAdminDate(enquiry.createdAt)}
                        </p>
                      </div>
                      <StatusBadge
                        tone={statusMeta.tone}
                        label={statusMeta.label}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </SurfaceCard>

        <SurfaceCard tone="paper">
          <div className={styles.sectionHeadingRow}>
            <h2 className={styles.sectionTitle}>Enquiries by Service</h2>
          </div>

          {enquiriesByService.length === 0 ? (
            <StateView
              variant="empty"
              title="No service breakdown yet"
              description="Service counts will appear automatically as enquiries arrive."
            />
          ) : (
            <ul className={styles.serviceList}>
              {enquiriesByService.map((entry) => (
                <li key={entry.service} className={styles.serviceRow}>
                  <span>{entry.service}</span>
                  <span className={styles.serviceCount}>{entry.count}</span>
                </li>
              ))}
            </ul>
          )}
        </SurfaceCard>
      </div>
    </>
  );
}
