/**
 * SSRF-safe public website fetcher and lightweight gap-signal analyzer.
 * Expands IPv6 canonically, blocks private/reserved/metadata/NAT64/mapped ranges,
 * pins the validated IP on outbound sockets (preventing DNS rebinding), and caps
 * redirects, body bytes, and timeouts.
 */

import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import type { WebsiteSignals } from "@/lib/db/schema";

const MAX_RESPONSE_BYTES = 256 * 1024;
const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 5000;

function isPrivateIpv4Octets(a: number, b: number): boolean {
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // Carrier-grade NAT
  if (a === 169 && b === 254) return true; // Link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map((segment) => Number(segment));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  return isPrivateIpv4Octets(parts[0], parts[1]);
}

function expandIpv6Hextets(raw: string): number[] | null {
  let working = raw.trim().toLowerCase();
  const lastColon = working.lastIndexOf(":");
  if (lastColon !== -1 && working.slice(lastColon + 1).includes(".")) {
    const v4Part = working.slice(lastColon + 1);
    if (net.isIP(v4Part) !== 4) return null;
    const octets = v4Part.split(".").map(Number);
    const high = ((octets[0] << 8) | octets[1]).toString(16);
    const low = ((octets[2] << 8) | octets[3]).toString(16);
    working = `${working.slice(0, lastColon + 1)}${high}:${low}`;
  }

  const halves = working.split("::");
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(":").filter(Boolean) : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":").filter(Boolean) : [];

  const missing = halves.length === 2 ? 8 - (left.length + right.length) : 0;
  if (missing < 0 || (halves.length === 1 && left.length !== 8)) return null;

  const full = [...left, ...Array<string>(missing).fill("0"), ...right];
  if (full.length !== 8) return null;

  const hextets: number[] = [];
  for (const h of full) {
    if (!/^[0-9a-f]{1,4}$/.test(h)) return null;
    hextets.push(parseInt(h, 16));
  }
  return hextets;
}

function embeddedIpv4IsBlocked(hHigh: number, hLow: number): boolean {
  const a = (hHigh >> 8) & 0xff;
  const b = hHigh & 0xff;
  const c = (hLow >> 8) & 0xff;
  const d = hLow & 0xff;
  return isPrivateIpv4(`${a}.${b}.${c}.${d}`);
}

export function isBlockedIpAddress(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase();
  const family = net.isIP(ip);
  if (family === 4) {
    return isPrivateIpv4(ip);
  }
  if (family === 6) {
    const h = expandIpv6Hextets(ip);
    if (!h) return true;

    const allZeroPrefix =
      h[0] === 0 && h[1] === 0 && h[2] === 0 && h[3] === 0 && h[4] === 0;
    // Unspecified (::), loopback (::1), and deprecated IPv4-compatible (::/96)
    if (allZeroPrefix && h[5] === 0) return true;
    // IPv4-mapped IPv6 (::ffff:0:0/96)
    if (allZeroPrefix && h[5] === 0xffff) {
      return embeddedIpv4IsBlocked(h[6], h[7]);
    }
    // NAT64 well-known (64:ff9b::/96) and local-use (64:ff9b:1::/48)
    if (h[0] === 0x0064 && h[1] === 0xff9b) {
      return true;
    }
    // 6to4 (2002::/16) embedding an IPv4 address in h[1..2]
    if (h[0] === 0x2002 && embeddedIpv4IsBlocked(h[1], h[2])) {
      return true;
    }
    // Unique local (fc00::/7), link-local (fe80::/10), multicast (ff00::/8)
    if ((h[0] & 0xfe00) === 0xfc00) return true;
    if ((h[0] & 0xffc0) === 0xfe80) return true;
    if ((h[0] & 0xff00) === 0xff00) return true;
    return false;
  }
  return true;
}

export async function validatePublicTargetUrl(
  rawUrl: string
): Promise<
  | { ok: true; url: URL; address: string; family: 4 | 6 }
  | { ok: false; reason: string }
> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { ok: false, reason: "invalid_url" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, reason: "blocked_protocol" };
  }

  const hostname = parsed.hostname.trim().toLowerCase();
  if (!hostname || hostname === "localhost" || hostname.endsWith(".local")) {
    return { ok: false, reason: "blocked_host" };
  }

  const strippedHost =
    hostname.startsWith("[") && hostname.endsWith("]")
      ? hostname.slice(1, -1)
      : hostname;

  const ipFamily = net.isIP(strippedHost);
  if (ipFamily === 4 || ipFamily === 6) {
    if (isBlockedIpAddress(strippedHost)) {
      return { ok: false, reason: "blocked_ip" };
    }
    return { ok: true, url: parsed, address: strippedHost, family: ipFamily };
  }

  try {
    const records = await lookup(strippedHost, { all: true, verbatim: true });
    if (records.length === 0) {
      return { ok: false, reason: "dns_unresolved" };
    }
    for (const record of records) {
      if (isBlockedIpAddress(record.address)) {
        return { ok: false, reason: "blocked_ip" };
      }
    }
    const chosen = records[0];
    const family: 4 | 6 = chosen.family === 6 ? 6 : 4;
    return { ok: true, url: parsed, address: chosen.address, family };
  } catch {
    return { ok: false, reason: "dns_unresolved" };
  }
}

interface PinnedResponse {
  statusCode: number;
  contentType: string;
  location: string | null;
  body: string;
}

