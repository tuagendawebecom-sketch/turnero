export const DEFAULT_BUSINESS_ID =
  process.env.NEXT_PUBLIC_DEFAULT_BUSINESS_ID?.trim() || "barberia-demo";

export const ADMIN_NEGOCIO_ID_COOKIE = "admin_negocio_id";

export function getCookieValue(name: string) {
  if (typeof document === "undefined") {
    return "";
  }

  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));

  if (!cookie) {
    return "";
  }

  return decodeURIComponent(cookie.split("=").slice(1).join("="));
}

export function getCurrentBusinessId() {
  return getCookieValue(ADMIN_NEGOCIO_ID_COOKIE) || DEFAULT_BUSINESS_ID;
}
