import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminThemeToggle from "@/components/admin/AdminThemeToggle";
import AdminFirebaseAuthGate from "@/components/firebase/AdminFirebaseAuthGate";
import { getAdminDb } from "@/lib/firebase/admin";

const ADMIN_ACCESS_COOKIE = "admin_access";
const ADMIN_UID_COOKIE = "admin_uid";
const ADMIN_NEGOCIO_ID_COOKIE = "admin_negocio_id";
const ADMIN_ROLE_COOKIE = "admin_role";

function normalizePublicAssetPath(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }

  return `/${trimmed}`;
}

export async function generateMetadata(): Promise<Metadata> {
  try {
    const cookieStore = await cookies();
    const negocioId = cookieStore.get(ADMIN_NEGOCIO_ID_COOKIE)?.value ?? "";

    if (!negocioId) {
      return {
        title: "Panel administrativo",
        description: "Panel administrativo del negocio",
      };
    }

    const configSnap = await getAdminDb()
      .collection("negocios")
      .doc(negocioId)
      .collection("configuracion")
      .doc("general")
      .get();
    const configData = configSnap.data() as {
      nombreNegocio?: unknown;
      seoTitulo?: unknown;
      logoUrl?: unknown;
      faviconUrl?: unknown;
    };
    const businessName =
      typeof configData?.nombreNegocio === "string"
        ? configData.nombreNegocio.trim()
        : "";
    const seoTitle =
      typeof configData?.seoTitulo === "string"
        ? configData.seoTitulo.trim()
        : "";
    const titleName = seoTitle || businessName || "Panel administrativo";
    const iconHref =
      normalizePublicAssetPath(configData?.faviconUrl) ||
      normalizePublicAssetPath(configData?.logoUrl) ||
      "/icon.svg";

    return {
      title: `${titleName} | Admin`,
      description: `Panel administrativo de ${businessName || "este negocio"}`,
      icons: {
        icon: iconHref,
      },
    };
  } catch {
    return {
      title: "Panel administrativo",
      description: "Panel administrativo del negocio",
    };
  }
}

async function handleLogout() {
  "use server";

  const cookieStore = await cookies();

  cookieStore.delete(ADMIN_ACCESS_COOKIE);
  cookieStore.delete(ADMIN_UID_COOKIE);
  cookieStore.delete(ADMIN_NEGOCIO_ID_COOKIE);
  cookieStore.delete(ADMIN_ROLE_COOKIE);

  redirect("/login");
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();

  const hasAdminAccess =
    cookieStore.get(ADMIN_ACCESS_COOKIE)?.value === "ok";
  const uid = cookieStore.get(ADMIN_UID_COOKIE)?.value ?? "";
  const negocioId = cookieStore.get(ADMIN_NEGOCIO_ID_COOKIE)?.value ?? "";

  if (!hasAdminAccess || !uid || !negocioId) {
    redirect("/login");
  }

  const db = getAdminDb();

  const businessUserSnap = await db.collection("businessUsers").doc(uid).get();

  if (!businessUserSnap.exists) {
    redirect("/login?error=unauthorized");
  }

  const businessUserData = businessUserSnap.data() as {
    negocioId?: unknown;
    isActive?: unknown;
  };

  const userNegocioId =
    typeof businessUserData.negocioId === "string"
      ? businessUserData.negocioId.trim()
      : "";

  const userIsActive = businessUserData.isActive === true;

  if (!userNegocioId || userNegocioId !== negocioId) {
    redirect("/login?error=unauthorized");
  }

  if (!userIsActive) {
    redirect("/login?error=inactive");
  }

  const businessSnap = await db.collection("negocios").doc(negocioId).get();

  if (!businessSnap.exists) {
    redirect("/login?error=unauthorized");
  }

  const businessData = businessSnap.data() as {
    estado?: unknown;
    activo?: unknown;
  };

  const businessStatus =
    businessData.estado === "suspendido" ? "suspendido" : "activo";
  const businessIsActive =
    typeof businessData.activo === "boolean"
      ? businessData.activo
      : businessStatus === "activo";

  if (!businessIsActive || businessStatus === "suspendido") {
    redirect("/login?error=suspended");
  }

  return (
    <div className="admin-shell min-h-screen bg-neutral-950 md:flex">
      <AdminSidebar />

      <section className="flex-1 bg-neutral-950">
        <header className="border-b border-neutral-800 bg-neutral-950/95">
          <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:px-8 md:py-5">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
                Panel administrativo
              </p>

              <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                Gestión del negocio
              </h1>

              <p className="mt-1 max-w-2xl text-sm text-neutral-400">
                Gestioná la operación diaria, la web pública y la configuración
                del negocio.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <AdminThemeToggle />

              <Link
                href="/reservar"
                target="_blank"
                className="inline-flex items-center justify-center rounded-xl border border-neutral-700 px-4 py-3 text-sm font-medium text-neutral-200 transition hover:border-neutral-600 hover:bg-neutral-900 hover:text-white"
              >
                Ver página pública
              </Link>

              <form action={handleLogout}>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-100 transition hover:bg-red-500/15 sm:w-auto"
                >
                  Cerrar sesión
                </button>
              </form>
            </div>
          </div>
        </header>

        <div className="px-4 py-5 sm:px-6 md:px-8 md:py-8">
          <div className="mx-auto w-full max-w-7xl">
            <AdminFirebaseAuthGate>{children}</AdminFirebaseAuthGate>
          </div>
        </div>
      </section>
    </div>
  );
}

