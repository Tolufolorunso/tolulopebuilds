"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { BookmarkPlus, ExternalLink, MapPin, Search } from "lucide-react";
import { FormField, SelectField } from "@/components/forms";
import { AppButton, StateView, StatusBadge, SurfaceCard } from "@/components/ui";
import {
  normalizeDomain,
  PROSPECT_STATUS_LABELS,
  PROSPECT_STATUSES,
} from "@/lib/config/prospects";
import type { AdminProspectRecord } from "@/lib/db/queries/admin-prospects";
import { ProspectDetailDrawer } from "./ProspectDetailDrawer";
import styles from "./ProspectsWorkspace.module.css";

export interface ProspectsWorkspaceProps {
  geminiConfigured: boolean;
  resendConfigured: boolean;
}

interface DiscoveredCandidate {
  businessName: string;
  category: string;
  locationQuery: string;
  address: string | null;
  mapsUrl: string | null;
  websiteUrl: string | null;
  phone: string | null;
  opportunityHint: string | null;
  recommendedService: string | null;
  fitScore: number;
  alreadySaved?: boolean;
}

interface SearchAttribution {
  title: string;
  url: string;
}

interface MapsAttribution {
  name: string;
  url: string;
  placeId?: string;
}

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...PROSPECT_STATUSES.map((status) => ({
    value: status,
    label: PROSPECT_STATUS_LABELS[status],
  })),
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "fit_desc", label: "Highest fit score" },
  { value: "oldest", label: "Oldest first" },
];

