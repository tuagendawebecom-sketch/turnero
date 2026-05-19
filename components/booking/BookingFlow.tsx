"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Container from "@/components/shared/Container";
import Card from "@/components/shared/Card";
import BookingOptionCard from "@/components/booking/BookingOptionCard";
import RevealOnScroll from "@/components/shared/RevealOnScroll";
import {
  createBookingReservation,
  getBookingBranches,
  getBookingServices,
  getBookingStaff,
  getBusinessBookingConfig,
  getBusinessProfile,
  getReservedBookingSlotsByDate,
  type BusinessBookingConfig,
  type BusinessProfile,
} from "@/lib/firebase/booking";
import { DEFAULT_BUSINESS_ID } from "@/lib/business/current";
import {
  getPublicCacheKey,
  readPublicCache,
  writePublicCache,
} from "@/lib/business/public-cache";
import { isClearlyValidPhone } from "@/lib/phone";
import type { BookingBranch, BookingService, BookingStaff } from "@/types/booking";

const MAX_VISIBLE_DAYS = 5;
const BOOKING_BOOTSTRAP_CACHE_SCOPE = "booking-bootstrap";

type BookingBootstrapCache = {
  profile: BusinessProfile | null;
  services: BookingService[];
  staff: BookingStaff[];
  branches: BookingBranch[];
  config: BusinessBookingConfig | null;
};

const WEEKDAY_KEYS = [
  "domingo",
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
] as const;

const WEEKDAY_DISPLAY_LABELS: Record<string, string> = {
  domingo: "Domingo",
  lunes: "Lunes",
  martes: "Martes",
  miercoles: "Miércoles",
  jueves: "Jueves",
  viernes: "Viernes",
  sabado: "Sábado",
};

const TOMORROW_LABEL = "Mañana";

const STEP_LABELS = ["Servicio", "Horario", "Datos", "Confirmar"] as const;

type BookingFlowProps = {
  negocioId?: string;
  initialData?: BookingBootstrapCache;
};

type BookingHourOption = {
  id: string;
  hora: string;
};

type BookingDayOption = {
  id: string;
  isoDate: string;
  weekdayKey: string;
  etiqueta: string;
  fechaTexto: string;
  horarios: BookingHourOption[];
};

type PublicReservationLookupItem = {
  id: string;
  servicio: string;
  profesional: string;
  sucursal: string;
  direccionSucursal: string;
  fecha: string;
  hora: string;
  estado: string;
  nombre: string;
  telefono: string;
};

