import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminDb } from "@/lib/firebase/admin";
import type { DocumentSnapshot, Firestore } from "firebase-admin/firestore";

const ADMIN_ACCESS_COOKIE = "admin_access";
const ADMIN_UID_COOKIE = "admin_uid";
const ADMIN_NEGOCIO_ID_COOKIE = "admin_negocio_id";
const ADMIN_ROLE_COOKIE = "admin_role";
const WHATSAPP_HREF = "https://wa.me/5493814497092";

type LoginPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

type IdentityToolkitSignInResponse = {
  localId?: string;
};

async function handleLogin(formData: FormData) {
  "use server";

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!apiKey) {
    redirect("/login?error=config");
  }

  let response: Response;

  try {
    response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
        body: JSON.stringify({
          email,
          password,
          returnSecureToken: true,
        }),
      }
    );
  } catch {
    redirect("/login?error=unavailable");
  }

  if (!response.ok) {
    redirect("/login?error=invalid");
  }

  const signInData =
    (await response.json()) as IdentityToolkitSignInResponse;

  const uid = typeof signInData.localId === "string" ? signInData.localId : "";

  if (!uid) {
    redirect("/login?error=invalid");
  }

  let db: Firestore;
  let businessUserSnap: DocumentSnapshot;

  try {
    db = getAdminDb();
    businessUserSnap = await db.collection("businessUsers").doc(uid).get();
  } catch (error) {
    console.error("No se pudo validar el usuario administrador", error);
    redirect("/login?error=admin-auth");
  }

  if (!businessUserSnap.exists) {
    redirect("/login?error=unauthorized");
  }

  const businessUserData = businessUserSnap.data() as {
    negocioId?: unknown;
    role?: unknown;
    isActive?: unknown;
  };

  const negocioId =
    typeof businessUserData.negocioId === "string"
      ? businessUserData.negocioId.trim()
      : "";

  const role =
    typeof businessUserData.role === "string"
      ? businessUserData.role.trim()
      : "";

  const isActive = businessUserData.isActive === true;

  if (!negocioId || !role) {
    redirect("/login?error=unauthorized");
  }

  if (!isActive) {
    redirect("/login?error=inactive");
  }

  let businessSnap: DocumentSnapshot;

  try {
    businessSnap = await db.collection("negocios").doc(negocioId).get();
  } catch (error) {
    console.error("No se pudo validar el negocio del administrador", error);
    redirect("/login?error=admin-auth");
  }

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

  const cookieStore = await cookies();

  cookieStore.set(ADMIN_ACCESS_COOKIE, "ok", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  cookieStore.set(ADMIN_UID_COOKIE, uid, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  cookieStore.set(ADMIN_NEGOCIO_ID_COOKIE, negocioId, {
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  cookieStore.set(ADMIN_ROLE_COOKIE, role, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect("/admin");
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = (await searchParams) ?? {};
  const error = params.error;

  const errorMessage =
    error === "invalid"
      ? "El email o la contraseña no son correctos."
      : error === "unauthorized"
        ? "Este acceso no está habilitado para ingresar al panel."
        : error === "inactive"
          ? "Tu acceso está desactivado en este momento. Escribime por WhatsApp."
          : error === "suspended"
            ? "El negocio está suspendido en este momento. Escribime por WhatsApp."
            : error === "config" || error === "unavailable"
              ? "El acceso no está disponible en este momento. Escribime por WhatsApp."
              : error === "admin-auth"
                ? "No se pudo validar tu acceso con el servidor. Probá nuevamente en unos segundos."
                : null;

  return (
    <main className="min-h-screen bg-neutral-100 text-neutral-900">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid w-full gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="rounded-3xl bg-neutral-900 p-6 text-white sm:p-8 lg:p-10">
            <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-white/80">
              Acceso privado
            </span>

            <h1 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
              Ingresá a tu agenda y base de clientes
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
              Acceso al panel interno del negocio. Desde acá gestionás turnos,
              clientes, servicios y configuración general.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-medium">Agenda diaria</p>
                <p className="mt-2 text-sm text-white/65">
                  Visualización rápida de reservas y disponibilidad.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-medium">Clientes</p>
                <p className="mt-2 text-sm text-white/65">
                  Historial, búsqueda y contacto directo por WhatsApp.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-medium">Configuración</p>
                <p className="mt-2 text-sm text-white/65">
                  Horarios, servicios y perfil general del negocio.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/"
                className="inline-flex items-center text-sm font-medium text-white/80 underline underline-offset-4 transition hover:text-white"
              >
                Volver al inicio
              </Link>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-xl shadow-black/5 ring-1 ring-black/5 sm:p-8">
            <div>
              <p className="text-sm font-medium text-neutral-500">
                Panel interno
              </p>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
                Ingreso
              </h2>
              <p className="mt-3 text-sm leading-6 text-neutral-600">
                Accedé con tu cuenta habilitada para ingresar al panel interno.
                El alta de accesos se gestiona de forma manual.
              </p>
            </div>

            <form action={handleLogin} className="mt-8 space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-neutral-900"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Contraseña
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-neutral-900"
                />
              </div>

              {errorMessage ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </div>
              ) : null}

              <button
                type="submit"
                className="w-full rounded-2xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                Ingresar
              </button>
            </form>

            <div className="mt-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
              <p className="text-sm font-semibold text-neutral-900">
                ¿Necesitás acceso?
              </p>

              <p className="mt-1 text-sm leading-6 text-neutral-600">
                Si todavía no tenés tu cuenta habilitada, escribime y te ayudo
                por WhatsApp.
              </p>

              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-neutral-900 px-4 py-3 text-sm font-medium text-neutral-900 transition hover:bg-neutral-900 hover:text-white sm:w-auto"
              >
                Contactar por WhatsApp
              </a>
            </div>

            <p className="mt-4 text-sm leading-6 text-neutral-500">
              Solo para accesos internos autorizados.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

