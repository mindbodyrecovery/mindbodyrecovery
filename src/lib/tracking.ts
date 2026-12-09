"use client";

export interface TrackingParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  fbclid?: string;
  gclid?: string;
}

const AD_PARAM_KEYS: (keyof TrackingParams)[] = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
];

const SESSION_STORAGE_KEY = "mbr_ad_attribution";

/**
 * Capture UTM parameters and ad click IDs from the URL and persist them in
 * sessionStorage so attribution survives in-page/route navigation.
 */
export function getPersistedAdParams(): TrackingParams {
  if (typeof window === "undefined") return {};

  let stored: TrackingParams = {};
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) stored = JSON.parse(raw) as TrackingParams;
  } catch {
    // Ignore storage quota or private-mode restrictions
  }

  const searchParams = new URLSearchParams(window.location.search);
  let hasFreshParams = false;
  const fresh: TrackingParams = {};

  for (const key of AD_PARAM_KEYS) {
    const val = searchParams.get(key);
    if (val) {
      fresh[key] = val.slice(0, 200);
      hasFreshParams = true;
    }
  }

  const merged = hasFreshParams ? { ...stored, ...fresh } : stored;

  if (hasFreshParams) {
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore storage write errors
    }
  }

  return merged;
}

/**
 * Build a CRM or destination URL preserving ad attribution query parameters.
 */
export function buildAttributedUrl(
  baseUrl: string,
  fixedParams: Record<string, string | undefined> = {}
): string {
  const adParams = getPersistedAdParams();
  const url = new URL(baseUrl);

  for (const [k, v] of Object.entries(fixedParams)) {
    if (v) url.searchParams.set(k, v);
  }

  for (const [k, v] of Object.entries(adParams)) {
    if (v && !url.searchParams.has(k)) {
      url.searchParams.set(k, v);
    }
  }

  return url.toString();
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
    dataLayer?: Record<string, unknown>[];
  }
}

/**
 * Fire Meta Pixel standard/custom events safely (and mirror to dataLayer if present).
 */
export function trackMetaEvent(
  eventName:
    | "PageView"
    | "ViewContent"
    | "Lead"
    | "Schedule"
    | "Contact"
    | "InitiateCheckout"
    | string,
  params?: Record<string, unknown>,
  isCustom = false
): void {
  if (typeof window === "undefined") return;

  const payload = {
    ...params,
    ...getPersistedAdParams(),
  };

  if (typeof window.fbq === "function") {
    try {
      window.fbq(isCustom ? "trackCustom" : "track", eventName, payload);
    } catch {
      // Ignore pixel runtime errors
    }
  }

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: `mbr_${eventName.toLowerCase()}`,
      ...payload,
    });
  }
}
