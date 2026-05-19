"use client";

const CACHE_PREFIX = "tuagendaweb:public";
const DEFAULT_TTL_MS = 5 * 60 * 1000;

type CacheEnvelope<T> = {
  storedAt: number;
  ttlMs: number;
  data: T;
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function getPublicCacheKey(negocioId: string, scope: string) {
  return `${CACHE_PREFIX}:${negocioId}:${scope}:v2`;
}

export function readPublicCache<T>(key: string): T | null {
  if (!canUseStorage()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(key);

    if (!raw) {
      return null;
    }

    const envelope = JSON.parse(raw) as CacheEnvelope<T>;
    const isExpired = Date.now() - envelope.storedAt > envelope.ttlMs;

    if (isExpired) {
      window.localStorage.removeItem(key);
      return null;
    }

    return envelope.data;
  } catch {
    window.localStorage.removeItem(key);
    return null;
  }
}

export function writePublicCache<T>(
  key: string,
  data: T,
  ttlMs = DEFAULT_TTL_MS
) {
  if (!canUseStorage()) {
    return;
  }

  try {
    const envelope: CacheEnvelope<T> = {
      storedAt: Date.now(),
      ttlMs,
      data,
    };

    window.localStorage.setItem(key, JSON.stringify(envelope));
  } catch {
    // Storage can be unavailable in private modes or full devices.
  }
}

export function clearPublicBusinessCache(negocioId: string) {
  if (!canUseStorage()) {
    return;
  }

  const prefix = `${CACHE_PREFIX}:${negocioId}:`;

  for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
    const key = window.localStorage.key(index);

    if (key?.startsWith(prefix)) {
      window.localStorage.removeItem(key);
    }
  }
}