function LoadingPanel({
  title,
  text,
  theme,
}: {
  title: string;
  text: string;
  theme: "oscuro" | "claro";
}) {
  const isLight = theme === "claro";

  return (
    <div
      className={`overflow-hidden rounded-2xl border p-4 shadow-sm ${
        isLight
          ? "border-neutral-200 bg-[linear-gradient(135deg,#ffffff,#f7f7f4)] text-neutral-700"
          : "border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] text-neutral-200"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="relative h-10 w-10 shrink-0 rounded-2xl border border-current/10">
          <span className="absolute inset-2 animate-pulse rounded-xl bg-current opacity-15" />
          <span className="absolute inset-x-3 bottom-2 h-1 rounded-full bg-current opacity-35" />
        </span>
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-1 text-sm opacity-70">{text}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-2">
        <span className="h-3 animate-pulse rounded-full bg-current opacity-10" />
        <span className="h-3 w-2/3 animate-pulse rounded-full bg-current opacity-10" />
      </div>
    </div>
  );
}

function NoticePanel({
  tone,
  children,
}: {
  tone: "warning" | "danger" | "neutral" | "success";
  children: React.ReactNode;
}) {
  const classes =
    tone === "danger"
      ? "border-red-500/20 bg-red-500/10 text-red-100"
      : tone === "warning"
        ? "border-yellow-500/20 bg-yellow-500/10 text-yellow-100"
        : tone === "success"
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-100"
          : "border-white/10 bg-white/5 text-current";

  return <div className={`rounded-2xl border p-4 ${classes}`}>{children}</div>;
}

function createDefaultBusinessConfig(): BusinessBookingConfig {
  return {
    timezone: "America/Argentina/Tucuman",
    anticipacionMinHoras: 0,
    diasMaxReserva: 30,
    intervaloMin: 30,
    horarios: {
      domingo: [],
      lunes: [],
      martes: [],
      miercoles: [],
      jueves: [],
      viernes: [],
      sabado: [],
    },
    nombreNegocio: "",
    whatsapp: "",
    direccion: "",
    logoUrl: "",
    faviconUrl: "",
    colorPrimario: "#22c55e",
    colorSecundario: "#ef4444",
    reservaTema: "oscuro",
    reservaTitulo: "",
    reservaSubtitulo: "",
  };
}

function normalizeNumber(value: unknown, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeWhatsapp(value: string) {
  return value.replace(/\D/g, "");
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((word) => word[0]).join("").toUpperCase() || "TA";
}

function buildInitialsFavicon(name: string, primaryColor: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${primaryColor}"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-size="23" font-weight="800" fill="white">${getInitials(name)}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function getImageSrc(value?: string) {
  const trimmed = typeof value === "string" ? value.trim() : "";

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

function getFaviconType(href: string) {
  const cleanHref = href.split("?")[0].toLowerCase();

  if (href.startsWith("data:image/svg+xml") || cleanHref.endsWith(".svg")) {
    return "image/svg+xml";
  }

  if (href.startsWith("data:image/png") || cleanHref.endsWith(".png")) {
    return "image/png";
  }

  if (href.startsWith("data:image/webp") || cleanHref.endsWith(".webp")) {
    return "image/webp";
  }

  if (cleanHref.endsWith(".jpg") || cleanHref.endsWith(".jpeg")) {
    return "image/jpeg";
  }

  return "";
}

function addLocalCacheBuster(href: string) {
  if (!href.startsWith("/")) {
    return href;
  }

  const separator = href.includes("?") ? "&" : "?";
  return `${href}${separator}v=${Date.now()}`;
}

function updateFaviconLinks(iconHref: string) {
  const href = addLocalCacheBuster(iconHref);
  const type = getFaviconType(href);

  const setManagedIconLink = (id: string, rel: string) => {
    let link = document.querySelector<HTMLLinkElement>(`link#${id}`);

    if (!link) {
      link = document.createElement("link");
      link.id = id;
      document.head.appendChild(link);
    }

    link.rel = rel;
    link.href = href;

    if (type) {
      link.type = type;
    } else {
      link.removeAttribute("type");
    }
  };

  setManagedIconLink("business-favicon", "icon");
  setManagedIconLink("business-shortcut-favicon", "shortcut icon");
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function normalizeBusinessConfig(
  config: BusinessBookingConfig | null
): BusinessBookingConfig | null {
  if (!config) {
    return null;
  }

  const fallback = createDefaultBusinessConfig();

  return {
    ...config,
    timezone:
      typeof config.timezone === "string" && config.timezone.trim()
        ? config.timezone
        : fallback.timezone,
    anticipacionMinHoras: Math.max(
      0,
      normalizeNumber(config.anticipacionMinHoras, fallback.anticipacionMinHoras)
    ),
    diasMaxReserva: Math.max(
      1,
      normalizeNumber(config.diasMaxReserva, fallback.diasMaxReserva)
    ),
    intervaloMin: Math.max(
      1,
      normalizeNumber(config.intervaloMin, fallback.intervaloMin)
    ),
    nombreNegocio: normalizeText(config.nombreNegocio),
    whatsapp: normalizeText(config.whatsapp),
    direccion: normalizeText(config.direccion),
    logoUrl: normalizeText(config.logoUrl),
    faviconUrl: normalizeText(config.faviconUrl),
    seoTitulo: normalizeText(config.seoTitulo),
    seoDescripcion: normalizeText(config.seoDescripcion),
    colorPrimario: normalizeText(config.colorPrimario) || "#22c55e",
    colorSecundario: normalizeText(config.colorSecundario) || "#ef4444",
    reservaTema: config.reservaTema === "claro" ? "claro" : "oscuro",
    reservaTitulo: normalizeText(config.reservaTitulo),
    reservaSubtitulo: normalizeText(config.reservaSubtitulo),
    horarios: {
      domingo: Array.isArray(config.horarios?.domingo)
        ? config.horarios.domingo
        : [],
      lunes: Array.isArray(config.horarios?.lunes) ? config.horarios.lunes : [],
      martes: Array.isArray(config.horarios?.martes)
        ? config.horarios.martes
        : [],
      miercoles: Array.isArray(config.horarios?.miercoles)
        ? config.horarios.miercoles
        : [],
      jueves: Array.isArray(config.horarios?.jueves)
        ? config.horarios.jueves
        : [],
      viernes: Array.isArray(config.horarios?.viernes)
        ? config.horarios.viernes
        : [],
      sabado: Array.isArray(config.horarios?.sabado)
        ? config.horarios.sabado
        : [],
    },
  };
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatShortDate(date: Date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${day}/${month}`;
}

function formatDisplayDate(fecha: string) {
  const [year, month, day] = fecha.split("-");

  if (!year || !month || !day) {
    return fecha;
  }

  return `${day}/${month}/${year}`;
}

function hourToMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function minutesToHour(value: number) {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}`;
}

function buildSlotHoursForDuration(
  horario: string,
  duracionMin: number,
  intervaloMin: number
) {
  const startMinutes = hourToMinutes(horario);

  if (!Number.isFinite(startMinutes)) {
    return [];
  }

  const safeDuration = Math.max(1, duracionMin);
  const safeInterval = Math.max(1, intervaloMin);
  const hours: string[] = [];

  for (let offset = 0; offset < safeDuration; offset += safeInterval) {
    hours.push(minutesToHour(startMinutes + offset));
  }

  return hours;
}

function buildTimeSlotsForDate(
  date: Date,
  config: BusinessBookingConfig,
  weekdayKey: string
): BookingHourOption[] {
  const blocks = config.horarios?.[weekdayKey] ?? [];

  if (!blocks.length) {
    return [];
  }

  const slots: BookingHourOption[] = [];
  const seen = new Set<string>();

  const now = new Date();
  const minAllowedDate = new Date(
    now.getTime() + config.anticipacionMinHoras * 60 * 60 * 1000
  );

  for (const block of blocks) {
    if (!block?.desde || !block?.hasta) {
      continue;
    }

    let currentMinutes = hourToMinutes(block.desde);
    const endMinutes = hourToMinutes(block.hasta);

    if (
      !Number.isFinite(currentMinutes) ||
      !Number.isFinite(endMinutes) ||
      currentMinutes >= endMinutes
    ) {
      continue;
    }

    while (currentMinutes < endMinutes) {
      const hourLabel = minutesToHour(currentMinutes);

      const slotDate = new Date(date);
      slotDate.setHours(
        Math.floor(currentMinutes / 60),
        currentMinutes % 60,
        0,
        0
      );

      const isAllowed = slotDate.getTime() >= minAllowedDate.getTime();

      if (isAllowed && !seen.has(hourLabel)) {
        seen.add(hourLabel);
        slots.push({
          id: `${formatDateKey(date)}-${hourLabel}`,
          hora: hourLabel,
        });
      }

      currentMinutes += config.intervaloMin;
    }
  }

  return slots.sort((a, b) => a.hora.localeCompare(b.hora));
}

function getBookingDaysFromConfig(
  config: BusinessBookingConfig | null
): BookingDayOption[] {
  if (!config) {
    return [];
  }

  const result: BookingDayOption[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let offset = 0; offset < config.diasMaxReserva; offset += 1) {
    const current = new Date(today);
    current.setDate(today.getDate() + offset);

    const weekdayKey = WEEKDAY_KEYS[current.getDay()];
    const horarios = buildTimeSlotsForDate(current, config, weekdayKey);

    if (!horarios.length) {
      continue;
    }

    result.push({
      id: formatDateKey(current),
      isoDate: formatDateKey(current),
      weekdayKey,
      etiqueta:
        offset === 0
          ? "Hoy"
          : offset === 1
            ? TOMORROW_LABEL
            : WEEKDAY_DISPLAY_LABELS[weekdayKey],
      fechaTexto: `${
        WEEKDAY_DISPLAY_LABELS[weekdayKey]
      } ${formatShortDate(current)}`,
      horarios,
    });
  }

  return result;
}

function buildWhatsappBookingMessage(params: {
  nombreNegocio: string;
  nombreCliente: string;
  telefonoCliente: string;
  servicio: string;
  profesional?: string;
  sucursal?: string;
  direccion?: string;
  fechaTexto: string;
  hora: string;
}) {
  const saludo = params.nombreNegocio
    ? `Hola ${params.nombreNegocio}, acabo de reservar mi turno.`
    : "Hola, acabo de reservar mi turno.";

  return [
    saludo,
    "",
    `Nombre: ${params.nombreCliente}`,
    `Teléfono: ${params.telefonoCliente}`,
    `Servicio: ${params.servicio}`,
    params.sucursal ? `Sucursal: ${params.sucursal}` : "",
    params.direccion ? `Dirección: ${params.direccion}` : "",
    params.profesional ? `Profesional: ${params.profesional}` : "",
    `Fecha: ${params.fechaTexto}`,
    `Hora: ${params.hora}`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function ensureAnonymousReservationAuth() {
  const [{ signInAnonymously }, { auth }] = await Promise.all([
    import("firebase/auth"),
    import("@/lib/firebase/auth-client"),
  ]);

  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }
}

export default function BookingFlow({
  negocioId = DEFAULT_BUSINESS_ID,
  initialData,
}: BookingFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [services, setServices] = useState<BookingService[]>(
    initialData?.services ?? []
  );
  const [loadingServices, setLoadingServices] = useState(!initialData);
  const [servicesError, setServicesError] = useState("");
  const [staff, setStaff] = useState<BookingStaff[]>(initialData?.staff ?? []);
  const [loadingStaff, setLoadingStaff] = useState(!initialData);
  const [staffError, setStaffError] = useState("");
  const [branches, setBranches] = useState<BookingBranch[]>(
    initialData?.branches ?? []
  );
  const [loadingBranches, setLoadingBranches] = useState(!initialData);
  const [branchesError, setBranchesError] = useState("");

  const [loadingBusinessProfile, setLoadingBusinessProfile] = useState(
    !initialData
  );
  const [businessProfileError, setBusinessProfileError] = useState("");

  const [businessConfig, setBusinessConfig] =
    useState<BusinessBookingConfig | null>(
      initialData ? normalizeBusinessConfig(initialData.config) : null
    );
  const [loadingBusinessConfig, setLoadingBusinessConfig] = useState(
    !initialData
  );
  const [businessConfigError, setBusinessConfigError] = useState("");

  const [servicioId, setServicioId] = useState<string>("");
  const [staffId, setStaffId] = useState<string>("");
  const [branchId, setBranchId] = useState<string>("");
  const [dayId, setDayId] = useState<string>("");
  const [horario, setHorario] = useState<string>("");
  const [nombre, setNombre] = useState<string>("");
  const [telefono, setTelefono] = useState<string>("");
  const [observacion, setObservacion] = useState<string>("");
  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupResults, setLookupResults] = useState<PublicReservationLookupItem[]>([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [lookupSuccess, setLookupSuccess] = useState("");
  const [cancelCandidate, setCancelCandidate] =
    useState<PublicReservationLookupItem | null>(null);
  const [cancelingReservationId, setCancelingReservationId] = useState("");

  const [confirmado, setConfirmado] = useState(false);
  const [guardandoTurno, setGuardandoTurno] = useState(false);
  const [errorReserva, setErrorReserva] = useState("");

  const [reservedSlots, setReservedSlots] = useState<string[]>([]);
  const [loadingReservedSlots, setLoadingReservedSlots] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const cacheKey = getPublicCacheKey(negocioId, BOOKING_BOOTSTRAP_CACHE_SCOPE);
    const cachedData =
      readPublicCache<BookingBootstrapCache>(cacheKey) ?? initialData ?? null;

    const applyBootstrap = (data: BookingBootstrapCache, fromCache = false) => {
      if (!data.profile) {
        setBusinessProfileError("Este negocio no esta disponible.");
        setServices([]);
        setBranches([]);
        setStaff([]);
        setBusinessConfig(null);
        return;
      }

      if (data.profile.estado !== "activo" || data.profile.activo === false) {
        setBusinessProfileError(
          "Este negocio no esta aceptando reservas en este momento."
        );
        setServices([]);
        setBranches([]);
        setStaff([]);
        setBusinessConfig(null);
        return;
      }

      setBusinessProfileError("");
      setServices(data.services);
      setBranches(data.branches);
      setStaff(data.staff);
      setBusinessConfig(normalizeBusinessConfig(data.config));

      if (!fromCache) {
        writePublicCache<BookingBootstrapCache>(cacheKey, data);
      }
    };

    if (cachedData) {
      applyBootstrap(cachedData, true);
      setLoadingBusinessProfile(false);
      setLoadingServices(false);
      setLoadingBranches(false);
      setLoadingStaff(false);
      setLoadingBusinessConfig(false);
    }

    async function loadBookingBootstrap() {
      try {
        if (!cachedData) {
          setLoadingBusinessProfile(true);
          setLoadingServices(true);
          setLoadingBranches(true);
          setLoadingStaff(true);
          setLoadingBusinessConfig(true);
        }

        setServicesError("");
        setBranchesError("");
        setStaffError("");
        setBusinessProfileError("");
        setBusinessConfigError("");

        const [profile, servicesData, branchesData, staffData, configData] =
          await Promise.all([
            getBusinessProfile(negocioId),
            getBookingServices(negocioId),
            getBookingBranches(negocioId),
            getBookingStaff(negocioId),
            getBusinessBookingConfig(negocioId),
          ]);

        if (cancelled) {
          return;
        }

        applyBootstrap({
          profile,
          services: servicesData,
          branches: branchesData,
          staff: staffData,
          config: configData,
        });
      } catch (error) {
        console.error("Error cargando datos de reserva:", error);

        if (!cancelled && !cachedData) {
          setBusinessProfileError("No se pudo validar el negocio.");
          setServicesError("No se pudieron cargar los servicios.");
          setBranchesError("No se pudieron cargar las sucursales.");
          setStaffError("No se pudo cargar el personal.");
          setBusinessConfigError("No se pudo cargar la configuracion de agenda.");
          setBusinessConfig(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingBusinessProfile(false);
          setLoadingServices(false);
          setLoadingBranches(false);
          setLoadingStaff(false);
          setLoadingBusinessConfig(false);
        }
      }
    }

    void loadBookingBootstrap();

    return () => {
      cancelled = true;
    };
  }, [initialData, negocioId]);

  const bookingDays = useMemo(() => {
    return getBookingDaysFromConfig(businessConfig).slice(0, MAX_VISIBLE_DAYS);
  }, [businessConfig]);

  useEffect(() => {
    if (!bookingDays.length) {
      setDayId("");
      setHorario("");
      return;
    }

    const selectedDayStillExists = bookingDays.some((day) => day.id === dayId);

    if (!selectedDayStillExists) {
      setDayId(bookingDays[0].id);
      setHorario("");
    }
  }, [bookingDays, dayId]);

  const servicioSeleccionado = useMemo(
    () => services.find((item) => item.id === servicioId),
    [services, servicioId]
  );

  const haySucursalesActivas = branches.length > 0;

  const staffDisponible = useMemo(() => {
    if (!haySucursalesActivas) {
      return staff;
    }

    if (!branchId) {
      return [];
    }

    return staff.filter((item) => item.branchIds.includes(branchId));
  }, [branchId, haySucursalesActivas, staff]);

  const staffSeleccionado = useMemo(
    () => staffDisponible.find((item) => item.id === staffId),
    [staffDisponible, staffId]
  );

  const branchSeleccionada = useMemo(
    () => branches.find((item) => item.id === branchId),
    [branches, branchId]
  );

  const diaSeleccionado = useMemo(
    () => bookingDays.find((item) => item.id === dayId),
    [bookingDays, dayId]
  );

  const horariosDisponiblesDelDia = useMemo(() => {
    if (!diaSeleccionado || !servicioSeleccionado || !businessConfig) {
      return [];
    }

    return diaSeleccionado.horarios.filter((item) => {
      const slotHours = buildSlotHoursForDuration(
        item.hora,
        servicioSeleccionado.duracionMin,
        businessConfig.intervaloMin
      );

      return slotHours.every((slotHour) => !reservedSlots.includes(slotHour));
    });
  }, [businessConfig, diaSeleccionado, reservedSlots, servicioSeleccionado]);

  const nombreNegocio = businessConfig?.nombreNegocio?.trim() || "";
  const whatsappNegocio = businessConfig?.whatsapp?.trim() || "";
  const direccionNegocio = businessConfig?.direccion?.trim() || "";
  const ocultarDireccionGeneral = loadingBranches || haySucursalesActivas;
  const direccionSucursalSeleccionada =
    branchSeleccionada?.direccion?.trim() || "";
  const direccionTurno =
    direccionSucursalSeleccionada ||
    (!ocultarDireccionGeneral ? direccionNegocio : "");
  const mostrarDireccionGeneral = Boolean(
    direccionNegocio && !ocultarDireccionGeneral
  );
  const whatsappNormalizado = normalizeWhatsapp(whatsappNegocio);
  const whatsappNegocioHref = whatsappNormalizado
    ? `https://wa.me/${whatsappNormalizado}`
    : "";
  const mostrarFichaReserva = Boolean(
    nombreNegocio || whatsappNegocio || mostrarDireccionGeneral
  );
  const mostrarDatosDelTurno = Boolean(
    nombreNegocio || whatsappNegocio || direccionTurno || branchSeleccionada
  );

  const servicioPrecioTexto =
    typeof servicioSeleccionado?.precio === "number"
      ? formatPrice(servicioSeleccionado.precio)
      : "";

  const whatsappReservaHref = useMemo(() => {
    if (
      !whatsappNormalizado ||
      !servicioSeleccionado ||
      !diaSeleccionado ||
      !horario ||
      !nombre.trim() ||
      !telefono.trim()
    ) {
      return "";
    }

    const message = buildWhatsappBookingMessage({
      nombreNegocio,
      nombreCliente: nombre.trim(),
      telefonoCliente: telefono.trim(),
      servicio: servicioSeleccionado.nombre,
      sucursal: branchSeleccionada?.nombre,
      direccion: direccionTurno,
      profesional: staffSeleccionado?.nombre,
      fechaTexto: diaSeleccionado.fechaTexto,
      hora: horario,
    });

    return `https://wa.me/${whatsappNormalizado}?text=${encodeURIComponent(
      message
    )}`;
  }, [
    whatsappNormalizado,
    servicioSeleccionado,
    diaSeleccionado,
    horario,
    nombre,
    telefono,
    nombreNegocio,
    branchSeleccionada?.nombre,
    direccionTurno,
    staffSeleccionado?.nombre,
  ]);

  useEffect(() => {
    if (!staffId) {
      return;
    }

    const staffStillAvailable = staffDisponible.some((item) => item.id === staffId);

    if (!staffStillAvailable) {
      setStaffId("");
      setHorario("");
    }
  }, [staffDisponible, staffId]);

  useEffect(() => {
    if (!dayId || loadingBusinessProfile || businessProfileError) {
      setReservedSlots([]);
      return;
    }

    let cancelled = false;

    async function loadReservedSlots() {
      try {
        setLoadingReservedSlots(true);

        const data = await getReservedBookingSlotsByDate(negocioId, dayId, {
          staffId: staffSeleccionado?.id,
          branchId: branchSeleccionada?.id,
        });

        if (!cancelled) {
          setReservedSlots(data);
        }
      } catch (error) {
        console.error("Error cargando horarios ocupados:", error);

        if (!cancelled) {
          setReservedSlots([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingReservedSlots(false);
        }
      }
    }

    void loadReservedSlots();

    return () => {
      cancelled = true;
    };
  }, [
    negocioId,
    dayId,
    branchSeleccionada?.id,
    staffSeleccionado?.id,
    loadingBusinessProfile,
    businessProfileError,
  ]);

  useEffect(() => {
    if (!horario) {
      return;
    }

    const sigueDisponible = horariosDisponiblesDelDia.some(
      (item) => item.hora === horario
    );

    if (!sigueDisponible) {
      setHorario("");
    }
  }, [horario, horariosDisponiblesDelDia]);

  const branchHasNoAssignedStaff = Boolean(
    haySucursalesActivas && branchId && staff.length > 0 && staffDisponible.length === 0
  );
  const requiresStaffSelection = staffDisponible.length > 0;
  const requiresBranchSelection = haySucursalesActivas;
  const puedePaso2 = Boolean(
    servicioId &&
      (!requiresBranchSelection || branchId) &&
      (!requiresStaffSelection || staffId)
  );
  const puedePaso3 = Boolean(servicioId && dayId && horario);
  const puedePaso4 = Boolean(
    servicioId && dayId && horario && nombre.trim() && telefono.trim()
  );
  const step1HelpText = !servicioId
    ? "Elegí un servicio para continuar."
    : requiresBranchSelection && !branchId
      ? "Elegí una sucursal para continuar."
      : requiresStaffSelection && !staffId
        ? "Elegí profesional para continuar."
        : "";
  const step2HelpText = !dayId
    ? "Elegí un día disponible."
    : !horario
      ? "Elegí un horario disponible."
      : "";
  const step3HelpText = !nombre.trim()
    ? "Completá tu nombre."
    : !isClearlyValidPhone(telefono)
      ? "Ingres? tu celular para confirmar el turno."
      : "";

  function volver() {
    if (guardandoTurno) {
      return;
    }

    if (step > 1) {
      setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4);
    }
  }

  function avanzar() {
    if (step === 1 && puedePaso2) setStep(2);
    if (step === 2 && puedePaso3) setStep(3);
    if (step === 3 && puedePaso4) setStep(4);
  }

  function reiniciarReserva() {
    setStep(1);
    setServicioId("");
    setStaffId("");
    setBranchId("");
    setDayId("");
    setHorario("");
    setNombre("");
    setTelefono("");
    setObservacion("");
    setConfirmado(false);
    setGuardandoTurno(false);
    setErrorReserva("");
    setReservedSlots([]);
  }

  async function consultarTurnosPorCelular() {
    if (!isClearlyValidPhone(lookupPhone)) {
      setLookupError("Ingresá un celular válido para consultar tu turno.");
      setLookupResults([]);
      setLookupSuccess("");
      return;
    }

    try {
      setLookupLoading(true);
      setLookupError("");
      setLookupSuccess("");

      const response = await fetch("/api/reservas/consultar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ negocioId, telefono: lookupPhone }),
      });
      const payload = (await response.json()) as {
        error?: string;
        reservas?: PublicReservationLookupItem[];
      };

      if (!response.ok) {
        throw new Error(payload.error || "No pudimos consultar tus turnos.");
      }

      setLookupResults(payload.reservas ?? []);
    } catch (error) {
      setLookupResults([]);
      setLookupError(
        error instanceof Error
          ? error.message
          : "No pudimos consultar tus turnos."
      );
    } finally {
      setLookupLoading(false);
    }
  }

  async function cancelarTurnoConsultado() {
    if (!cancelCandidate) {
      return;
    }

    try {
      setCancelingReservationId(cancelCandidate.id);
      setLookupError("");
      setLookupSuccess("");

      const response = await fetch("/api/reservas/cancelar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          negocioId,
          reservationId: cancelCandidate.id,
          telefono: lookupPhone,
        }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || "No pudimos cancelar el turno.");
      }

      setLookupResults((current) =>
        current.filter((item) => item.id !== cancelCandidate.id)
      );
      setReservedSlots((current) =>
        current.filter((slotHour) => slotHour !== cancelCandidate.hora)
      );
      setLookupSuccess("Tu turno fue cancelado correctamente.");
      setCancelCandidate(null);
    } catch (error) {
      setLookupError(
        error instanceof Error
          ? error.message
          : "No pudimos cancelar el turno."
      );
    } finally {
      setCancelingReservationId("");
    }
  }

  async function confirmarTurno() {
    if (!servicioSeleccionado || !diaSeleccionado || !horario) {
      setErrorReserva("Faltan datos del turno para confirmar.");
      return;
    }

    if (!nombre.trim()) {
      setErrorReserva("Complet? tu nombre.");
      return;
    }

    if (!isClearlyValidPhone(telefono)) {
      setErrorReserva("Ingres? tu celular para confirmar el turno.");
      return;
    }

    try {
      setGuardandoTurno(true);
      setErrorReserva("");

      await ensureAnonymousReservationAuth();

      await createBookingReservation({
        negocioId,
        servicioId,
        servicioNombre: servicioSeleccionado.nombre,
        precioEstimado: servicioSeleccionado.precio ?? 0,
        duracionMin: servicioSeleccionado.duracionMin,
        intervaloMin: businessConfig?.intervaloMin ?? 30,
        staffId: staffSeleccionado?.id ?? "",
        staffNombre: staffSeleccionado?.nombre ?? "",
        branchId: branchSeleccionada?.id ?? "",
        branchNombre: branchSeleccionada?.nombre ?? "",
        branchDireccion: direccionSucursalSeleccionada,
        fecha: diaSeleccionado.isoDate,
        horario,
        nombre,
        telefono,
        observacion,
      });

      setConfirmado(true);
    } catch (error) {
      console.error("Error guardando reserva:", error);

      if (
        error instanceof Error &&
        error.message === "BOOKING_SLOT_ALREADY_TAKEN"
      ) {
        const updatedReservedSlots = await getReservedBookingSlotsByDate(
          negocioId,
          dayId,
          {
            staffId: staffSeleccionado?.id,
            branchId: branchSeleccionada?.id,
          }
        );

        setReservedSlots(updatedReservedSlots);
        setHorario("");
        setStep(2);
        setErrorReserva("Ese horario acaba de ocuparse. Elegí otro.");
      } else {
        setErrorReserva("No se pudo registrar el turno. Intentá nuevamente.");
      }
    } finally {
      setGuardandoTurno(false);
    }
  }

  const reservaTema = businessConfig?.reservaTema === "claro" ? "claro" : "oscuro";
  const isLightTheme = reservaTema === "claro";
  const primaryColor = businessConfig?.colorPrimario || "#22c55e";
  const secondaryColor = businessConfig?.colorSecundario || "#ef4444";
  const pageClass = isLightTheme
    ? "bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.14),transparent_30%),linear-gradient(180deg,#ffffff,#f5f5f4)] text-neutral-950"
    : "bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.16),transparent_32%),linear-gradient(180deg,#050505,#0a0a0a)] text-white";
  const inputClass = isLightTheme
    ? "w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-neutral-950 outline-none transition focus:border-neutral-400"
    : "w-full rounded-2xl border border-white/10 bg-neutral-950 px-4 py-3 text-white outline-none transition focus:border-white/25";
  const formLabelClass = isLightTheme
    ? "mb-2 block text-sm font-medium text-neutral-700"
    : "mb-2 block text-sm text-neutral-300";
  const summaryCardClass = isLightTheme
    ? "rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-neutral-950 shadow-sm"
    : "rounded-2xl border border-white/10 bg-neutral-950 p-4 text-white";
  const summaryMutedClass = isLightTheme ? "text-neutral-500" : "text-neutral-400";
  const summarySoftClass = isLightTheme ? "text-neutral-700" : "text-neutral-300";
  const summaryStrongClass = isLightTheme ? "text-neutral-950" : "text-white";
  const bookingTitle =
    businessConfig?.reservaTitulo ||
    `Reservá tu turno${nombreNegocio ? ` en ${nombreNegocio}` : ""}`;
  const bookingSubtitle =
    businessConfig?.reservaSubtitulo ||
    (mostrarFichaReserva
      ? "Elegí servicio, horario y dejá tus datos para confirmar tu turno. También podés ver los datos reales del negocio antes de reservar."
      : "Elegí servicio, horario y dejá tus datos para confirmar tu turno.");
  const headerBrand = nombreNegocio || "Reserva online";

  useEffect(() => {
    if (!businessConfig || typeof document === "undefined") {
      return;
    }

    document.title =
      businessConfig.seoTitulo ||
      `${nombreNegocio || "TuAgendaWeb"} | Reservá tu turno`;

    let descriptionMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );

    if (!descriptionMeta) {
      descriptionMeta = document.createElement("meta");
      descriptionMeta.name = "description";
      document.head.appendChild(descriptionMeta);
    }

    descriptionMeta.content =
      businessConfig.seoDescripcion ||
      businessConfig.reservaSubtitulo ||
      "Reservá tu turno online de forma rápida y simple.";

    updateFaviconLinks(
      getImageSrc(businessConfig.faviconUrl) ||
      getImageSrc(businessConfig.logoUrl) ||
        buildInitialsFavicon(nombreNegocio || "TuAgendaWeb", primaryColor)
    );
  }, [businessConfig, nombreNegocio, primaryColor]);

  return (
    <section className={`min-h-screen py-4 transition-colors duration-300 md:py-6 ${pageClass}`}>
      <Container>
        <div className="mx-auto max-w-5xl">
          <RevealOnScroll
            as="header"
            className={`mb-6 rounded-3xl border p-3 shadow-sm backdrop-blur md:mb-8 ${
              isLightTheme
                ? "border-neutral-200 bg-white/85"
                : "border-white/10 bg-neutral-950/70"
            }`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/" className="min-w-0">
                <span className="block truncate text-sm font-black">
                  {headerBrand}
                </span>
                <span className="mt-0.5 block truncate text-xs opacity-60">
                  Reserva online
                </span>
              </Link>

              <div className="grid grid-cols-1 gap-2 sm:flex sm:items-center">
                <Link
                  href="/"
                  className={`inline-flex items-center justify-center rounded-2xl border px-4 py-3 text-sm font-bold transition hover:-translate-y-0.5 ${
                    isLightTheme
                      ? "border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50"
                      : "border-white/10 bg-white/5 text-white hover:bg-white/10"
                  }`}
                >
                  Inicio
                </Link>
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={80} className="mb-6 max-w-4xl md:mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-current opacity-55">
              Reserva online
            </p>
            <h1 className="text-balance text-4xl font-black leading-[1.02] tracking-normal sm:text-5xl md:text-[3.4rem]">
              {bookingTitle}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-current opacity-65">
              {bookingSubtitle}
            </p>
          </RevealOnScroll>

          <RevealOnScroll delay={100} className="mb-6 md:mb-8">
            <Card
              className={
                isLightTheme
                  ? "!border-neutral-200 !bg-white !text-neutral-950"
                  : "!border-white/10 !bg-neutral-900/85"
              }
            >
              <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-55">
                    ¿Ya tenés un turno?
                  </p>
                  <h2 className="mt-2 text-2xl font-black tracking-normal">
                    Consultá tu turno
                  </h2>
                  <p className="mt-3 text-sm leading-6 opacity-70">
                    Ingresá el celular que usaste al reservar para ver tus
                    próximos turnos activos o cancelar uno.
                  </p>
                </div>

                <div>
                  <form
                    className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void consultarTurnosPorCelular();
                    }}
                  >
                    <label className="grid gap-2 text-sm font-medium">
                      Celular
                      <input
                        type="tel"
                        value={lookupPhone}
                        onChange={(event) => setLookupPhone(event.target.value)}
                        placeholder="Ej: 381 1234567"
                        autoComplete="tel"
                        inputMode="tel"
                        className={inputClass}
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={lookupLoading}
                      className="inline-flex min-h-12 items-center justify-center self-end rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {lookupLoading ? "Consultando..." : "Consultar"}
                    </button>
                  </form>

                  {lookupError ? (
                    <div className="mt-4">
                      <NoticePanel tone="warning">{lookupError}</NoticePanel>
                    </div>
                  ) : null}

                  {lookupSuccess ? (
                    <div className="mt-4">
                      <NoticePanel tone="success">
                        <div className="space-y-3">
                          <p>{lookupSuccess}</p>
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <a
                              href="#reservar-turno"
                              className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-bold text-neutral-950"
                            >
                              Pedir otro turno
                            </a>
                            {whatsappNegocioHref ? (
                              <a
                                href={whatsappNegocioHref}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-3 text-sm font-bold"
                              >
                                Consultar por WhatsApp
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </NoticePanel>
                    </div>
                  ) : null}

                  {!lookupLoading &&
                  !lookupError &&
                  !lookupSuccess &&
                  lookupPhone &&
                  lookupResults.length === 0 ? (
                    <div className="mt-4 rounded-2xl border border-current/10 p-4">
                      <p className="font-bold">
                        No encontramos turnos activos con ese celular.
                      </p>
                      <p className="mt-2 text-sm leading-6 opacity-65">
                        Podés pedir un nuevo turno o consultar por WhatsApp.
                      </p>
                      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <a
                          href="#reservar-turno"
                          className="inline-flex items-center justify-center rounded-xl px-4 py-3 text-sm font-bold text-white"
                          style={{ backgroundColor: primaryColor }}
                        >
                          Pedir otro turno
                        </a>
                        {whatsappNegocioHref ? (
                          <a
                            href={whatsappNegocioHref}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center rounded-xl border border-current/15 px-4 py-3 text-sm font-bold"
                          >
                            Consultar por WhatsApp
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ) : null}

                  {lookupResults.length > 0 ? (
                    <div className="mt-4 space-y-3">
                      <p className="text-sm font-semibold opacity-70">
                        {lookupResults.length === 1
                          ? "Este es tu turno confirmado"
                          : "Tus próximos turnos activos"}
                      </p>
                      {lookupResults.map((item) => (
                        <article
                          key={item.id}
                          className={`rounded-2xl border p-4 ${
                            isLightTheme
                              ? "border-neutral-200 bg-neutral-50"
                              : "border-white/10 bg-neutral-950"
                          }`}
                        >
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <p className="text-xs uppercase tracking-[0.16em] opacity-50">
                                Servicio
                              </p>
                              <p className="mt-1 font-bold">{item.servicio}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.16em] opacity-50">
                                Fecha y hora
                              </p>
                              <p className="mt-1 font-bold">
                                {formatDisplayDate(item.fecha)} · {item.hora}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.16em] opacity-50">
                                Profesional
                              </p>
                              <p className="mt-1 font-bold">{item.profesional}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.16em] opacity-50">
                                Cliente
                              </p>
                              <p className="mt-1 font-bold">{item.nombre}</p>
                            </div>
                            {item.sucursal ? (
                              <div className="sm:col-span-2">
                                <p className="text-xs uppercase tracking-[0.16em] opacity-50">
                                  Sucursal
                                </p>
                                <p className="mt-1 font-bold">
                                  {item.sucursal}
                                  {item.direccionSucursal
                                    ? ` · ${item.direccionSucursal}`
                                    : ""}
                                </p>
                              </div>
                            ) : null}
                          </div>
                          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                            <button
                              type="button"
                              onClick={() => setCancelCandidate(item)}
                              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-200 transition hover:bg-red-500/20"
                            >
                              Cancelar turno
                            </button>
                            <a
                              href="#reservar-turno"
                              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-current/15 px-4 py-3 text-sm font-bold"
                            >
                              Pedir otro turno
                            </a>
                            {whatsappNegocioHref ? (
                              <a
                                href={whatsappNegocioHref}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-200"
                              >
                                Consultar por WhatsApp
                              </a>
                            ) : null}
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </Card>
          </RevealOnScroll>

          <div id="reservar-turno" className="scroll-mt-24" />

          {loadingBusinessProfile ? (
            <Card className={isLightTheme ? "!border-neutral-200 !bg-white !text-neutral-950" : "!border-white/10 !bg-neutral-900/85"}>
              <LoadingPanel
                title="Preparando la reserva"
                text="Estamos comprobando que la agenda esté disponible."
                theme={reservaTema}
              />
            </Card>
          ) : businessProfileError ? (
            <Card className={isLightTheme ? "!border-neutral-200 !bg-white !text-neutral-950" : "!border-white/10 !bg-neutral-900/85"}>
              <NoticePanel tone="warning">{businessProfileError}</NoticePanel>
            </Card>
          ) : (
            <>
              {mostrarFichaReserva && (
                <RevealOnScroll delay={120} className="mb-6 md:mb-8">
                  <Card className={isLightTheme ? "!border-neutral-200 !bg-white !text-neutral-950" : "!border-white/10 !bg-neutral-900/85"}>
                    <div
                      className={`grid gap-4 ${
                        mostrarDireccionGeneral ? "md:grid-cols-3" : "md:grid-cols-2"
                      }`}
                    >
                      <div>
                        <p className={isLightTheme ? "text-sm text-neutral-500" : "text-sm text-neutral-400"}>Negocio</p>
                        <p className={isLightTheme ? "mt-1 text-base font-semibold text-neutral-950 sm:text-lg" : "mt-1 text-base font-semibold text-white sm:text-lg"}>
                          {nombreNegocio || "Información disponible"}
                        </p>
                      </div>

                      {mostrarDireccionGeneral ? (
                        <div>
                          <p className={isLightTheme ? "text-sm text-neutral-500" : "text-sm text-neutral-400"}>Dirección</p>
                          <p className={isLightTheme ? "mt-1 text-base font-semibold text-neutral-950 sm:text-lg" : "mt-1 text-base font-semibold text-white sm:text-lg"}>
                            {direccionNegocio}
                          </p>
                        </div>
                      ) : null}

                      <div>
                        <p className={isLightTheme ? "text-sm text-neutral-500" : "text-sm text-neutral-400"}>WhatsApp</p>
                        {whatsappNegocioHref ? (
                          <a
                            href={whatsappNegocioHref}
                            target="_blank"
                            rel="noreferrer"
                            className={isLightTheme ? "mt-1 inline-flex break-all text-base font-semibold text-neutral-950 underline underline-offset-4 sm:text-lg" : "mt-1 inline-flex break-all text-base font-semibold text-white underline underline-offset-4 sm:text-lg"}
                          >
                            {whatsappNegocio}
                          </a>
                        ) : (
                          <p className={isLightTheme ? "mt-1 text-base font-semibold text-neutral-950 sm:text-lg" : "mt-1 text-base font-semibold text-white sm:text-lg"}>
                            No disponible
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                </RevealOnScroll>
              )}

              <RevealOnScroll delay={160} className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4 md:mb-8 md:gap-3">
                {STEP_LABELS.map((label, index) => {
                  const item = index + 1;
                  const activo = step === item;
                  const completo = step > item;

                  return (
                    <div
                      key={item}
                      aria-current={activo ? "step" : undefined}
                      className={`rounded-2xl border px-2 py-3 text-center text-xs font-bold transition-all duration-300 sm:px-3 sm:text-sm ${
                        activo || completo
                          ? "text-white shadow-lg"
                          : isLightTheme
                            ? "border-neutral-200 bg-white text-neutral-500"
                            : "border-white/10 bg-neutral-950 text-neutral-500"
                      }`}
                      style={
                        activo || completo
                          ? {
                              backgroundColor: activo
                                ? primaryColor
                                : secondaryColor,
                              borderColor: activo
                                ? primaryColor
                                : secondaryColor,
                            }
                          : undefined
                      }
                    >
                      <span className="block text-[10px] uppercase tracking-[0.16em] opacity-70">
                        Paso {item}
                      </span>
                      <span className="mt-1 block truncate">{label}</span>
                    </div>
                  );
                })}
              </RevealOnScroll>

              {step === 1 && (
                <RevealOnScroll key="booking-step-1" delay={80}>
                <Card className={isLightTheme ? "!border-neutral-200 !bg-white !text-neutral-950" : "!border-white/10 !bg-neutral-900/85"}>
                  <div className="mb-5 md:mb-6">
                    <p className="mb-2 text-sm uppercase tracking-[0.2em] text-neutral-400">
                      Paso 1
                    </p>
                    <h2 className="text-xl font-bold sm:text-2xl">
                      Elegí un servicio
                    </h2>
                  </div>

                  {loadingServices && (
                    <div className="mb-5">
                      <LoadingPanel
                        title="Cargando servicios"
                        text="Traemos los servicios activos del negocio."
                        theme={reservaTema}
                      />
                    </div>
                  )}

                  {servicesError && (
                    <div className="mb-5">
                      <NoticePanel tone="danger">{servicesError}</NoticePanel>
                    </div>
                  )}

                  {!loadingServices &&
                    !servicesError &&
                    services.length === 0 && (
                      <div className="mb-5">
                        <NoticePanel tone="warning">
                          No hay servicios disponibles para reservar en este
                          momento.
                        </NoticePanel>
                      </div>
                    )}

                  {!loadingServices &&
                    !servicesError &&
                    services.length > 0 && (
                      <div className="mb-5 grid gap-3 md:grid-cols-2 md:gap-4">
                        {services.map((servicio, index) => {
                          const precioTexto =
                            typeof servicio.precio === "number"
                              ? formatPrice(servicio.precio)
                              : "";

                          const subtitulo = precioTexto
                            ? `${servicio.duracionMin} min · ${precioTexto}`
                            : `${servicio.duracionMin} min`;

                          return (
                            <RevealOnScroll key={servicio.id} delay={index * 70}>
                            <BookingOptionCard
                              titulo={servicio.nombre}
                              subtitulo={subtitulo}
                              activo={servicioId === servicio.id}
                              primaryColor={primaryColor}
                              secondaryColor={secondaryColor}
                              theme={reservaTema}
                              onClick={() => setServicioId(servicio.id)}
                            />
                            </RevealOnScroll>
                          );
                        })}
                      </div>
                    )}

                  {loadingBranches && (
                    <div className="mb-5">
                      <LoadingPanel
                        title="Cargando sucursales"
                        text="Revisamos si este negocio trabaja con más de una ubicación."
                        theme={reservaTema}
                      />
                    </div>
                  )}

                  {!loadingBranches && branchesError && (
                    <div className="mb-5">
                      <NoticePanel tone="warning">{branchesError}</NoticePanel>
                    </div>
                  )}

                  {!loadingBranches && !branchesError && branches.length > 0 && (
                    <>
                      <div className="mb-4">
                        <p className="text-sm text-neutral-400">
                          Elegí sucursal
                        </p>
                      </div>

                      <div className="mb-5 grid gap-3 md:grid-cols-2 md:gap-4">
                        {branches.map((branch, index) => (
                          <RevealOnScroll key={branch.id} delay={index * 70}>
                          <BookingOptionCard
                            titulo={branch.nombre}
                            subtitulo={branch.direccion || "Dirección pendiente"}
                            activo={branchId === branch.id}
                            primaryColor={primaryColor}
                            secondaryColor={secondaryColor}
                            theme={reservaTema}
                            onClick={() => setBranchId(branch.id)}
                          />
                          </RevealOnScroll>
                        ))}
                      </div>
                    </>
                  )}

                  {loadingStaff && (
                    <div className="mb-5">
                      <LoadingPanel
                        title="Cargando profesionales"
                        text="Revisamos si este negocio trabaja con personal seleccionable."
                        theme={reservaTema}
                      />
                    </div>
                  )}

                  {!loadingStaff && staffError && (
                    <div className="mb-5">
                      <NoticePanel tone="warning">{staffError}</NoticePanel>
                    </div>
                  )}

                  {!loadingStaff && !staffError && branchHasNoAssignedStaff && (
                    <div className="mb-5">
                      <NoticePanel tone="neutral">
                        Esta sucursal todavía no tiene profesionales asignados.
                        Podés continuar y el turno quedará sin profesional
                        específico.
                      </NoticePanel>
                    </div>
                  )}

                  {!loadingStaff && !staffError && staffDisponible.length > 0 && (
                    <>
                      <div className="mb-4">
                        <p className="text-sm text-neutral-400">
                          Elegí profesional
                        </p>
                      </div>

                      <div className="mb-5 grid gap-3 md:grid-cols-2 md:gap-4">
                        {staffDisponible.map((person, index) => (
                          <RevealOnScroll key={person.id} delay={index * 70}>
                          <BookingOptionCard
                            titulo={person.nombre}
                            subtitulo={person.rol || "Profesional"}
                            activo={staffId === person.id}
                            primaryColor={primaryColor}
                            secondaryColor={secondaryColor}
                            theme={reservaTema}
                            onClick={() => setStaffId(person.id)}
                          />
                          </RevealOnScroll>
                        ))}
                      </div>
                    </>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                    {step1HelpText ? (
                      <p className="text-sm text-neutral-400 sm:self-center">
                        {step1HelpText}
                      </p>
                    ) : null}

                    <button
                      type="button"
                      onClick={avanzar}
                      disabled={!puedePaso2}
                      className="w-full rounded-2xl px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                      style={{ backgroundColor: primaryColor }}
                    >
                      Continuar
                    </button>
                  </div>
                </Card>
                </RevealOnScroll>
              )}

              {step === 2 && (
                <RevealOnScroll key="booking-step-2" delay={80}>
                <Card className={isLightTheme ? "!border-neutral-200 !bg-white !text-neutral-950" : "!border-white/10 !bg-neutral-900/85"}>
                  <div className="mb-5 md:mb-6">
                    <p className="mb-2 text-sm uppercase tracking-[0.2em] text-neutral-400">
                      Paso 2
                    </p>
                    <h2 className="text-xl font-bold sm:text-2xl">
                      Elegí día y horario
                    </h2>
                  </div>

                  <div
                    className={`mb-5 rounded-2xl border p-4 ${
                      isLightTheme
                        ? "border-neutral-200 bg-neutral-50"
                        : "border-white/10 bg-neutral-950"
                    }`}
                  >
                    <p className={isLightTheme ? "text-sm text-neutral-500" : "text-sm text-neutral-400"}>
                      Servicio elegido
                    </p>
                    <p className={isLightTheme ? "mt-1 text-base font-semibold text-neutral-950 sm:text-lg" : "mt-1 text-base font-semibold text-white sm:text-lg"}>
                      {servicioSeleccionado?.nombre}
                    </p>
                    <p className={isLightTheme ? "mt-1 text-sm text-neutral-600" : "mt-1 text-sm text-neutral-300"}>
                      {servicioSeleccionado?.duracionMin} min
                      {servicioPrecioTexto ? ` · ${servicioPrecioTexto}` : ""}
                    </p>
                    {staffSeleccionado ? (
                      <p className={isLightTheme ? "mt-2 text-sm text-neutral-600" : "mt-2 text-sm text-neutral-300"}>
                        Profesional: {staffSeleccionado.nombre}
                      </p>
                    ) : null}
                    {branchSeleccionada ? (
                      <p className={isLightTheme ? "mt-2 text-sm text-neutral-600" : "mt-2 text-sm text-neutral-300"}>
                        Sucursal: {branchSeleccionada.nombre}
                      </p>
                    ) : null}
                    {direccionSucursalSeleccionada ? (
                      <p className={isLightTheme ? "mt-1 text-sm text-neutral-600" : "mt-1 text-sm text-neutral-300"}>
                        Dirección: {direccionSucursalSeleccionada}
                      </p>
                    ) : null}
                  </div>

                  {loadingBusinessConfig && (
                    <div className="mb-5">
                      <LoadingPanel
                        title="Cargando agenda"
                        text="Calculamos días y horarios disponibles."
                        theme={reservaTema}
                      />
                    </div>
                  )}

                  {!loadingBusinessConfig && businessConfigError && (
                    <div className="mb-5">
                      <NoticePanel tone="danger">
                        {businessConfigError}
                      </NoticePanel>
                    </div>
                  )}

                  {!loadingBusinessConfig &&
                    !businessConfigError &&
                    !businessConfig && (
                      <div className="mb-5">
                        <NoticePanel tone="warning">
                          La agenda todavía no está configurada para recibir
                          reservas.
                        </NoticePanel>
                      </div>
                    )}

                  {!loadingBusinessConfig &&
                    !businessConfigError &&
                    businessConfig &&
                    bookingDays.length === 0 && (
                      <div className="mb-5">
                        <NoticePanel tone="warning">
                          No hay días disponibles para reservar con la
                          configuración actual.
                        </NoticePanel>
                      </div>
                    )}

                  {!loadingBusinessConfig &&
                    !businessConfigError &&
                    businessConfig &&
                    bookingDays.length > 0 && (
                      <>
                        <div className="mb-4">
                          <p className="text-sm text-neutral-400">
                            Elegí uno de los próximos días disponibles
                          </p>
                        </div>

                        <div className="mb-5 grid gap-3 md:grid-cols-2 md:gap-4">
                          {bookingDays.map((dia, index) => (
                            <RevealOnScroll key={dia.id} delay={index * 60}>
                            <BookingOptionCard
                              titulo={dia.etiqueta}
                              subtitulo={dia.fechaTexto}
                              activo={dayId === dia.id}
                              primaryColor={primaryColor}
                              secondaryColor={secondaryColor}
                              theme={reservaTema}
                              onClick={() => {
                                setDayId(dia.id);
                                setHorario("");
                                setErrorReserva("");
                              }}
                            />
                            </RevealOnScroll>
                          ))}
                        </div>

                        <div className="mb-4">
                          <p className="text-sm text-neutral-400">
                            Horarios disponibles
                          </p>
                          <p className="mt-1 text-base font-semibold sm:text-lg">
                            {diaSeleccionado
                              ? `${diaSeleccionado.etiqueta} · ${diaSeleccionado.fechaTexto}`
                              : ""}
                          </p>
                        </div>

                        {loadingReservedSlots ? (
                          <div className="mb-5">
                            <LoadingPanel
                              title="Actualizando horarios"
                              text="Validamos que no se haya ocupado ningún turno."
                              theme={reservaTema}
                            />
                          </div>
                        ) : horariosDisponiblesDelDia.length > 0 ? (
                          <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
                            {horariosDisponiblesDelDia.map((item, index) => (
                              <RevealOnScroll key={item.id} delay={index * 35}>
                              <BookingOptionCard
                                titulo={item.hora}
                                activo={horario === item.hora}
                                primaryColor={primaryColor}
                                secondaryColor={secondaryColor}
                                theme={reservaTema}
                                onClick={() => {
                                  setHorario(item.hora);
                                  setErrorReserva("");
                                }}
                              />
                              </RevealOnScroll>
                            ))}
                          </div>
                        ) : (
                          <div className="mb-5">
                            <NoticePanel tone="neutral">
                              No hay horarios disponibles para el día
                              seleccionado.
                            </NoticePanel>
                          </div>
                        )}
                      </>
                    )}

                  {errorReserva && (
                    <div className="mb-5">
                      <NoticePanel tone="danger">{errorReserva}</NoticePanel>
                    </div>
                  )}

                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={volver}
                      className="w-full rounded-xl border border-neutral-700 px-6 py-3 text-neutral-300 sm:w-auto"
                    >
                      Volver
                    </button>

                    <div className="flex flex-col gap-3 sm:items-end">
                      {step2HelpText ? (
                        <p className="text-sm text-neutral-400">
                          {step2HelpText}
                        </p>
                      ) : null}

                      <button
                        type="button"
                        onClick={avanzar}
                        disabled={!puedePaso3}
                        className="w-full rounded-2xl px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                        style={{ backgroundColor: primaryColor }}
                      >
                        Continuar
                      </button>
                    </div>
                  </div>
                </Card>
                </RevealOnScroll>
              )}

              {step === 3 && (
                <RevealOnScroll key="booking-step-3" delay={80}>
                <Card className={isLightTheme ? "!border-neutral-200 !bg-white !text-neutral-950" : "!border-white/10 !bg-neutral-900/85"}>
                  <div className="mb-5 md:mb-6">
                    <p className="mb-2 text-sm uppercase tracking-[0.2em] text-neutral-400">
                      Paso 3
                    </p>
                    <h2 className="text-xl font-bold sm:text-2xl">Tus datos</h2>
                  </div>

                  <div className="mb-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className={formLabelClass}
                      >
                        Nombre
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Tu nombre"
                        autoComplete="name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className={formLabelClass}
                      >
                        Teléfono
                      </label>
                      <input
                        id="booking-phone"
                        type="text"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        placeholder="Ej: 381 1234567"
                        autoComplete="tel"
                        inputMode="tel"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="mb-5 md:mb-6">
                    <label
                      htmlFor="booking-notes"
                      className={formLabelClass}
                    >
                      Observación (opcional)
                    </label>
                    <textarea
                      id="booking-notes"
                      value={observacion}
                      onChange={(e) => setObservacion(e.target.value)}
                      placeholder="Ej: prefiero atención después de las 10"
                      className={`${inputClass} min-h-[110px]`}
                    />
                  </div>

                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={volver}
                      className="w-full rounded-xl border border-neutral-700 px-6 py-3 text-neutral-300 sm:w-auto"
                    >
                      Volver
                    </button>

                    <div className="flex flex-col gap-3 sm:items-end">
                      {step3HelpText ? (
                        <p className="text-sm text-neutral-400">
                          {step3HelpText}
                        </p>
                      ) : null}

                      <button
                        type="button"
                        onClick={avanzar}
                        disabled={!puedePaso4}
                        className="w-full rounded-2xl px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                        style={{ backgroundColor: primaryColor }}
                      >
                        Revisar turno
                      </button>
                    </div>
                  </div>
                </Card>
                </RevealOnScroll>
              )}

              {step === 4 && (
                <RevealOnScroll key="booking-step-4" delay={80}>
                <Card className={isLightTheme ? "!border-neutral-200 !bg-white !text-neutral-950" : "!border-white/10 !bg-neutral-900/85"}>
                  <div className="mb-5 md:mb-6">
                    <p className="mb-2 text-sm uppercase tracking-[0.2em] text-neutral-400">
                      Paso 4
                    </p>
                    <h2 className="text-xl font-bold sm:text-2xl">
                      Resumen de tu turno
                    </h2>
                  </div>

                  <div className="mb-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                    <p className={isLightTheme ? "text-sm font-medium text-emerald-700" : "text-sm text-emerald-200"}>
                      Tu turno se confirma directamente al finalizar este paso.
                    </p>
                  </div>

                  <div className="mb-5 grid gap-4 md:grid-cols-2">
                    <div className={summaryCardClass}>
                      <p className={`mb-1 text-sm ${summaryMutedClass}`}>Servicio</p>
                      <p className={`text-lg font-bold ${summaryStrongClass}`}>
                        {servicioSeleccionado?.nombre}
                      </p>
                      <p className={`mt-2 text-sm ${summarySoftClass}`}>
                        {servicioSeleccionado?.duracionMin} min
                        {servicioPrecioTexto ? ` · ${servicioPrecioTexto}` : ""}
                      </p>
                      {staffSeleccionado ? (
                        <p className={`mt-2 text-sm ${summarySoftClass}`}>
                          Profesional: {staffSeleccionado.nombre}
                        </p>
                      ) : null}
                      {branchSeleccionada ? (
                        <p className={`mt-2 text-sm ${summarySoftClass}`}>
                          Sucursal: {branchSeleccionada.nombre}
                        </p>
                      ) : null}
                      {direccionSucursalSeleccionada ? (
                        <p className={`mt-1 text-sm ${summarySoftClass}`}>
                          Dirección: {direccionSucursalSeleccionada}
                        </p>
                      ) : null}
                    </div>

                    <div className={summaryCardClass}>
                      <p className={`mb-1 text-sm ${summaryMutedClass}`}>Horario</p>
                      <p className={`text-lg font-bold ${summaryStrongClass}`}>
                        {diaSeleccionado?.etiqueta} - {horario}
                      </p>
                      {diaSeleccionado?.fechaTexto && (
                        <p className={`mt-2 text-sm ${summaryMutedClass}`}>
                          {diaSeleccionado.fechaTexto}
                        </p>
                      )}
                    </div>

                    <div className={summaryCardClass}>
                      <p className={`mb-1 text-sm ${summaryMutedClass}`}>Cliente</p>
                      <p className={`text-lg font-bold ${summaryStrongClass}`}>
                        {nombre || "Sin nombre"}
                      </p>
                    </div>

                    <div className={summaryCardClass}>
                      <p className={`mb-1 text-sm ${summaryMutedClass}`}>Teléfono</p>
                      <p className={`break-words text-lg font-bold ${summaryStrongClass}`}>
                        {telefono || "Sin teléfono"}
                      </p>
                    </div>
                  </div>

                  {observacion.trim() && (
                    <div className={`mb-5 ${summaryCardClass}`}>
                      <p className={`mb-1 text-sm ${summaryMutedClass}`}>
                        Observación
                      </p>
                      <p className={`break-words font-semibold ${summaryStrongClass}`}>
                        {observacion}
                      </p>
                    </div>
                  )}

                  {mostrarDatosDelTurno && (
                    <div className={`mb-5 ${summaryCardClass}`}>
                      <p className={`mb-1 text-sm ${summaryMutedClass}`}>
                        Datos para llegar
                      </p>
                      {nombreNegocio ? (
                        <p className={`font-bold ${summaryStrongClass}`}>
                          {nombreNegocio}
                        </p>
                      ) : null}
                      {branchSeleccionada ? (
                        <p className={`mt-1 text-sm ${summarySoftClass}`}>
                          Sucursal: {branchSeleccionada.nombre}
                        </p>
                      ) : null}
                      {direccionTurno ? (
                        <p className={`mt-1 text-sm ${summarySoftClass}`}>
                          Dirección: {direccionTurno}
                        </p>
                      ) : null}
                      {whatsappNegocioHref ? (
                        <a
                          href={whatsappNegocioHref}
                          target="_blank"
                          rel="noreferrer"
                          className={isLightTheme ? "mt-2 inline-flex text-sm font-bold text-neutral-950 underline underline-offset-4" : "mt-2 inline-flex text-sm font-medium text-white underline underline-offset-4"}
                        >
                          Consultar por WhatsApp
                        </a>
                      ) : null}
                    </div>
                  )}

                  {errorReserva && (
                    <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-100">
                      {errorReserva}
                    </div>
                  )}

                  {!confirmado ? (
                    <div className={`sticky bottom-3 z-10 flex flex-col-reverse gap-3 rounded-2xl border p-3 shadow-2xl backdrop-blur sm:static sm:flex-row sm:items-center sm:justify-between sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none ${isLightTheme ? "border-black/5 bg-white/85 shadow-black/10" : "border-white/10 bg-neutral-950/85 shadow-black/30"}`}>
                      <button
                        type="button"
                        onClick={volver}
                        disabled={guardandoTurno}
                        className={isLightTheme ? "w-full rounded-xl border border-neutral-300 px-6 py-3 font-semibold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40 sm:w-auto" : "w-full rounded-xl border border-neutral-700 px-6 py-3 text-neutral-300 transition hover:bg-white/5 disabled:opacity-40 sm:w-auto"}
                      >
                        Volver
                      </button>

                      <button
                        type="button"
                        onClick={confirmarTurno}
                        disabled={guardandoTurno}
                        className="premium-focus premium-interaction w-full rounded-2xl px-6 py-3 font-bold text-white shadow-lg hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {guardandoTurno ? "Guardando..." : "Confirmar turno"}
                      </button>
                    </div>
                  ) : (
                    <RevealOnScroll variant="scale-in" className="rounded-2xl border border-green-500/20 bg-green-500/10 p-5">
                      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-500 text-xl font-black text-white shadow-lg shadow-green-500/20">
                        ✓
                      </div>
                      <p className={isLightTheme ? "mb-2 font-semibold text-green-700" : "mb-2 font-semibold text-green-300"}>
                        Turno confirmado correctamente
                      </p>

                      <p className={isLightTheme ? "text-neutral-700" : "text-neutral-200"}>
                        {nombreNegocio
                          ? `Tu turno ya quedó confirmado y registrado en la agenda de ${nombreNegocio}.`
                          : "Tu turno ya quedó confirmado y registrado correctamente."}
                      </p>

                      <div className={isLightTheme ? "mt-4 rounded-xl border border-neutral-200 bg-white/70 p-4" : "mt-4 rounded-xl border border-white/10 bg-black/20 p-4"}>
                        <p className={isLightTheme ? "text-sm text-neutral-500" : "text-sm text-neutral-300"}>
                          Resumen final:
                        </p>
                        <p className={isLightTheme ? "mt-2 font-medium text-neutral-950" : "mt-2 font-medium text-white"}>
                          {servicioSeleccionado?.nombre} ·{" "}
                          {diaSeleccionado?.fechaTexto} · {horario}
                        </p>
                        {branchSeleccionada ? (
                          <p className={isLightTheme ? "mt-2 text-sm text-neutral-600" : "mt-2 text-sm text-neutral-300"}>
                            Sucursal: {branchSeleccionada.nombre}
                          </p>
                        ) : null}
                        {direccionTurno ? (
                          <p className={isLightTheme ? "mt-2 text-sm text-neutral-600" : "mt-2 text-sm text-neutral-300"}>
                            Dirección: {direccionTurno}
                          </p>
                        ) : null}
                      </div>

                      <div className={isLightTheme ? "mt-4 space-y-2 text-sm text-neutral-700" : "mt-4 space-y-2 text-sm text-neutral-200"}>
                        <p>• Guardá este horario para no olvidarte.</p>
                        <p>
                          • Si necesitás cambiar algo, contactá al negocio por
                          WhatsApp.
                        </p>
                      </div>

                      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        {whatsappReservaHref ? (
                          <a
                            href={whatsappReservaHref}
                            target="_blank"
                            rel="noreferrer"
                            className="premium-focus premium-interaction inline-flex w-full items-center justify-center rounded-2xl px-5 py-3 text-sm font-bold text-white hover:brightness-110 sm:w-auto"
                            style={{ backgroundColor: primaryColor }}
                          >
                            Confirmar por WhatsApp
                          </a>
                        ) : null}

                        <button
                          type="button"
                          onClick={reiniciarReserva}
                          className={isLightTheme ? "w-full rounded-xl border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-100 sm:w-auto" : "w-full rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10 sm:w-auto"}
                        >
                          Reservar otro turno
                        </button>
                      </div>
                    </RevealOnScroll>
                  )}
                </Card>
                </RevealOnScroll>
              )}
            </>
          )}
        </div>
      </Container>
      {cancelCandidate ? (
        <div className="fixed inset-0 z-50 flex items-end bg-black/60 p-4 backdrop-blur-sm sm:items-center sm:justify-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-reservation-title"
            className={`w-full max-w-md rounded-3xl border p-5 shadow-2xl ${
              isLightTheme
                ? "border-neutral-200 bg-white text-neutral-950"
                : "border-white/10 bg-neutral-950 text-white"
            }`}
          >
            <h2 id="cancel-reservation-title" className="text-2xl font-black">
              ¿Querés cancelar este turno?
            </h2>
            <p className="mt-3 text-sm leading-6 opacity-70">
              Si cancelás el turno, ese horario quedará disponible para otra
              persona.
            </p>
            <div className="mt-4 rounded-2xl border border-current/10 p-4 text-sm">
              <p className="font-bold">{cancelCandidate.servicio}</p>
              <p className="mt-1 opacity-70">
                {formatDisplayDate(cancelCandidate.fecha)} · {cancelCandidate.hora}
              </p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setCancelCandidate(null)}
                disabled={Boolean(cancelingReservationId)}
                className="min-h-12 rounded-xl border border-current/15 px-4 py-3 text-sm font-bold transition hover:bg-current/5 disabled:opacity-50"
              >
                No, mantener turno
              </button>
              <button
                type="button"
                onClick={() => void cancelarTurnoConsultado()}
                disabled={Boolean(cancelingReservationId)}
                className="min-h-12 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-500 disabled:opacity-50"
              >
                {cancelingReservationId ? "Cancelando..." : "Sí, cancelar turno"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