function pinnedRequest(
  target: URL,
  pinnedAddress: string,
  pinnedFamily: 4 | 6
): Promise<PinnedResponse> {
  return new Promise((resolve, reject) => {
    const isHttps = target.protocol === "https:";
    const transport = isHttps ? https : http;
    const port = target.port ? Number(target.port) : isHttps ? 443 : 80;
    const hostHeader = target.hostname;

    const req = transport.request(
      {
        hostname: pinnedAddress,
        port,
        path: `${target.pathname}${target.search}`,
        method: "GET",
        family: pinnedFamily,
        timeout: FETCH_TIMEOUT_MS,
        headers: {
          Host: target.host,
          "User-Agent": "TolulopebuildsSiteCheck/1.0",
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1",
          Connection: "close",
        },
        ...(isHttps && net.isIP(hostHeader) === 0 ? { servername: hostHeader } : {}),
      },
      (res) => {
        const statusCode = res.statusCode ?? 0;
        const contentType = String(res.headers["content-type"] ?? "");
        const rawLoc = res.headers.location;
        const location = typeof rawLoc === "string" ? rawLoc : null;

        if (statusCode >= 300 && statusCode < 400) {
          res.resume();
          res.destroy();
          resolve({ statusCode, contentType, location, body: "" });
          return;
        }

        if (!contentType.toLowerCase().includes("html")) {
          res.resume();
          res.destroy();
          resolve({ statusCode, contentType, location: null, body: "" });
          return;
        }

        const chunks: Buffer[] = [];
        let total = 0;
        let settled = false;

        const finish = () => {
          if (settled) return;
          settled = true;
          resolve({
            statusCode,
            contentType,
            location: null,
            body: Buffer.concat(chunks, total).toString("utf8"),
          });
        };

        res.on("data", (chunk: Buffer) => {
          const remaining = MAX_RESPONSE_BYTES - total;
          if (remaining <= 0) {
            res.destroy();
            finish();
            return;
          }
          if (chunk.length > remaining) {
            chunks.push(chunk.subarray(0, remaining));
            total += remaining;
            res.destroy();
            finish();
          } else {
            chunks.push(chunk);
            total += chunk.length;
          }
        });
        res.on("end", finish);
        res.on("close", finish);
        res.on("error", (err) => {
          if (!settled) {
            settled = true;
            reject(err);
          }
        });
      }
    );

    req.on("timeout", () => {
      const err = new Error("Request timed out");
      err.name = "TimeoutError";
      req.destroy(err);
    });
    req.on("error", reject);
    req.end();
  });
}

function extractTitle(html: string): string | null {
  const match = /<title[^>]*>([\s\S]{1,300}?)<\/title>/i.exec(html);
  if (!match) return null;
  const cleaned = match[1].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return cleaned.length > 0 ? cleaned.slice(0, 140) : null;
}

function emptySignals(
  targetUrl: string | null,
  errorReason: string
): WebsiteSignals {
  return {
    reachable: false,
    checkedAt: new Date().toISOString(),
    finalUrl: targetUrl,
    statusCode: null,
    usesHttps: Boolean(targetUrl?.startsWith("https://")),
    hasViewportMeta: false,
    hasTitle: false,
    title: null,
    hasMetaDescription: false,
    hasContactForm: false,
    hasWhatsappLink: false,
    hasMailtoLink: false,
    hasJsonLd: false,
    loadTimeMs: null,
    errorReason,
  };
}

export async function analyzePublicWebsite(
  rawUrl: string | null | undefined
): Promise<WebsiteSignals> {
  if (!rawUrl?.trim()) {
    return emptySignals(null, "no_website_url");
  }

  let currentUrl = rawUrl.trim();
  const startedAt = Date.now();

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const check = await validatePublicTargetUrl(currentUrl);
    if (!check.ok) {
      return emptySignals(null, check.reason);
    }

    let response: PinnedResponse;
    try {
      response = await pinnedRequest(check.url, check.address, check.family);
    } catch (error) {
      const name = error instanceof Error ? error.name : "FetchError";
      return emptySignals(
        check.url.toString(),
        name === "TimeoutError" || name === "AbortError" ? "timeout" : "fetch_failed"
      );
    }

    if (response.statusCode >= 300 && response.statusCode < 400) {
      if (!response.location || hop === MAX_REDIRECTS) {
        return emptySignals(check.url.toString(), "too_many_redirects");
      }
      try {
        currentUrl = new URL(response.location, check.url).toString();
      } catch {
        return emptySignals(check.url.toString(), "invalid_redirect");
      }
      continue;
    }

    const loadTimeMs = Date.now() - startedAt;
    const html = response.body;
    const title = html ? extractTitle(html) : null;
    const ok = response.statusCode >= 200 && response.statusCode < 300;

    return {
      reachable: ok,
      checkedAt: new Date().toISOString(),
      finalUrl: check.url.toString(),
      statusCode: response.statusCode,
      usesHttps: check.url.protocol === "https:",
      hasViewportMeta: /<meta[^>]+name=["']viewport["']/i.test(html),
      hasTitle: Boolean(title),
      title,
      hasMetaDescription: /<meta[^>]+name=["']description["']/i.test(html),
      hasContactForm: /<form\b/i.test(html),
      hasWhatsappLink: /(?:wa\.me\/|api\.whatsapp\.com\/send)/i.test(html),
      hasMailtoLink: /href=["']mailto:/i.test(html),
      hasJsonLd: /application\/ld\+json/i.test(html),
      loadTimeMs,
      errorReason: ok ? null : `http_${response.statusCode}`,
    };
  }

  return emptySignals(null, "too_many_redirects");
}
