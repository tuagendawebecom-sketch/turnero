"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "tuagendaweb-admin-theme";

type AdminTheme = "dark" | "light";

function applyAdminTheme(theme: AdminTheme) {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.dataset.adminTheme = theme;
}

export default function AdminThemeToggle() {
  const [theme, setTheme] = useState<AdminTheme>(() => {
    if (typeof window === "undefined") {
      return "dark";
    }

    return window.localStorage.getItem(STORAGE_KEY) === "light"
      ? "light"
      : "dark";
  });

  useEffect(() => {
    applyAdminTheme(theme);
  }, [theme]);

  function handleToggle() {
    const nextTheme = theme === "dark" ? "light" : "dark";

    setTheme(nextTheme);
    applyAdminTheme(nextTheme);
    window.localStorage.setItem(STORAGE_KEY, nextTheme);
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="inline-flex items-center justify-center rounded-xl border border-neutral-700 px-4 py-3 text-sm font-medium text-neutral-200 transition hover:border-neutral-600 hover:bg-neutral-900 hover:text-white"
      aria-label="Cambiar tema del panel"
    >
      {theme === "dark" ? "Modo claro" : "Modo oscuro"}
    </button>
  );
}
