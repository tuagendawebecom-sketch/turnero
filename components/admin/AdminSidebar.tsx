"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getCurrentBusinessId } from "@/lib/business/current";
import { getBusinessGeneralConfig } from "@/lib/firebase/booking";

const navItems = [
  { label: "Dashboard", href: "/admin", exact: true },
  { label: "Turnos", href: "/admin/turnos" },
  { label: "Clientes", href: "/admin/clientes" },
  { label: "Servicios", href: "/admin/servicios" },
  { label: "Personal", href: "/admin/personal" },
  { label: "Sucursales", href: "/admin/sucursales" },
  { label: "Gastos", href: "/admin/gastos" },
  { label: "Configuraci\u00f3n", href: "/admin/configuracion" },
];

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {open ? (
        <>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </>
      ) : (
        <>
          <path d="M4 12h16" />
          <path d="M4 6h16" />
          <path d="M4 18h16" />
        </>
      )}
    </svg>
  );
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const negocioId = getCurrentBusinessId();
  const [menuOpen, setMenuOpen] = useState(false);
  const [businessName, setBusinessName] = useState("Negocio");
  const [loadingName, setLoadingName] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadBusinessName() {
      try {
        const config = await getBusinessGeneralConfig(negocioId);

        if (!mounted) return;

        const safeName = config.nombreNegocio.trim();
        setBusinessName(safeName || "Negocio");
      } catch {
        if (!mounted) return;
        setBusinessName("Negocio");
      } finally {
        if (!mounted) return;
        setLoadingName(false);
      }
    }

    void loadBusinessName();

    return () => {
      mounted = false;
    };
  }, [negocioId]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string, exact?: boolean) => {
    if (exact) {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <aside className="w-full shrink-0 border-b border-neutral-800 bg-neutral-950 md:w-64 md:border-b-0 md:border-r">
      <div className="border-b border-neutral-800 px-4 py-4 md:p-6">
        <div className="flex items-center justify-between gap-3 md:block">
          <div className="min-w-0">
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-neutral-500">
              Negocio
            </p>

            <h2 className="line-clamp-2 text-base font-bold leading-tight text-white md:text-lg">
              {loadingName ? "Cargando..." : businessName}
            </h2>

            <p className="mt-1 text-sm text-neutral-400">
              Panel administrativo
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-800 text-neutral-200 transition hover:bg-neutral-900 md:hidden"
            aria-label={menuOpen ? "Cerrar men\u00fa" : "Abrir men\u00fa"}
            aria-controls="admin-mobile-menu"
            aria-expanded={menuOpen}
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </div>

      <div
        id="admin-mobile-menu"
        className={`${menuOpen ? "block" : "hidden"} md:block`}
      >
        <nav className="space-y-2 px-4 py-4 md:pb-6 md:pt-5">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "block rounded-xl border px-4 py-3 text-sm font-medium transition",
                  active
                    ? "border-neutral-700 bg-neutral-900 text-white"
                    : "border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900 hover:text-white",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-4 pb-5 md:pb-6">
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
              {"Acceso r\u00e1pido"}
            </p>

            <p className="mt-2 text-sm text-neutral-300">
              {"Revisa la web p\u00fablica y la reserva desde accesos separados."}
            </p>

            <div className="mt-4 grid gap-2">
              <Link
                href="/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center rounded-xl border border-neutral-700 bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:opacity-90"
              >
                {"Abrir p\u00e1gina p\u00fablica"}
              </Link>
              <Link
                href="/reservar"
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center rounded-xl border border-neutral-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/5"
              >
                Probar reserva
              </Link>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
