"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FormField, SelectField } from "@/components/forms";
import { AppButton, StateView, StatusBadge, SurfaceCard } from "@/components/ui";
import { CONTACT_SERVICE_OPTIONS } from "@/lib/config/contact";
import {
  ENQUIRY_STATUS_META,
  ENQUIRY_STATUS_OPTIONS,
  formatAdminDate,
} from "@/lib/config/enquiries";
import type { EnquiryStatus } from "@/lib/db/schema";
import styles from "./EnquiriesWorkspace.module.css";

interface EnquiryRow {
  id: string;
  fullName: string;
  email: string;
  company: string | null;
  country: string;
  service: string;
  status: EnquiryStatus;
  createdAt: string;
}

interface EnquiriesResponse {
  success: boolean;
  items?: EnquiryRow[];
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  error?: string;
}

const SERVICE_FILTER_OPTIONS = CONTACT_SERVICE_OPTIONS.map((item) => ({
  value: item,
  label: item,
}));

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

export function EnquiriesWorkspace() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [service, setService] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<EnquiryRow[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [search]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("q", debouncedSearch);
    if (status) params.set("status", status);
    if (service) params.set("service", service);
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("pageSize", "20");
    return params.toString();
  }, [debouncedSearch, status, service, fromDate, toDate, sort, page]);

  const requestKey = `${queryString}&_r=${reloadNonce}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(`/api/admin/enquiries?${queryString}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload = (await response.json().catch(() => null)) as EnquiriesResponse | null;
        if (controller.signal.aborted) return;

        if (!response.ok || !payload?.success) {
          setError(
            payload?.error ??
              "We couldn’t load this information. Please try again."
          );
          setLoadedKey(requestKey);
          return;
        }

        setItems(payload.items ?? []);
        setTotal(payload.total ?? 0);
        setTotalPages(payload.totalPages ?? 1);
        setError(null);
        setLoadedKey(requestKey);
      } catch {
        if (controller.signal.aborted) return;
        setError("We couldn’t load this information. Please try again.");
        setLoadedKey(requestKey);
      }
    }

    void load();
    return () => controller.abort();
  }, [queryString, requestKey]);

  const hasActiveFilters = Boolean(
    debouncedSearch || status || service || fromDate || toDate || sort !== "newest"
  );

  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setStatus("");
    setService("");
    setFromDate("");
    setToDate("");
    setSort("newest");
    setPage(1);
  }

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Enquiries</h1>
          <p className={styles.subtitle}>
            Search, filter, and manage incoming project enquiries.
          </p>
        </div>
      </div>

      <SurfaceCard tone="paper" className={styles.filtersCard}>
        <div className={styles.filterGrid}>
          <FormField
            id="enquiries-search"
            label="Search"
            placeholder="Name, email, company, or ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <SelectField
            id="enquiries-status"
            label="Status"
            placeholder="All statuses"
            options={ENQUIRY_STATUS_OPTIONS}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          />

          <SelectField
            id="enquiries-service"
            label="Service"
            placeholder="All services"
            options={SERVICE_FILTER_OPTIONS}
            value={service}
            onChange={(e) => {
              setService(e.target.value);
              setPage(1);
            }}
          />

          <FormField
            id="enquiries-from"
            type="date"
            label="From"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
          />

          <FormField
            id="enquiries-to"
            type="date"
            label="To"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
          />

          <SelectField
            id="enquiries-sort"
            label="Sort"
            required
            options={SORT_OPTIONS}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className={styles.filterActions}>
          <p className={styles.resultCount}>
            {loading
              ? "Loading enquiries..."
              : `${total} ${total === 1 ? "enquiry" : "enquiries"} found`}
          </p>
          {hasActiveFilters ? (
            <AppButton variant="text" onClick={resetFilters}>
              Reset filters
            </AppButton>
          ) : null}
        </div>
      </SurfaceCard>

      {loading ? (
        <SurfaceCard tone="paper">
          <StateView
            variant="loading"
            title="Loading enquiries"
            description="Fetching project enquiries from the studio database."
          />
        </SurfaceCard>
      ) : error ? (
        <SurfaceCard tone="paper">
          <StateView
            variant="error"
            title="We couldn’t load this information. Please try again."
            description={error}
            action={
              <AppButton
                variant="primary"
                pill
                onClick={() => setReloadNonce((n) => n + 1)}
              >
                Retry
              </AppButton>
            }
          />
        </SurfaceCard>
      ) : items.length === 0 ? (
        <SurfaceCard tone="paper">
          <StateView
            variant="empty"
            title={
              hasActiveFilters
                ? "No enquiries match your filters."
                : "No enquiries yet. New project enquiries will appear here."
            }
            description={
              hasActiveFilters
                ? "Try clearing or adjusting your search and filter criteria."
                : "Submissions from the public /contact form will appear here automatically."
            }
            action={
              hasActiveFilters ? (
                <AppButton variant="secondary" pill onClick={resetFilters}>
                  Clear filters
                </AppButton>
              ) : undefined
            }
          />
        </SurfaceCard>
      ) : (
        <>
          <SurfaceCard tone="paper" className={styles.desktopTableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Contact</th>
                  <th>Company</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const statusMeta = ENQUIRY_STATUS_META[item.status];
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className={styles.nameCell}>
                          <span className={styles.namePrimary}>
                            {item.fullName}
                          </span>
                          <span className={styles.nameEmail}>{item.email}</span>
                        </div>
                      </td>
                      <td>{item.company || "-"}</td>
                      <td>{item.service}</td>
                      <td>
                        <StatusBadge
                          tone={statusMeta.tone}
                          label={statusMeta.label}
                        />
                      </td>
                      <td>{formatAdminDate(item.createdAt)}</td>
                      <td>
                        <AppButton
                          variant="text"
                          href={`/admin/enquiries/${item.id}`}
                          showArrow
                        >
                          Open
                        </AppButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SurfaceCard>

          <div className={styles.mobileCards}>
            {items.map((item) => {
              const statusMeta = ENQUIRY_STATUS_META[item.status];
              return (
                <Link
                  key={item.id}
                  href={`/admin/enquiries/${item.id}`}
                  className={styles.mobileCardLink}
                >
                  <SurfaceCard tone="paper" interactive>
                    <div className={styles.mobileCardTop}>
                      <div className={styles.nameCell}>
                        <span className={styles.namePrimary}>
                          {item.fullName}
                        </span>
                        <span className={styles.nameEmail}>{item.email}</span>
                      </div>
                      <StatusBadge
                        tone={statusMeta.tone}
                        label={statusMeta.label}
                      />
                    </div>
                    <p className={styles.mobileMeta}>
                      {item.service}
                      {item.company ? ` • ${item.company}` : ""} •{" "}
                      {item.country} • {formatAdminDate(item.createdAt)}
                    </p>
                  </SurfaceCard>
                </Link>
              );
            })}
          </div>

          <div className={styles.pagination}>
            <p className={styles.pageInfo}>
              Page {page} of {totalPages}
            </p>
            <div className={styles.pageButtons}>
              <AppButton
                variant="secondary"
                size="small"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </AppButton>
              <AppButton
                variant="secondary"
                size="small"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </AppButton>
            </div>
          </div>
        </>
      )}
    </>
  );
}
