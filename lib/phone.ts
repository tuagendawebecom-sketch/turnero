export function normalizeComparablePhone(value: unknown) {
  const digits = typeof value === "string" ? value.replace(/\D/g, "") : "";

  if (!digits) {
    return "";
  }

  let normalized = digits;

  if (normalized.startsWith("00")) {
    normalized = normalized.slice(2);
  }

  if (normalized.startsWith("54") && normalized.length > 10) {
    normalized = normalized.slice(2);
  }

  while (normalized.startsWith("0") && normalized.length > 7) {
    normalized = normalized.slice(1);
  }

  return normalized;
}

export function isClearlyValidPhone(value: unknown) {
  const normalized = normalizeComparablePhone(value);
  return normalized.length >= 7 && normalized.length <= 15;
}

export function normalizeWhatsappPhone(value: unknown) {
  const normalized = normalizeComparablePhone(value);

  if (!normalized) {
    return "";
  }

  return normalized.startsWith("54") ? normalized : `54${normalized}`;
}