export function ProspectsWorkspace({
  geminiConfigured,
  resendConfigured,
}: ProspectsWorkspaceProps) {
  const [locationQuery, setLocationQuery] = useState("");
  const [category, setCategory] = useState("Private schools");
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [discoverError, setDiscoverError] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<DiscoveredCandidate[]>([]);
  const [mapsAttributions, setMapsAttributions] = useState<MapsAttribution[]>([]);
  const [searchAttributions, setSearchAttributions] = useState<SearchAttribution[]>([]);
  const [savingCandidateKey, setSavingCandidateKey] = useState<string | null>(null);

  const [items, setItems] = useState<AdminProspectRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [refreshTick, setRefreshTick] = useState(0);
  const [selected, setSelected] = useState<AdminProspectRecord | null>(null);
  const [globalNotice, setGlobalNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setDebouncedSearch(searchText.trim());
    }, 250);
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [searchText]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function fetchList() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: "20",
          status: statusFilter,
          sort: sortOrder,
        });
        if (debouncedSearch) params.set("q", debouncedSearch);

        const res = await fetch(`/api/admin/prospects?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = (await res.json().catch(() => null)) as {
          success?: boolean;
          error?: string;
          items?: AdminProspectRecord[];
          total?: number;
          totalPages?: number;
        } | null;

        if (cancelled) return;
        if (!res.ok || !data?.success || !data.items) {
          setListError(
            data?.error ?? "We couldn't load this information. Please try again."
          );
          setLoadingList(false);
          return;
        }

        setItems(data.items);
        setTotal(data.total ?? data.items.length);
        setTotalPages(data.totalPages ?? 1);
        setListError(null);
        setLoadingList(false);
      } catch (error) {
        if (cancelled || (error instanceof Error && error.name === "AbortError")) {
          return;
        }
        setListError("We couldn't load this information. Please try again.");
        setLoadingList(false);
      }
    }

    fetchList();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [page, debouncedSearch, statusFilter, sortOrder, refreshTick]);

  function reloadProspects() {
    setLoadingList(true);
    setListError(null);
    setRefreshTick((tick) => tick + 1);
  }

  function handleUseLocation() {
    if (!navigator.geolocation) {
      setDiscoverError("Geolocation is not supported in this browser.");
      return;
    }
    setLocating(true);
    setDiscoverError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        });
        if (!locationQuery.trim()) {
          setLocationQuery("Near my current location");
        }
        setLocating(false);
      },
      () => {
        setDiscoverError(
          "Could not access location permission. Type a city or neighbourhood instead."
        );
        setLocating(false);
      },
      { timeout: 10000 }
    );
  }

  async function handleDiscover(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (discovering) return;

    setDiscovering(true);
    setDiscoverError(null);
    setGlobalNotice(null);

    try {
      const res = await fetch("/api/admin/prospects/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationQuery: locationQuery.trim(),
          category: category.trim(),
          ...(coords ? { latitude: coords.latitude, longitude: coords.longitude } : {}),
          maxResults: 6,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        candidates?: DiscoveredCandidate[];
        mapsAttributions?: MapsAttribution[];
        searchAttributions?: SearchAttribution[];
      } | null;

      if (!res.ok || !data?.success) {
        setDiscoverError(
          data?.error ?? "Live business discovery is temporarily unavailable."
        );
        return;
      }

      setCandidates(data.candidates ?? []);
      setMapsAttributions(data.mapsAttributions ?? []);
      setSearchAttributions(data.searchAttributions ?? []);
    } catch {
      setDiscoverError("Network error during discovery. Please try again.");
    } finally {
      setDiscovering(false);
    }
  }

  async function handleSaveCandidate(candidate: DiscoveredCandidate, index: number) {
    const key = `${index}-${candidate.businessName}`;
    setSavingCandidateKey(key);
    setGlobalNotice(null);

    try {
      const res = await fetch("/api/admin/prospects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: candidate.businessName,
          category: candidate.category,
          locationQuery: candidate.locationQuery,
          address: candidate.address,
          mapsUrl: candidate.mapsUrl,
          websiteUrl: candidate.websiteUrl,
          phone: candidate.phone,
          opportunitySummary: candidate.opportunityHint,
          recommendedService: candidate.recommendedService,
          fitScore: candidate.fitScore,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        prospect?: AdminProspectRecord;
      } | null;

      if (!res.ok || !data?.success || !data.prospect) {
        setGlobalNotice({
          type: "error",
          text: data?.error ?? "Could not save this lead.",
        });
        return;
      }

      setCandidates((prev) =>
        prev.map((item, idx) =>
          idx === index ? { ...item, alreadySaved: true } : item
        )
      );
      setGlobalNotice({
        type: "success",
        text: `Saved ${data.prospect.businessName} to your pipeline.`,
      });
      reloadProspects();
    } catch {
      setGlobalNotice({ type: "error", text: "Network error saving lead." });
    } finally {
      setSavingCandidateKey(null);
    }
  }

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Business Prospecting Studio</h1>
          <p className={styles.subtitle}>
            Discover nearby businesses with Google Maps Grounding, check website
            gaps safely, and send human-approved outreach one lead at a time.
          </p>
        </div>
        <div className={styles.badgeRow}>
          <StatusBadge
            tone={geminiConfigured ? "success" : "neutral"}
            label={geminiConfigured ? "Gemini ready" : "Gemini not configured"}
          />
          <StatusBadge
            tone={resendConfigured ? "success" : "neutral"}
            label={resendConfigured ? "Resend ready" : "Resend optional"}
          />
        </div>
      </header>

      <div className={styles.stack}>
        {globalNotice ? (
          <div
            className={
              globalNotice.type === "success"
                ? styles.bannerSuccess
                : styles.bannerError
            }
            role={globalNotice.type === "error" ? "alert" : "status"}
          >
            {globalNotice.text}
          </div>
        ) : null}

        <SurfaceCard tone="paper">
          <h2 className={styles.sectionTitle}>Find businesses</h2>
          <p className={styles.sectionHint}>
            Search with Google Maps Grounding and Google Search. Only leads you
            explicitly click to save are stored in Postgres.
          </p>

          <form onSubmit={handleDiscover}>
            <div className={styles.discoverGrid}>
              <FormField
                id="discover-location"
                label="Location or area"
                placeholder="For example: Lekki Lagos, Manchester UK"
                value={locationQuery}
                required
                disabled={discovering}
                onChange={(e) => setLocationQuery(e.target.value)}
              />
              <FormField
                id="discover-category"
                label="Business category or sector"
                placeholder="For example: Private schools, dental clinics, NGOs"
                value={category}
                required
                disabled={discovering}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>

            <div className={styles.actionRow}>
              <AppButton
                type="submit"
                variant="primary"
                pill
                disabled={discovering || !geminiConfigured}
                loading={discovering}
              >
                <Search
                  size={16}
                  strokeWidth={2}
                  style={{ marginRight: 6 }}
                  aria-hidden="true"
                />
                {discovering ? "Searching..." : "Find Businesses"}
              </AppButton>
              <AppButton
                variant="secondary"
                pill
                disabled={locating || discovering}
                loading={locating}
                onClick={handleUseLocation}
              >
                <MapPin
                  size={16}
                  strokeWidth={2}
                  style={{ marginRight: 6 }}
                  aria-hidden="true"
                />
                {coords ? "Location attached" : "Use my location"}
              </AppButton>
              {coords ? (
                <AppButton
                  variant="text"
                  size="small"
                  onClick={() => setCoords(null)}
                >
                  Clear coordinates
                </AppButton>
              ) : null}
            </div>
          </form>

          {!geminiConfigured ? (
            <div className={styles.bannerInfo} style={{ marginTop: 16 }}>
              Add server-only <code>GEMINI_API_KEY</code> in environment
              variables to enable live Google Maps discovery and AI message
              drafting.
            </div>
          ) : null}

          {discoverError ? (
            <div className={styles.bannerError} role="alert" style={{ marginTop: 16 }}>
              {discoverError}
            </div>
          ) : null}

          {candidates.length > 0 ? (
            <div className={styles.candidatesGrid}>
              {candidates.map((candidate, index) => {
                const key = `${index}-${candidate.businessName}`;
                return (
                  <div key={key} className={styles.candidateCard}>
                    <div className={styles.candidateHead}>
                      <h3 className={styles.candidateName}>
                        {candidate.businessName}
                      </h3>
                      <StatusBadge
                        tone="primary"
                        label={`Fit ${candidate.fitScore}`}
                      />
                    </div>
                    {candidate.address ? (
                      <p className={styles.candidateMeta}>{candidate.address}</p>
                    ) : null}
                    {candidate.opportunityHint ? (
                      <p className={styles.candidateMeta}>
                        {candidate.opportunityHint}
                      </p>
                    ) : null}
                    <div className={styles.actionRow} style={{ marginTop: 8 }}>
                      {candidate.mapsUrl ? (
                        <a
                          href={candidate.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.extLink}
                        >
                          Google Maps
                          <ExternalLink size={13} strokeWidth={2} aria-hidden="true" />
                        </a>
                      ) : null}
                      {candidate.websiteUrl ? (
                        <a
                          href={candidate.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.extLink}
                        >
                          Website
                          <ExternalLink size={13} strokeWidth={2} aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      {candidate.alreadySaved ? (
                        <StatusBadge tone="success" label="Already saved" />
                      ) : (
                        <AppButton
                          variant="secondary"
                          pill
                          size="small"
                          loading={savingCandidateKey === key}
                          disabled={Boolean(savingCandidateKey)}
                          onClick={() => handleSaveCandidate(candidate, index)}
                        >
                          <BookmarkPlus
                            size={14}
                            strokeWidth={2}
                            style={{ marginRight: 6 }}
                            aria-hidden="true"
                          />
                          Save Lead
                        </AppButton>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {mapsAttributions.length > 0 ? (
            <div className={styles.attributionBox}>
              <strong>Google Maps sources:</strong>{" "}
              {mapsAttributions.map((attr, idx) => (
                <span key={attr.url}>
                  {idx > 0 ? ", " : ""}
                  <a
                    href={attr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.extLink}
                  >
                    {attr.name}
                  </a>
                </span>
              ))}
            </div>
          ) : null}

          {searchAttributions.length > 0 ? (
            <div className={styles.attributionBox}>
              <strong>Google Search sources:</strong>{" "}
              {searchAttributions.map((attr, idx) => (
                <span key={attr.url}>
                  {idx > 0 ? ", " : ""}
                  <a
                    href={attr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.extLink}
                  >
                    {attr.title}
                  </a>
                </span>
              ))}
            </div>
          ) : null}
        </SurfaceCard>

        <SurfaceCard tone="paper">
          <h2 className={styles.sectionTitle}>Saved pipeline ({total})</h2>
          <p className={styles.sectionHint}>
            Track outreach status, run SSRF-safe website checks, review AI
            drafts, and convert warm replies into enquiries.
          </p>

          <div className={styles.filterGrid}>
            <FormField
              id="prospects-search"
              label="Search saved prospects"
              placeholder="Business name, location, domain..."
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPage(1);
              }}
            />
            <SelectField
              id="prospects-status-filter"
              label="Status"
              options={STATUS_FILTER_OPTIONS}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            />
            <SelectField
              id="prospects-sort"
              label="Sort"
              options={SORT_OPTIONS}
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {loadingList ? (
            <StateView
              variant="loading"
              title="Loading prospects"
              description="Fetching saved businesses from Postgres."
            />
          ) : listError ? (
            <StateView
              variant="error"
              title="Could not load prospects"
              description={listError}
              action={
                <AppButton variant="secondary" pill onClick={reloadProspects}>
                  Try again
                </AppButton>
              }
            />
          ) : items.length === 0 ? (
            <StateView
              variant="empty"
              title="No saved prospects yet."
              description="Use Find Businesses above to discover real organisations and save the ones you want to contact."
            />
          ) : (
            <>
              <div className={styles.pipelineList}>
                {items.map((item) => (
                  <div key={item.id} className={styles.pipelineRow}>
                    <div>
                      <h3 className={styles.rowTitle}>{item.businessName}</h3>
                      <p className={styles.rowMeta}>
                        {item.category} | {item.locationQuery}
                        {item.normalizedDomain ? ` | ${item.normalizedDomain}` : ""}
                      </p>
                    </div>
                    <div className={styles.rowBadges}>
                      <StatusBadge
                        tone="primary"
                        label={`Fit ${item.fitScore}`}
                      />
                      <StatusBadge
                        tone={
                          item.status === "converted" || item.status === "replied"
                            ? "success"
                            : "neutral"
                        }
                        label={PROSPECT_STATUS_LABELS[item.status]}
                      />
                    </div>
                    <AppButton
                      variant="secondary"
                      pill
                      size="small"
                      onClick={() => setSelected(item)}
                    >
                      Open
                    </AppButton>
                  </div>
                ))}
              </div>

              {totalPages > 1 ? (
                <div className={styles.pagination}>
                  <span>
                    Page {page} of {totalPages}
                  </span>
                  <div className={styles.actionRow} style={{ marginTop: 0 }}>
                    <AppButton
                      variant="secondary"
                      pill
                      size="small"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </AppButton>
                    <AppButton
                      variant="secondary"
                      pill
                      size="small"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </AppButton>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </SurfaceCard>
      </div>

      <ProspectDetailDrawer
        key={selected?.id ?? "none"}
        prospect={selected}
        onClose={() => setSelected(null)}
        onUpdated={(updated) => {
          setSelected(updated);
          setItems((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
        }}
        onDeleted={(id) => {
          const removed = items.find((item) => item.id === id);
          setItems((prev) => prev.filter((item) => item.id !== id));
          setTotal((t) => Math.max(0, t - 1));
          if (removed) {
            const removedDomain = removed.normalizedDomain;
            setCandidates((prev) =>
              prev.map((c) => {
                const matchesMaps = Boolean(
                  removed.mapsUrl && c.mapsUrl === removed.mapsUrl
                );
                const matchesDomain = Boolean(
                  removedDomain && normalizeDomain(c.websiteUrl) === removedDomain
                );
                return matchesMaps || matchesDomain
                  ? { ...c, alreadySaved: false }
                  : c;
              })
            );
          }
          setGlobalNotice({ type: "success", text: "Prospect deleted." });
        }}
        geminiConfigured={geminiConfigured}
        resendConfigured={resendConfigured}
      />
    </div>
  );
}
