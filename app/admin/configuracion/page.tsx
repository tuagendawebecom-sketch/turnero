"use client";

import {
  FormEvent,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import PageIntro from "@/components/shared/PageIntro";
import Card from "@/components/shared/Card";
import {
  deleteBookingService,
  getAdminBusinessServices,
  getBusinessGeneralConfig,
  getBusinessProfile,
  getBusinessWeeklyHours,
  setBookingServiceActiveState,
  swapBookingServicesOrder,
  updateBookingService,
  updateBusinessGeneralConfig,
  updateBusinessWeeklyHours,
  upsertBusinessProfile,
  type AdminBusinessService,
  type BusinessWeeklyHours,
} from "@/lib/firebase/booking";
import { getCurrentBusinessId } from "@/lib/business/current";

const WEEK_DAYS = [
  { key: "lunes", label: "Lunes" },
  { key: "martes", label: "Martes" },
  { key: "miercoles", label: "Miércoles" },
  { key: "jueves", label: "Jueves" },
  { key: "viernes", label: "Viernes" },
  { key: "sabado", label: "Sábado" },
  { key: "domingo", label: "Domingo" },
] as const;

const VISUAL_PRESETS = [
  {
    name: "Verde + rojo",
    primary: "#22c55e",
    secondary: "#ef4444",
  },
  {
    name: "Elegante",
    primary: "#111827",
    secondary: "#c8a45d",
  },
  {
    name: "Estética",
    primary: "#be185d",
    secondary: "#f59e0b",
  },
  {
    name: "Consultorio",
    primary: "#2563eb",
    secondary: "#14b8a6",
  },
] as const;

type WeekDayKey = (typeof WEEK_DAYS)[number]["key"];

type GeneralConfigFormState = {
  nombreNegocio: string;
  whatsapp: string;
  direccion: string;
  logoUrl: string;
  faviconUrl: string;
  colorPrimario: string;
  colorSecundario: string;
  reservaTema: "oscuro" | "claro";
  heroEtiqueta: string;
  heroTitulo: string;
  heroSubtitulo: string;
  ctaPrincipalTexto: string;
  ctaSecundarioTexto: string;
  reservaTitulo: string;
  reservaSubtitulo: string;
  sobreTitulo: string;
  sobreTexto: string;
  queHacemosTitulo: string;
  queHacemosTexto: string;
  beneficios: string;
  beneficio1Titulo: string;
  beneficio1Texto: string;
  beneficio2Titulo: string;
  beneficio2Texto: string;
  beneficio3Titulo: string;
  beneficio3Texto: string;
  zonaAtencion: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  sitioWeb: string;
  heroImageUrl: string;
  galeriaImageUrl1: string;
  galeriaImageUrl2: string;
  seccion5ImageUrl: string;
  seccion7ImageUrl: string;
  mapaEmbedUrl: string;
  mapaLinkUrl: string;
  seoTitulo: string;
  seoDescripcion: string;
  footerTexto: string;
  landingSubtituloMarca: string;
  navServiciosTexto: string;
  navBeneficiosTexto: string;
  navPaquetesTexto: string;
  navContactoTexto: string;
  heroCardEtiqueta: string;
  heroCardTitulo: string;
  heroCardTexto: string;
  serviciosEtiqueta: string;
  beneficiosEtiqueta: string;
  beneficiosTitulo: string;
  beneficioDetalleTexto: string;
  paquetesEtiqueta: string;
  menuEtiqueta: string;
  menuTitulo: string;
  finalCtaEtiqueta: string;
  contactoTitulo: string;
  linksTitulo: string;
  mapaTexto: string;
  footerLegalTexto: string;
  desarrolladorTexto: string;
  desarrolladorCtaTexto: string;
  stat1Valor: string;
  stat1Texto: string;
  stat2Valor: string;
  stat2Texto: string;
  paquetesTitulo: string;
  paquete1Nombre: string;
  paquete1Texto: string;
  paquete2Nombre: string;
  paquete2Texto: string;
  paquete3Nombre: string;
  paquete3Texto: string;
  paquete1Feature1: string;
  paquete1Feature2: string;
  paquete1Feature3: string;
  paquete2Feature1: string;
  paquete2Feature2: string;
  paquete2Feature3: string;
  paquete3Feature1: string;
  paquete3Feature2: string;
  paquete3Feature3: string;
  experiencia1Titulo: string;
  experiencia1Texto: string;
  experiencia1Visible: boolean;
  experiencia2Titulo: string;
  experiencia2Texto: string;
  experiencia2Visible: boolean;
  experiencia3Titulo: string;
  experiencia3Texto: string;
  experiencia3Visible: boolean;
  faqEtiqueta: string;
  faqTitulo: string;
  faq1Pregunta: string;
  faq1Respuesta: string;
  faq2Pregunta: string;
  faq2Respuesta: string;
  faq3Pregunta: string;
  faq3Respuesta: string;
  finalCtaTitulo: string;
  finalCtaTexto: string;
  intervaloMin: string;
  anticipacionMinHoras: string;
  diasMaxReserva: string;
};

type BusinessProfileFormState = {
  nombre: string;
  slug: string;
  ownerNombre: string;
  ownerTelefono: string;
  ownerEmail: string;
  estado: "activo" | "suspendido";
  plan: "basico";
};

const INITIAL_GENERAL_FORM: GeneralConfigFormState = {
  nombreNegocio: "",
  whatsapp: "",
  direccion: "",
  logoUrl: "",
  faviconUrl: "",
  colorPrimario: "#22c55e",
  colorSecundario: "#ef4444",
  reservaTema: "oscuro",
  heroEtiqueta: "",
  heroTitulo: "",
  heroSubtitulo: "",
  ctaPrincipalTexto: "",
  ctaSecundarioTexto: "",
  reservaTitulo: "",
  reservaSubtitulo: "",
  sobreTitulo: "",
  sobreTexto: "",
  queHacemosTitulo: "",
  queHacemosTexto: "",
  beneficios: "",
  beneficio1Titulo: "Puntualidad",
  beneficio1Texto: "",
  beneficio2Titulo: "Criterio profesional",
  beneficio2Texto: "",
  beneficio3Titulo: "Atención cercana",
  beneficio3Texto: "",
  zonaAtencion: "",
  instagram: "",
  facebook: "",
  tiktok: "",
  sitioWeb: "",
  heroImageUrl: "",
  galeriaImageUrl1: "",
  galeriaImageUrl2: "",
  seccion5ImageUrl: "",
  seccion7ImageUrl: "",
  mapaEmbedUrl: "",
  mapaLinkUrl: "",
  seoTitulo: "",
  seoDescripcion: "",
  footerTexto: "",
  landingSubtituloMarca: "",
  navServiciosTexto: "",
  navBeneficiosTexto: "",
  navPaquetesTexto: "",
  navContactoTexto: "",
  heroCardEtiqueta: "",
  heroCardTitulo: "",
  heroCardTexto: "",
  serviciosEtiqueta: "",
  beneficiosEtiqueta: "",
  beneficiosTitulo: "",
  beneficioDetalleTexto: "",
  paquetesEtiqueta: "",
  menuEtiqueta: "Ambiente",
  menuTitulo: "Una experiencia prolija también se nota en el lugar.",
  finalCtaEtiqueta: "Próximo paso",
  contactoTitulo: "",
  linksTitulo: "",
  mapaTexto: "",
  footerLegalTexto: "Atención profesional con agenda online.",
  desarrolladorTexto: "",
  desarrolladorCtaTexto: "",
  stat1Valor: "",
  stat1Texto: "",
  stat2Valor: "",
  stat2Texto: "",
  paquetesTitulo: "Opciones pensadas para distintos ritmos de cuidado.",
  paquete1Nombre: "Completo",
  paquete1Texto: "",
  paquete2Nombre: "Mantenimiento",
  paquete2Texto: "Ideal para sostener la forma, emprolijar detalles y mantener el estilo al día.",
  paquete3Nombre: "Rápido",
  paquete3Texto: "",
  paquete1Feature1: "",
  paquete1Feature2: "",
  paquete1Feature3: "",
  paquete2Feature1: "",
  paquete2Feature2: "",
  paquete2Feature3: "",
  paquete3Feature1: "",
  paquete3Feature2: "",
  paquete3Feature3: "",
  experiencia1Titulo: "Presencia cuidada",
  experiencia1Texto: "",
  experiencia1Visible: true,
  experiencia2Titulo: "Detalles visibles",
  experiencia2Texto: "",
  experiencia2Visible: true,
  experiencia3Titulo: "Experiencia consistente",
  experiencia3Texto: "",
  experiencia3Visible: true,
  faqEtiqueta: "Preguntas frecuentes",
  faqTitulo: "",
  faq1Pregunta: "",
  faq1Respuesta: "",
  faq2Pregunta: "",
  faq2Respuesta: "",
  faq3Pregunta: "",
  faq3Respuesta: "",
  finalCtaTitulo: "Llegá con una idea clara y salí listo.",
  finalCtaTexto: "",
  intervaloMin: "30",
  anticipacionMinHoras: "0",
  diasMaxReserva: "30",
};

const INITIAL_PROFILE_FORM: BusinessProfileFormState = {
  nombre: "",
  slug: "",
  ownerNombre: "",
  ownerTelefono: "",
  ownerEmail: "",
  estado: "activo",
  plan: "basico",
};

const NEUTRAL_LANDING_PRESET: Partial<GeneralConfigFormState> = {
  landingSubtituloMarca: "Servicios con reserva online",
  navServiciosTexto: "Servicios",
  navBeneficiosTexto: "Confianza",
  navPaquetesTexto: "Opciones",
  navContactoTexto: "Contacto",
  heroEtiqueta: "Servicios con reserva online",
  heroTitulo: "Una web clara para mostrar tu negocio y recibir turnos",
  heroSubtitulo:
    "Presentá tu propuesta, organizá tus horarios y dejá que tus clientes reserven desde el celular sin mensajes de ida y vuelta.",
  ctaPrincipalTexto: "Reservar turno",
  ctaSecundarioTexto: "Consultar por WhatsApp",
  heroCardEtiqueta: "Reserva online",
  heroCardTitulo: "Tu próximo turno empieza acá.",
  heroCardTexto: "Elegí servicio, profesional, día y horario en minutos.",
  serviciosEtiqueta: "Servicios",
  queHacemosTitulo: "Mostrá servicios claros y fáciles de reservar.",
  queHacemosTexto:
    "Esta sección ordena qué hace el negocio, cómo trabaja y por qué conviene reservar desde la web.",
  beneficiosEtiqueta: "Confianza",
  beneficiosTitulo: "Motivos concretos para elegir este negocio.",
  beneficioDetalleTexto:
    "Una experiencia clara, cuidada y consistente antes, durante y después de cada visita.",
  beneficios: "Atención personalizada\nInformación clara\nReserva simple",
  beneficio1Titulo: "Atención personalizada",
  beneficio1Texto:
    "Cada cliente encuentra una propuesta clara antes de comunicarse o reservar.",
  beneficio2Titulo: "Información clara",
  beneficio2Texto:
    "Servicios, horarios, ubicación y contacto quedan reunidos en un solo lugar.",
  beneficio3Titulo: "Reserva simple",
  beneficio3Texto:
    "El cliente elige servicio, profesional, día y horario desde el celular.",
  paquetesEtiqueta: "Opciones",
  paquetesTitulo: "Opciones pensadas para distintos tipos de clientes.",
  paquete1Nombre: "Servicio completo",
  paquete1Texto: "Para quienes necesitan una atención integral en una sola visita.",
  paquete2Nombre: "Mantenimiento",
  paquete2Texto: "Ideal para sostener una rutina de cuidado o seguimiento.",
  paquete3Nombre: "Consulta express",
  paquete3Texto: "Una visita puntual para resolver una necesidad concreta.",
  menuEtiqueta: "Experiencia",
  menuTitulo: "Una presencia digital prolija también comunica profesionalismo.",
  finalCtaEtiqueta: "Próximo paso",
  finalCtaTitulo: "De la visita a la reserva en pocos pasos.",
  finalCtaTexto:
    "Permití que tus clientes coordinen su turno con anticipación y sin demoras innecesarias.",
  seccion5ImageUrl:
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=90",
  seccion7ImageUrl:
    "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=90",
  contactoTitulo: "Contacto",
  linksTitulo: "Links útiles",
  mapaTexto: "Abrir mapa",
  footerLegalTexto: "Atención profesional con agenda online.",
  footerTexto:
    "Atención profesional, contacto directo y una experiencia cuidada de principio a fin.",
  desarrolladorTexto: "Desarrollado por Miq Web.",
  desarrolladorCtaTexto: "Quiero una web como esta",
  stat1Valor: "10+",
  stat1Texto: "Años de experiencia",
  stat2Valor: "5000+",
  stat2Texto: "Clientes atendidos",
};

const BEAUTY_LANDING_PRESET: Partial<GeneralConfigFormState> = {
  landingSubtituloMarca: "Estética y bienestar",
  navServiciosTexto: "Tratamientos",
  navBeneficiosTexto: "Cuidado",
  navPaquetesTexto: "Rutinas",
  navContactoTexto: "Contacto",
  heroEtiqueta: "Estética profesional",
  heroTitulo: "Tratamientos estéticos con reserva online simple",
  heroSubtitulo:
    "Mostrá tus tratamientos, transmití confianza y permití que cada clienta reserve su próximo turno desde el celular.",
  ctaPrincipalTexto: "Reservar turno",
  ctaSecundarioTexto: "Consultar por WhatsApp",
  heroCardEtiqueta: "Reserva online",
  heroCardTitulo: "Tu próximo cuidado empieza acá.",
  heroCardTexto: "Elegí tratamiento, profesional, día y horario en minutos.",
  serviciosEtiqueta: "Tratamientos",
  queHacemosTitulo: "Tratamientos claros para cada necesidad.",
  queHacemosTexto:
    "Organizá faciales, corporales, depilación, masajes o servicios de belleza con duración, precio y disponibilidad visibles.",
  beneficiosEtiqueta: "Cuidado",
  beneficiosTitulo: "Un espacio pensado para que te sientas cómoda y acompañada.",
  beneficioDetalleTexto:
    "Cada visita combina higiene, atención personalizada y seguimiento claro.",
  beneficios: "Atención personalizada\nHigiene y confort\nResultados cuidados",
  beneficio1Titulo: "Atención personalizada",
  beneficio1Texto:
    "Cada tratamiento se adapta a la necesidad, rutina y objetivo de la persona.",
  beneficio2Titulo: "Higiene y confort",
  beneficio2Texto:
    "El espacio, los tiempos y los materiales se preparan para una experiencia tranquila.",
  beneficio3Titulo: "Resultados cuidados",
  beneficio3Texto:
    "La propuesta prioriza asesoramiento claro, constancia y confianza.",
  paquetesEtiqueta: "Rutinas",
  paquetesTitulo: "Opciones para distintos objetivos de cuidado.",
  paquete1Nombre: "Facial completo",
  paquete1Texto: "Limpieza, cuidado y asesoramiento para renovar la piel.",
  paquete2Nombre: "Corporal",
  paquete2Texto: "Tratamientos pensados para relajación, estética y bienestar.",
  paquete3Nombre: "Express",
  paquete3Texto: "Una visita puntual para resolver un cuidado específico.",
  menuEtiqueta: "Experiencia",
  menuTitulo: "Cuidado, privacidad y calma en cada visita.",
  finalCtaEtiqueta: "Próximo cuidado",
  finalCtaTitulo: "Reservá tu momento sin esperar una respuesta.",
  finalCtaTexto:
    "Elegí el tratamiento, revisá disponibilidad y coordiná tu visita en pocos pasos.",
  seccion5ImageUrl:
    "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1400&q=90",
  seccion7ImageUrl:
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1400&q=90",
  contactoTitulo: "Contacto",
  linksTitulo: "Links útiles",
  mapaTexto: "Abrir mapa",
  footerLegalTexto: "Estética y bienestar con agenda online.",
  footerTexto:
    "Tratamientos estéticos, atención personalizada y reserva online para coordinar tu visita con tranquilidad.",
  desarrolladorTexto: "Desarrollado por Miq Web.",
  desarrolladorCtaTexto: "Quiero una web como esta",
  stat1Valor: "10+",
  stat1Texto: "Tratamientos disponibles",
  stat2Valor: "100%",
  stat2Texto: "Reserva online",
};

function createEmptyWeeklyHours(): BusinessWeeklyHours {
  return {
    domingo: [],
    lunes: [],
    martes: [],
    miercoles: [],
    jueves: [],
    viernes: [],
    sabado: [],
  };
}

type EditServiceFormState = {
  nombre: string;
  duracionMin: string;
  precio: string;
};

const INITIAL_EDIT_FORM: EditServiceFormState = {
  nombre: "",
  duracionMin: "",
  precio: "",
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidHexColor(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

function getAdminAssetSrc(value: string) {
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

function AssetPreview({
  label,
  value,
  compact = false,
}: {
  label: string;
  value: string;
  compact?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const [retryVersion, setRetryVersion] = useState(0);
  const src = getAdminAssetSrc(value);
  const previewSrc = useMemo(() => {
    if (!src || !src.startsWith("/")) {
      return src;
    }

    const separator = src.includes("?") ? "&" : "?";
    return `${src}${separator}preview=${retryVersion}`;
  }, [retryVersion, src]);
  const hasError = Boolean(previewSrc && failedSrc === previewSrc);

  if (!src) {
    return (
      <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-5 text-neutral-500">
        {label}: sin ruta cargada.
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">
        Vista previa de {label}
      </p>
      {hasError ? (
        <div className="mt-3 space-y-3">
          <p className="text-sm leading-6 text-red-300">
            No se pudo cargar <span className="font-semibold">{src}</span>.
            Revisá mayúsculas/minúsculas y que el archivo exista dentro de public.
          </p>
          <button
            type="button"
            onClick={() => {
              setFailedSrc("");
              setRetryVersion((current) => current + 1);
            }}
            className="rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-neutral-200 transition hover:bg-white/10"
          >
            Reintentar vista previa
          </button>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewSrc}
          alt={`Vista previa de ${label}`}
          className={
            compact
              ? "mt-3 h-16 w-16 rounded-2xl object-cover ring-1 ring-white/10"
              : "mt-3 max-h-28 max-w-full rounded-2xl object-contain ring-1 ring-white/10"
          }
          onLoad={() => setFailedSrc("")}
          onError={() => setFailedSrc(previewSrc)}
        />
      )}
      <p className="mt-3 break-all text-xs text-neutral-500">{src}</p>
    </div>
  );
}

function ConfigDetails({
  id,
  title,
  description,
  defaultOpen = false,
  children,
}: {
  id: string;
  title: string;
  description: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      id={id}
      open={defaultOpen}
      className="group md:col-span-2 scroll-mt-24 overflow-hidden rounded-3xl border border-white/10 bg-black/20 transition open:border-white/15 open:bg-white/[0.03]"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 outline-none transition hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-white/30 sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-base font-semibold text-white sm:text-lg">
            {title}
          </span>
          <span className="mt-1 block text-xs leading-5 text-neutral-500 sm:text-sm">
            {description}
          </span>
        </span>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5 text-lg font-bold text-white transition group-open:rotate-180">
          <span aria-hidden="true">⌄</span>
          <span className="sr-only">Abrir o cerrar sección</span>
        </span>
      </summary>
      <div className="grid gap-4 border-t border-white/10 p-4 sm:p-5 md:grid-cols-2">
        {children}
      </div>
    </details>
  );
}

export default function ConfiguracionPage() {
  const [services, setServices] = useState<AdminBusinessService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [profileForm, setProfileForm] =
    useState<BusinessProfileFormState>(INITIAL_PROFILE_FORM);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccessMessage, setProfileSuccessMessage] = useState<
    string | null
  >(null);

  const [generalForm, setGeneralForm] =
    useState<GeneralConfigFormState>(INITIAL_GENERAL_FORM);
  const [generalLoading, setGeneralLoading] = useState(true);
  const [generalSaving, setGeneralSaving] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [generalSuccessMessage, setGeneralSuccessMessage] = useState<
    string | null
  >(null);

  const [weeklyHours, setWeeklyHours] =
    useState<BusinessWeeklyHours>(createEmptyWeeklyHours());
  const [weeklyLoading, setWeeklyLoading] = useState(true);
  const [weeklySaving, setWeeklySaving] = useState(false);
  const [weeklyError, setWeeklyError] = useState<string | null>(null);
  const [weeklySuccessMessage, setWeeklySuccessMessage] = useState<
    string | null
  >(null);

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditServiceFormState>(
    INITIAL_EDIT_FORM
  );
  const [editError, setEditError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const negocioId = useMemo(() => getCurrentBusinessId(), []);

  const loadServices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getAdminBusinessServices(negocioId);
      setServices(data);
    } catch (err) {
      console.error("Error al cargar servicios:", err);
      setError("No se pudieron cargar los servicios reales del negocio.");
    } finally {
      setLoading(false);
    }
  }, [negocioId]);

  const loadBusinessProfile = useCallback(async () => {
    try {
      setProfileLoading(true);
      setProfileError(null);

      const data = await getBusinessProfile(negocioId);

      setProfileForm({
        nombre: data?.nombre ?? "",
        slug: data?.slug ?? negocioId,
        ownerNombre: data?.ownerNombre ?? "",
        ownerTelefono: data?.ownerTelefono ?? "",
        ownerEmail: data?.ownerEmail ?? "",
        estado: data?.estado ?? "activo",
        plan: data?.plan ?? "basico",
      });
    } catch (err) {
      console.error("Error al cargar perfil del negocio:", err);
      setProfileError("No se pudo cargar el perfil del cliente/negocio.");
    } finally {
      setProfileLoading(false);
    }
  }, [negocioId]);

  const loadGeneralConfig = useCallback(async () => {
    try {
      setGeneralLoading(true);
      setGeneralError(null);

      const data = await getBusinessGeneralConfig(negocioId);

      setGeneralForm({
        nombreNegocio: data.nombreNegocio,
        whatsapp: data.whatsapp,
        direccion: data.direccion,
        logoUrl: data.logoUrl,
        faviconUrl: data.faviconUrl,
        colorPrimario: data.colorPrimario,
        colorSecundario: data.colorSecundario,
        reservaTema: data.reservaTema,
        heroEtiqueta: data.heroEtiqueta,
        heroTitulo: data.heroTitulo,
        heroSubtitulo: data.heroSubtitulo,
        ctaPrincipalTexto: data.ctaPrincipalTexto,
        ctaSecundarioTexto: data.ctaSecundarioTexto,
        reservaTitulo: data.reservaTitulo,
        reservaSubtitulo: data.reservaSubtitulo,
        sobreTitulo: data.sobreTitulo,
        sobreTexto: data.sobreTexto,
        queHacemosTitulo: data.queHacemosTitulo,
        queHacemosTexto: data.queHacemosTexto,
        beneficios: data.beneficios.join("\n"),
        beneficio1Titulo: data.beneficio1Titulo,
        beneficio1Texto: data.beneficio1Texto,
        beneficio2Titulo: data.beneficio2Titulo,
        beneficio2Texto: data.beneficio2Texto,
        beneficio3Titulo: data.beneficio3Titulo,
        beneficio3Texto: data.beneficio3Texto,
        zonaAtencion: data.zonaAtencion,
        instagram: data.instagram,
        facebook: data.facebook,
        tiktok: data.tiktok,
        sitioWeb: data.sitioWeb,
        heroImageUrl: data.heroImageUrl,
        galeriaImageUrl1: data.galeriaImageUrl1,
        galeriaImageUrl2: data.galeriaImageUrl2,
        seccion5ImageUrl: data.seccion5ImageUrl,
        seccion7ImageUrl: data.seccion7ImageUrl,
        mapaEmbedUrl: data.mapaEmbedUrl,
        mapaLinkUrl: data.mapaLinkUrl,
        seoTitulo: data.seoTitulo,
        seoDescripcion: data.seoDescripcion,
        footerTexto: data.footerTexto,
        landingSubtituloMarca: data.landingSubtituloMarca,
        navServiciosTexto: data.navServiciosTexto,
        navBeneficiosTexto: data.navBeneficiosTexto,
        navPaquetesTexto: data.navPaquetesTexto,
        navContactoTexto: data.navContactoTexto,
        heroCardEtiqueta: data.heroCardEtiqueta,
        heroCardTitulo: data.heroCardTitulo,
        heroCardTexto: data.heroCardTexto,
        serviciosEtiqueta: data.serviciosEtiqueta,
        beneficiosEtiqueta: data.beneficiosEtiqueta,
        beneficiosTitulo: data.beneficiosTitulo,
        beneficioDetalleTexto: data.beneficioDetalleTexto,
        paquetesEtiqueta: data.paquetesEtiqueta,
        menuEtiqueta: data.menuEtiqueta,
        menuTitulo: data.menuTitulo,
        finalCtaEtiqueta: data.finalCtaEtiqueta,
        contactoTitulo: data.contactoTitulo,
        linksTitulo: data.linksTitulo,
        mapaTexto: data.mapaTexto,
        footerLegalTexto: data.footerLegalTexto,
        desarrolladorTexto: data.desarrolladorTexto,
        desarrolladorCtaTexto: data.desarrolladorCtaTexto,
        stat1Valor: data.stat1Valor,
        stat1Texto: data.stat1Texto,
        stat2Valor: data.stat2Valor,
        stat2Texto: data.stat2Texto,
        paquetesTitulo: data.paquetesTitulo,
        paquete1Nombre: data.paquete1Nombre,
        paquete1Texto: data.paquete1Texto,
        paquete2Nombre: data.paquete2Nombre,
        paquete2Texto: data.paquete2Texto,
        paquete3Nombre: data.paquete3Nombre,
        paquete3Texto: data.paquete3Texto,
        paquete1Feature1: data.paquete1Feature1,
        paquete1Feature2: data.paquete1Feature2,
        paquete1Feature3: data.paquete1Feature3,
        paquete2Feature1: data.paquete2Feature1,
        paquete2Feature2: data.paquete2Feature2,
        paquete2Feature3: data.paquete2Feature3,
        paquete3Feature1: data.paquete3Feature1,
        paquete3Feature2: data.paquete3Feature2,
        paquete3Feature3: data.paquete3Feature3,
        experiencia1Titulo: data.experiencia1Titulo,
        experiencia1Texto: data.experiencia1Texto,
        experiencia1Visible: data.experiencia1Visible,
        experiencia2Titulo: data.experiencia2Titulo,
        experiencia2Texto: data.experiencia2Texto,
        experiencia2Visible: data.experiencia2Visible,
        experiencia3Titulo: data.experiencia3Titulo,
        experiencia3Texto: data.experiencia3Texto,
        experiencia3Visible: data.experiencia3Visible,
        faqEtiqueta: data.faqEtiqueta,
        faqTitulo: data.faqTitulo,
        faq1Pregunta: data.faq1Pregunta,
        faq1Respuesta: data.faq1Respuesta,
        faq2Pregunta: data.faq2Pregunta,
        faq2Respuesta: data.faq2Respuesta,
        faq3Pregunta: data.faq3Pregunta,
        faq3Respuesta: data.faq3Respuesta,
        finalCtaTitulo: data.finalCtaTitulo,
        finalCtaTexto: data.finalCtaTexto,
        intervaloMin: String(data.intervaloMin),
        anticipacionMinHoras: String(data.anticipacionMinHoras),
        diasMaxReserva: String(data.diasMaxReserva),
      });
    } catch (err) {
      console.error("Error al cargar configuración general:", err);
      setGeneralError("No se pudo cargar la configuración general.");
    } finally {
      setGeneralLoading(false);
    }
  }, [negocioId]);

  const loadWeeklyHours = useCallback(async () => {
    try {
      setWeeklyLoading(true);
      setWeeklyError(null);

      const data = await getBusinessWeeklyHours(negocioId);
      setWeeklyHours(data);
    } catch (err) {
      console.error("Error al cargar horarios:", err);
      setWeeklyError("No se pudieron cargar los horarios semanales.");
    } finally {
      setWeeklyLoading(false);
    }
  }, [negocioId]);

  useEffect(() => {
    void loadServices();
    void loadBusinessProfile();
    void loadGeneralConfig();
    void loadWeeklyHours();
  }, [loadServices, loadBusinessProfile, loadGeneralConfig, loadWeeklyHours]);

  const publicBookingPath = "/reservar";

  const benefitLines = generalForm.beneficios
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  const imagePreviewUrls = [
    { label: "Hero", url: generalForm.heroImageUrl.trim() },
    { label: "Galería 1", url: generalForm.galeriaImageUrl1.trim() },
    { label: "Galería 2", url: generalForm.galeriaImageUrl2.trim() },
    { label: "Sección 5", url: generalForm.seccion5ImageUrl.trim() },
    { label: "Sección 7", url: generalForm.seccion7ImageUrl.trim() },
  ].filter((item) => item.url);

  const brandCompletionItems = [
    generalForm.nombreNegocio.trim() ? null : "Nombre visible",
    generalForm.whatsapp.trim() ? null : "WhatsApp",
    generalForm.heroTitulo.trim() ? null : "Título de portada",
    generalForm.heroSubtitulo.trim() ? null : "Subtítulo de portada",
    generalForm.heroImageUrl.trim() ? null : "Imagen principal",
    benefitLines.length > 0 ? null : "Beneficios",
  ].filter(Boolean) as string[];

  const handleSaveBusinessProfile = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setProfileError(null);
    setProfileSuccessMessage(null);

    const nombre = profileForm.nombre.trim();
    const slug = profileForm.slug.trim().toLowerCase();
    const ownerNombre = profileForm.ownerNombre.trim();
    const ownerTelefono = profileForm.ownerTelefono.trim();
    const ownerEmail = profileForm.ownerEmail.trim().toLowerCase();

    if (!nombre) {
      setProfileError("Ingresa el nombre del cliente/negocio.");
      return;
    }

    if (!slug) {
      setProfileError("El slug del negocio no puede quedar vacio.");
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setProfileError(
        "El slug solo puede tener letras minusculas, numeros y guiones medios."
      );
      return;
    }

    if (slug !== negocioId) {
      setProfileError(
        "Por ahora el slug debe mantenerse igual al identificador actual del negocio para no romper el MVP."
      );
      return;
    }

    if (ownerEmail && !isValidEmail(ownerEmail)) {
      setProfileError("Ingresa un email valido para el responsable.");
      return;
    }

    try {
      setProfileSaving(true);

      await upsertBusinessProfile({
        negocioId: negocioId,
        slug,
        nombre,
        ownerNombre,
        ownerTelefono,
        ownerEmail,
        estado: profileForm.estado,
        plan: profileForm.plan,
      });

      await loadBusinessProfile();
      setProfileSuccessMessage(
        "Perfil del cliente/negocio actualizado correctamente."
      );
    } catch (err) {
      console.error("Error al guardar perfil del negocio:", err);
      setProfileError("No se pudo guardar el perfil del cliente/negocio.");
    } finally {
      setProfileSaving(false);
    }
  };

  const applyLandingPreset = (
    preset: Partial<GeneralConfigFormState>,
    message: string
  ) => {
    setGeneralError(null);
    setGeneralSuccessMessage(message);
    setGeneralForm((current) => ({
      ...current,
      ...preset,
    }));
  };

  const applySpanishLandingDefaults = () => {
    applyLandingPreset(
      NEUTRAL_LANDING_PRESET,
      "Base neutra aplicada. Revisá los textos y guardá para publicarlos."
    );
  };

  const applyBeautyLandingDefaults = () => {
    applyLandingPreset(
      BEAUTY_LANDING_PRESET,
      "Preset de estética aplicado. Revisá datos reales, imágenes y guardá."
    );
  };

  const handleSaveGeneralConfig = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setGeneralError(null);
    setGeneralSuccessMessage(null);

    const nombreNegocio = generalForm.nombreNegocio.trim();
    const whatsapp = generalForm.whatsapp.trim();
    const direccion = generalForm.direccion.trim();
    const beneficios = generalForm.beneficios
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
    const intervaloMin = Number(generalForm.intervaloMin);
    const anticipacionMinHoras = Number(generalForm.anticipacionMinHoras);
    const diasMaxReserva = Number(generalForm.diasMaxReserva);

    if (!nombreNegocio) {
      setGeneralError("Ingresa el nombre visible del negocio.");
      return;
    }

    if (
      !isValidHexColor(generalForm.colorPrimario) ||
      !isValidHexColor(generalForm.colorSecundario)
    ) {
      setGeneralError("Los colores deben tener formato HEX. Ejemplo: #22c55e.");
      return;
    }

    if (!Number.isFinite(intervaloMin) || intervaloMin <= 0) {
      setGeneralError("El intervalo debe ser mayor a 0.");
      return;
    }

    if (!Number.isFinite(anticipacionMinHoras) || anticipacionMinHoras < 0) {
      setGeneralError(
        "La anticipación mínima en horas no puede ser negativa."
      );
      return;
    }

    if (!Number.isFinite(diasMaxReserva) || diasMaxReserva <= 0) {
      setGeneralError("Los días máximos de reserva deben ser mayor a 0.");
      return;
    }

    try {
      setGeneralSaving(true);

      await updateBusinessGeneralConfig({
        negocioId: negocioId,
        nombreNegocio,
        whatsapp,
        direccion,
        logoUrl: generalForm.logoUrl.trim(),
        faviconUrl: generalForm.faviconUrl.trim(),
        colorPrimario: generalForm.colorPrimario.trim(),
        colorSecundario: generalForm.colorSecundario.trim(),
        reservaTema: generalForm.reservaTema,
        heroEtiqueta: generalForm.heroEtiqueta.trim(),
        heroTitulo: generalForm.heroTitulo.trim(),
        heroSubtitulo: generalForm.heroSubtitulo.trim(),
        ctaPrincipalTexto: generalForm.ctaPrincipalTexto.trim(),
        ctaSecundarioTexto: generalForm.ctaSecundarioTexto.trim(),
        reservaTitulo: generalForm.reservaTitulo.trim(),
        reservaSubtitulo: generalForm.reservaSubtitulo.trim(),
        sobreTitulo: generalForm.sobreTitulo.trim(),
        sobreTexto: generalForm.sobreTexto.trim(),
        queHacemosTitulo: generalForm.queHacemosTitulo.trim(),
        queHacemosTexto: generalForm.queHacemosTexto.trim(),
        beneficios,
        beneficio1Titulo: generalForm.beneficio1Titulo.trim(),
        beneficio1Texto: generalForm.beneficio1Texto.trim(),
        beneficio2Titulo: generalForm.beneficio2Titulo.trim(),
        beneficio2Texto: generalForm.beneficio2Texto.trim(),
        beneficio3Titulo: generalForm.beneficio3Titulo.trim(),
        beneficio3Texto: generalForm.beneficio3Texto.trim(),
        zonaAtencion: generalForm.zonaAtencion.trim(),
        instagram: generalForm.instagram.trim(),
        facebook: generalForm.facebook.trim(),
        tiktok: generalForm.tiktok.trim(),
        sitioWeb: generalForm.sitioWeb.trim(),
        heroImageUrl: generalForm.heroImageUrl.trim(),
        galeriaImageUrl1: generalForm.galeriaImageUrl1.trim(),
        galeriaImageUrl2: generalForm.galeriaImageUrl2.trim(),
        seccion5ImageUrl: generalForm.seccion5ImageUrl.trim(),
        seccion7ImageUrl: generalForm.seccion7ImageUrl.trim(),
        mapaEmbedUrl: generalForm.mapaEmbedUrl.trim(),
        mapaLinkUrl: generalForm.mapaLinkUrl.trim(),
        seoTitulo: generalForm.seoTitulo.trim(),
        seoDescripcion: generalForm.seoDescripcion.trim(),
        footerTexto: generalForm.footerTexto.trim(),
        landingSubtituloMarca: generalForm.landingSubtituloMarca.trim(),
        navServiciosTexto: generalForm.navServiciosTexto.trim(),
        navBeneficiosTexto: generalForm.navBeneficiosTexto.trim(),
        navPaquetesTexto: generalForm.navPaquetesTexto.trim(),
        navContactoTexto: generalForm.navContactoTexto.trim(),
        heroCardEtiqueta: generalForm.heroCardEtiqueta.trim(),
        heroCardTitulo: generalForm.heroCardTitulo.trim(),
        heroCardTexto: generalForm.heroCardTexto.trim(),
        serviciosEtiqueta: generalForm.serviciosEtiqueta.trim(),
        beneficiosEtiqueta: generalForm.beneficiosEtiqueta.trim(),
        beneficiosTitulo: generalForm.beneficiosTitulo.trim(),
        beneficioDetalleTexto: generalForm.beneficioDetalleTexto.trim(),
        paquetesEtiqueta: generalForm.paquetesEtiqueta.trim(),
        menuEtiqueta: generalForm.menuEtiqueta.trim(),
        menuTitulo: generalForm.menuTitulo.trim(),
        finalCtaEtiqueta: generalForm.finalCtaEtiqueta.trim(),
        contactoTitulo: generalForm.contactoTitulo.trim(),
        linksTitulo: generalForm.linksTitulo.trim(),
        mapaTexto: generalForm.mapaTexto.trim(),
        footerLegalTexto: generalForm.footerLegalTexto.trim(),
        desarrolladorTexto: generalForm.desarrolladorTexto.trim(),
        desarrolladorCtaTexto: generalForm.desarrolladorCtaTexto.trim(),
        stat1Valor: generalForm.stat1Valor.trim(),
        stat1Texto: generalForm.stat1Texto.trim(),
        stat2Valor: generalForm.stat2Valor.trim(),
        stat2Texto: generalForm.stat2Texto.trim(),
        paquetesTitulo: generalForm.paquetesTitulo.trim(),
        paquete1Nombre: generalForm.paquete1Nombre.trim(),
        paquete1Texto: generalForm.paquete1Texto.trim(),
        paquete2Nombre: generalForm.paquete2Nombre.trim(),
        paquete2Texto: generalForm.paquete2Texto.trim(),
        paquete3Nombre: generalForm.paquete3Nombre.trim(),
        paquete3Texto: generalForm.paquete3Texto.trim(),
        paquete1Feature1: generalForm.paquete1Feature1.trim(),
        paquete1Feature2: generalForm.paquete1Feature2.trim(),
        paquete1Feature3: generalForm.paquete1Feature3.trim(),
        paquete2Feature1: generalForm.paquete2Feature1.trim(),
        paquete2Feature2: generalForm.paquete2Feature2.trim(),
        paquete2Feature3: generalForm.paquete2Feature3.trim(),
        paquete3Feature1: generalForm.paquete3Feature1.trim(),
        paquete3Feature2: generalForm.paquete3Feature2.trim(),
        paquete3Feature3: generalForm.paquete3Feature3.trim(),
        experiencia1Titulo: generalForm.experiencia1Titulo.trim(),
        experiencia1Texto: generalForm.experiencia1Texto.trim(),
        experiencia1Visible: generalForm.experiencia1Visible,
        experiencia2Titulo: generalForm.experiencia2Titulo.trim(),
        experiencia2Texto: generalForm.experiencia2Texto.trim(),
        experiencia2Visible: generalForm.experiencia2Visible,
        experiencia3Titulo: generalForm.experiencia3Titulo.trim(),
        experiencia3Texto: generalForm.experiencia3Texto.trim(),
        experiencia3Visible: generalForm.experiencia3Visible,
        faqEtiqueta: generalForm.faqEtiqueta.trim(),
        faqTitulo: generalForm.faqTitulo.trim(),
        faq1Pregunta: generalForm.faq1Pregunta.trim(),
        faq1Respuesta: generalForm.faq1Respuesta.trim(),
        faq2Pregunta: generalForm.faq2Pregunta.trim(),
        faq2Respuesta: generalForm.faq2Respuesta.trim(),
        faq3Pregunta: generalForm.faq3Pregunta.trim(),
        faq3Respuesta: generalForm.faq3Respuesta.trim(),
        finalCtaTitulo: generalForm.finalCtaTitulo.trim(),
        finalCtaTexto: generalForm.finalCtaTexto.trim(),
        intervaloMin,
        anticipacionMinHoras,
        diasMaxReserva,
      });

      await loadGeneralConfig();
      setGeneralSuccessMessage(
        "Configuración general actualizada correctamente."
      );
    } catch (err) {
      console.error("Error al guardar configuración general:", err);
      setGeneralError("No se pudo guardar la configuración general.");
    } finally {
      setGeneralSaving(false);
    }
  };

  const handleWeeklyBlockChange = (
    dayKey: WeekDayKey,
    blockIndex: number,
    field: "desde" | "hasta",
    value: string
  ) => {
    setWeeklyHours((current) => ({
      ...current,
      [dayKey]: current[dayKey].map((block, index) =>
        index === blockIndex ? { ...block, [field]: value } : block
      ),
    }));
  };

  const handleAddWeeklyBlock = (dayKey: WeekDayKey) => {
    setWeeklyError(null);
    setWeeklySuccessMessage(null);

    setWeeklyHours((current) => ({
      ...current,
      [dayKey]: [...current[dayKey], { desde: "09:00", hasta: "13:00" }],
    }));
  };

  const handleRemoveWeeklyBlock = (dayKey: WeekDayKey, blockIndex: number) => {
    setWeeklyError(null);
    setWeeklySuccessMessage(null);

    setWeeklyHours((current) => ({
      ...current,
      [dayKey]: current[dayKey].filter((_, index) => index !== blockIndex),
    }));
  };

  const handleSaveWeeklyHours = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setWeeklyError(null);
    setWeeklySuccessMessage(null);

    for (const day of WEEK_DAYS) {
      const blocks = weeklyHours[day.key] ?? [];

      for (let index = 0; index < blocks.length; index += 1) {
        const block = blocks[index];
        const desde = block.desde?.trim();
        const hasta = block.hasta?.trim();

        if (!desde || !hasta) {
          setWeeklyError(
            `Completa todos los horarios de ${day.label.toLowerCase()}.`
          );
          return;
        }

        if (desde >= hasta) {
          setWeeklyError(
            `En ${day.label}, cada bloque debe tener una hora de inicio menor que la hora de fin.`
          );
          return;
        }
      }
    }

    try {
      setWeeklySaving(true);

      await updateBusinessWeeklyHours({
        negocioId: negocioId,
        horarios: weeklyHours,
      });

      await loadWeeklyHours();
      setWeeklySuccessMessage("Horarios semanales actualizados correctamente.");
    } catch (err) {
      console.error("Error al guardar horarios:", err);
      setWeeklyError("No se pudieron guardar los horarios semanales.");
    } finally {
      setWeeklySaving(false);
    }
  };

  const handleToggleActive = async (service: AdminBusinessService) => {
    try {
      setTogglingId(service.id);
      setError(null);
      setSuccessMessage(null);

      await setBookingServiceActiveState(
        negocioId,
        service.id,
        !service.activo
      );

      await loadServices();
    } catch (err) {
      console.error("Error al actualizar servicio:", err);
      setError("No se pudo actualizar el estado del servicio.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleStartEdit = (service: AdminBusinessService) => {
    setEditingId(service.id);
    setEditError(null);
    setSuccessMessage(null);
    setEditForm({
      nombre: service.nombre,
      duracionMin: String(service.duracionMin),
      precio: String(service.precio),
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setUpdatingId(null);
    setEditError(null);
    setEditForm(INITIAL_EDIT_FORM);
  };

  const handleSaveEdit = async (serviceId: string) => {
    setEditError(null);
    setSuccessMessage(null);

    const nombre = editForm.nombre.trim();
    const duracionMin = Number(editForm.duracionMin);
    const precio = Number(editForm.precio);

    if (!nombre) {
      setEditError("Ingresa el nombre del servicio.");
      return;
    }

    if (!Number.isFinite(duracionMin) || duracionMin <= 0) {
      setEditError("La duración debe ser mayor a 0.");
      return;
    }

    if (!Number.isFinite(precio) || precio < 0) {
      setEditError("El precio no puede ser negativo.");
      return;
    }

    try {
      setUpdatingId(serviceId);

      await updateBookingService(negocioId, serviceId, {
        nombre,
        duracionMin,
        precio,
      });

      await loadServices();
      setEditingId(null);
      setEditForm(INITIAL_EDIT_FORM);
      setSuccessMessage("Servicio actualizado correctamente.");
    } catch (err) {
      console.error("Error al editar servicio:", err);
      setEditError("No se pudo actualizar el servicio.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteService = async (service: AdminBusinessService) => {
    const confirmed = window.confirm(
      `Queres eliminar el servicio "${service.nombre}"? Esta accion no se puede deshacer.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(service.id);
      setError(null);
      setSuccessMessage(null);

      await deleteBookingService(negocioId, service.id);

      if (editingId === service.id) {
        setEditingId(null);
        setEditForm(INITIAL_EDIT_FORM);
        setEditError(null);
      }

      await loadServices();
      setSuccessMessage("Servicio eliminado correctamente.");
    } catch (err) {
      console.error("Error al eliminar servicio:", err);
      setError("No se pudo eliminar el servicio.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleMoveService = async (
    service: AdminBusinessService,
    direction: "up" | "down"
  ) => {
    const currentIndex = services.findIndex((item) => item.id === service.id);

    if (currentIndex === -1) {
      return;
    }

    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= services.length) {
      return;
    }

    const targetService = services[targetIndex];

    try {
      setMovingId(service.id);
      setError(null);
      setSuccessMessage(null);

      if (editingId) {
        setEditingId(null);
        setEditForm(INITIAL_EDIT_FORM);
        setEditError(null);
      }

      await swapBookingServicesOrder(
        negocioId,
        {
          id: service.id,
          orden: service.orden,
        },
        {
          id: targetService.id,
          orden: targetService.orden,
        }
      );

      await loadServices();
      setSuccessMessage(
        direction === "up"
          ? "Servicio movido hacia arriba."
          : "Servicio movido hacia abajo."
      );
    } catch (err) {
      console.error("Error al mover servicio:", err);
      setError("No se pudo reordenar el servicio.");
    } finally {
      setMovingId(null);
    }
  };

  return (
    <main>
      <div className="mb-7 md:mb-9">
        <PageIntro
          eyebrow="Admin / Configuración"
          title="Configuración del negocio"
          description="Gestiona el perfil del cliente, los datos visibles del negocio, los horarios semanales y los servicios reales desde el panel."
        />
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Perfil", href: "#perfil", text: "Datos internos del cliente" },
          { label: "Menú", href: "#marca", text: "Logo, nombre, SEO y colores" },
          { label: "Sección 1", href: "#portada", text: "Hero, CTAs e imagen" },
          { label: "Sección 2", href: "#contenido", text: "Servicios y propuesta" },
          { label: "Sección 3", href: "#beneficios", text: "Imagen y confianza" },
          { label: "Secciones 4 y 5", href: "#paquetes", text: "Paquetes e imagen" },
          { label: "Secciones 6 y 7", href: "#textos-landing", text: "CTA, contacto y presets" },
          { label: "Footer", href: "#contacto", text: "Redes, mapa y cierre negro" },
          { label: "Reserva", href: "#reserva", text: "Texto, tema y reglas" },
          { label: "Horarios", href: "#horarios", text: "Agenda semanal" },
          { label: "Servicios", href: "/admin/servicios", text: "CRUD completo" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="config-quick-link rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20 hover:bg-white/[0.06]"
          >
            <span className="text-sm font-semibold text-white">{item.label}</span>
            <span className="mt-1 block text-xs leading-5 text-neutral-500">
              {item.text}
            </span>
          </a>
        ))}
      </div>

      <div className="mb-5 md:mb-7">
        <Card id="perfil" className="scroll-mt-24">
          <div className="mb-5 md:mb-6">
            <h2 className="text-lg font-semibold text-white sm:text-xl">
              Perfil interno del cliente
            </h2>
            <p className="mt-2 text-sm text-neutral-400">
              Datos de administración para identificar al cliente y controlar
              el estado del negocio. No reemplaza los textos públicos de la web.
            </p>
          </div>

          {profileLoading ? (
            <p className="text-neutral-300">Cargando perfil del negocio...</p>
          ) : (
            <form
              onSubmit={handleSaveBusinessProfile}
              className="grid gap-4 md:grid-cols-2"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Nombre interno del cliente
                </label>
                <input
                  type="text"
                  value={profileForm.nombre}
                  onChange={(event) =>
                    setProfileForm((current) => ({
                      ...current,
                      nombre: event.target.value,
                    }))
                  }
                  placeholder="Ej: Barberia Lopez"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Identificador interno
                </label>
                <input
                  type="text"
                  value={profileForm.slug}
                  onChange={(event) =>
                    setProfileForm((current) => ({
                      ...current,
                      slug: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
                <p className="mt-2 text-xs text-neutral-500">
                  Se usa para ubicar los datos en Firestore. La URL pública
                  actual para vender esta plantilla es la página de reserva directa.
                </p>
              </div>

              <div className="md:col-span-2">
  <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
    <p className="text-sm font-medium text-white">Link público de reservas</p>

    <p className="mt-2 break-all text-sm text-neutral-300">
      {publicBookingPath}
    </p>

    {publicBookingPath ? (
      <div className="mt-3">
        <a
          href={publicBookingPath}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10 sm:w-auto"
        >
          Abrir página pública
        </a>
      </div>
    ) : null}
  </div>
</div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Responsable
                </label>
                <input
                  type="text"
                  value={profileForm.ownerNombre}
                  onChange={(event) =>
                    setProfileForm((current) => ({
                      ...current,
                      ownerNombre: event.target.value,
                    }))
                  }
                  placeholder="Ej: Juan Perez"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  WhatsApp del responsable
                </label>
                <input
                  type="text"
                  value={profileForm.ownerTelefono}
                  onChange={(event) =>
                    setProfileForm((current) => ({
                      ...current,
                      ownerTelefono: event.target.value,
                    }))
                  }
                  placeholder="Ej: 3815551234"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Email del responsable
                </label>
                <input
                  type="email"
                  value={profileForm.ownerEmail}
                  onChange={(event) =>
                    setProfileForm((current) => ({
                      ...current,
                      ownerEmail: event.target.value,
                    }))
                  }
                  placeholder="Ej: contacto@negocio.com"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Estado del negocio
                </label>
                <select
                  value={profileForm.estado}
                  onChange={(event) =>
                    setProfileForm((current) => ({
                      ...current,
                      estado: event.target.value as "activo" | "suspendido",
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                >
                  <option value="activo" className="bg-neutral-950 text-white">
                    Activo
                  </option>
                  <option
                    value="suspendido"
                    className="bg-neutral-950 text-white"
                  >
                    Suspendido
                  </option>
                </select>
              </div>

              <div className="md:col-span-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-medium text-white">
                    Plan actual
                  </p>
                  <p className="mt-1 text-sm text-neutral-400">
                    {profileForm.plan === "basico" ? "Basico" : profileForm.plan}
                  </p>
                  <p className="mt-2 text-xs text-neutral-500">
                    En este MVP se mantiene un único plan para salir más rápido.
                  </p>
                </div>
              </div>

              {profileError ? (
                <div className="md:col-span-2">
                  <p className="text-sm text-red-400">{profileError}</p>
                </div>
              ) : null}

              {profileSuccessMessage ? (
                <div className="md:col-span-2">
                  <p className="text-sm text-emerald-400">
                    {profileSuccessMessage}
                  </p>
                </div>
              ) : null}

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="w-full rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {profileSaving
                    ? "Guardando..."
                    : "Guardar perfil del cliente"}
                </button>
              </div>
            </form>
          )}
        </Card>
      </div>

      <div className="mb-5 md:mb-7">
        <Card id="configuracion-general" className="scroll-mt-24">
          <div className="mb-5 md:mb-6">
            <h2 className="text-lg font-semibold text-white sm:text-xl">
              Configuración general
            </h2>
            <p className="mt-2 text-sm text-neutral-400">
              Datos visibles que impactan la experiencia de reserva y el panel.
            </p>
          </div>

          {generalLoading ? (
            <p className="text-neutral-300">Cargando configuración general...</p>
          ) : (
            <form
              onSubmit={handleSaveGeneralConfig}
              className="grid gap-4 md:grid-cols-2"
            >
              <div className="md:col-span-2 rounded-3xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm font-semibold text-white">
                  Guía de edición de la landing
                </p>
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1 text-xs font-semibold text-neutral-300">
                  {[
                    "Menú",
                    "1 Hero",
                    "2 Servicios",
                    "3 Beneficios",
                    "4 Paquetes",
                    "5 Imagen",
                    "6 CTA",
                    "7 FAQ",
                    "Footer",
                  ].map((item) => (
                    <span
                      key={item}
                      className="shrink-0 rounded-full border border-white/10 bg-black/20 px-3 py-2"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-xs leading-5 text-neutral-500">
                  Editá de arriba hacia abajo: cada bloque corresponde al orden
                  en que el cliente ve la web pública.
                </p>
              </div>

              <ConfigDetails
                id="marca"
                title="Menú e identidad"
                description="Nombre, logo, navegación, título SEO, colores y preview rápido."
                defaultOpen
              >
              <div className="md:col-span-2">
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                  <p className="text-sm font-semibold text-emerald-200">
                    Datos comerciales visibles
                  </p>
                  <p className="mt-1 text-xs leading-5 text-emerald-100/80">
                    Esta seccion controla lo que ve el cliente final en la web:
                    identidad, portada, contenido de marca, redes, mapa y
                    reglas basicas de reserva.
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Nombre visible del negocio
                </label>
                <input
                  type="text"
                  value={generalForm.nombreNegocio}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      nombreNegocio: event.target.value,
                    }))
                  }
                  placeholder="Ej: Barberia Lopez"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  WhatsApp visible del negocio
                </label>
                <input
                  type="text"
                  value={generalForm.whatsapp}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      whatsapp: event.target.value,
                    }))
                  }
                  placeholder="Ej: 3815551234"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Direccion visible
                </label>
                <input
                  type="text"
                  value={generalForm.direccion}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      direccion: event.target.value,
                    }))
                  }
                  placeholder="Ej: Moreno 354, San Miguel de Tucuman"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Logo del negocio
                </label>
                <input
                  type="text"
                  value={generalForm.logoUrl}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      logoUrl: event.target.value,
                    }))
                  }
                  placeholder="/negocios/nombre-del-cliente/logo.png"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
                <p className="mt-2 text-xs leading-5 text-neutral-500">
                  Recomendado: guardar el archivo en public/negocios/nombre-del-cliente
                  y usar una ruta como /negocios/nombre-del-cliente/logo.jpg.
                  Acepta PNG, JPG, JPEG, WEBP y SVG. Evitá Pinterest porque
                  suele bloquear imágenes externas.
                </p>
                <AssetPreview label="logo" value={generalForm.logoUrl} />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Favicon / icono de la pestaña
                </label>
                <input
                  type="text"
                  value={generalForm.faviconUrl}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      faviconUrl: event.target.value,
                    }))
                  }
                  placeholder="/negocios/nombre-del-cliente/favicon.svg"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
                <p className="mt-2 text-xs leading-5 text-neutral-500">
                  Si queda vacío, la pestaña usa el logo. Si tampoco hay logo,
                  se genera un ícono con las iniciales del negocio. Recomendado:
                  SVG, PNG o WEBP cuadrado de 512x512.
                </p>
                <AssetPreview
                  label="favicon"
                  value={generalForm.faviconUrl || generalForm.logoUrl}
                  compact
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Título SEO / pestaña del navegador
                </label>
                <input
                  type="text"
                  value={generalForm.seoTitulo}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      seoTitulo: event.target.value,
                    }))
                  }
                  placeholder="Nombre del negocio | Reservá tu turno"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Subtítulo debajo del nombre en el menú
                </label>
                <input
                  type="text"
                  value={generalForm.landingSubtituloMarca}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      landingSubtituloMarca: event.target.value,
                    }))
                  }
                  placeholder="Ej: Demo comercial de turnos online"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
                <p className="mt-2 text-xs leading-5 text-neutral-500">
                  Es el texto chico que aparece debajo del nombre en el header.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Descripción SEO básica
                </label>
                <input
                  type="text"
                  value={generalForm.seoDescripcion}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      seoDescripcion: event.target.value,
                    }))
                  }
                  placeholder="Reservá tu turno online en pocos pasos."
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    ["navServiciosTexto", "Link menú: servicios", "Servicios"],
                    ["navBeneficiosTexto", "Link menú: beneficios", "Beneficios"],
                    ["navPaquetesTexto", "Link menú: paquetes", "Paquetes"],
                    ["navContactoTexto", "Link menú: contacto", "Contacto"],
                  ].map(([nameKey, label, placeholder]) => (
                    <div key={nameKey}>
                      <label className="mb-2 block text-sm font-medium text-neutral-200">
                        {label}
                      </label>
                      <input
                        type="text"
                        value={String(
                          generalForm[nameKey as keyof GeneralConfigFormState]
                        )}
                        onChange={(event) =>
                          setGeneralForm((current) => ({
                            ...current,
                            [nameKey]: event.target.value,
                          }))
                        }
                        placeholder={placeholder}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Color principal
                </label>
                <div className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-2">
                  <input
                    type="color"
                    value={generalForm.colorPrimario}
                    onChange={(event) =>
                      setGeneralForm((current) => ({
                        ...current,
                        colorPrimario: event.target.value,
                      }))
                    }
                    className="h-11 w-14 shrink-0 rounded-xl border border-white/10 bg-transparent"
                  />
                  <input
                    type="text"
                    value={generalForm.colorPrimario}
                    onChange={(event) =>
                      setGeneralForm((current) => ({
                        ...current,
                        colorPrimario: event.target.value,
                      }))
                    }
                    className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-white outline-none"
                  />
                </div>
                <p className="mt-2 text-xs leading-5 text-neutral-500">
                  Se usa en botones principales, progreso y elementos de marca.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Color secundario / acento
                </label>
                <div className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-2">
                  <input
                    type="color"
                    value={generalForm.colorSecundario}
                    onChange={(event) =>
                      setGeneralForm((current) => ({
                        ...current,
                        colorSecundario: event.target.value,
                      }))
                    }
                    className="h-11 w-14 shrink-0 rounded-xl border border-white/10 bg-transparent"
                  />
                  <input
                    type="text"
                    value={generalForm.colorSecundario}
                    onChange={(event) =>
                      setGeneralForm((current) => ({
                        ...current,
                        colorSecundario: event.target.value,
                      }))
                    }
                    className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-white outline-none"
                  />
                </div>
                <p className="mt-2 text-xs leading-5 text-neutral-500">
                  Ideal para rojo, dorado u otro acento visible en tarjetas y CTAs.
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Modo visual de la página de reserva
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      value: "oscuro",
                      title: "Oscuro",
                      text: "Más premium, ideal para servicios boutique y estética.",
                    },
                    {
                      value: "claro",
                      title: "Claro",
                      text: "Más limpio, ideal para consultorios y servicios.",
                    },
                  ].map((option) => {
                    const isActive = generalForm.reservaTema === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          setGeneralForm((current) => ({
                            ...current,
                            reservaTema: option.value as "oscuro" | "claro",
                          }))
                        }
                        className={`rounded-2xl border p-4 text-left transition ${
                          isActive
                            ? "border-white bg-white text-neutral-950"
                            : "border-white/10 bg-white/5 text-white hover:border-white/25"
                        }`}
                      >
                        <span className="text-sm font-bold">
                          {option.title}
                        </span>
                        <span
                          className={`mt-1 block text-xs leading-5 ${
                            isActive ? "text-neutral-600" : "text-neutral-500"
                          }`}
                        >
                          {option.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Paletas rápidas
                      </p>
                      <p className="mt-1 text-xs leading-5 text-neutral-500">
                        Usalas como punto de partida y ajustá los HEX después.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {VISUAL_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setGeneralForm((current) => ({
                            ...current,
                            colorPrimario: preset.primary,
                            colorSecundario: preset.secondary,
                          }))
                        }
                        className="rounded-2xl border border-white/10 bg-white/5 p-3 text-left transition hover:border-white/25 hover:bg-white/10"
                      >
                        <span className="text-sm font-bold text-white">
                          {preset.name}
                        </span>
                        <span className="mt-3 flex gap-2">
                          <span
                            className="h-7 flex-1 rounded-full"
                            style={{ backgroundColor: preset.primary }}
                          />
                          <span
                            className="h-7 flex-1 rounded-full"
                            style={{ backgroundColor: preset.secondary }}
                          />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Checklist visual del cliente
                      </p>
                      <p className="mt-1 text-xs leading-5 text-neutral-500">
                        Te ayuda a dejar la web lista sin revisar campo por campo.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-white">
                      {brandCompletionItems.length === 0
                        ? "Listo para revisar"
                        : `${brandCompletionItems.length} pendiente${
                            brandCompletionItems.length === 1 ? "" : "s"
                          }`}
                    </div>
                  </div>
                  {brandCompletionItems.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {brandCompletionItems.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-yellow-500/20 bg-yellow-500/10 px-3 py-1.5 text-xs font-semibold text-yellow-100"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                      La base comercial ya tiene los datos mínimos para verse vendible.
                    </p>
                  )}
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="rounded-3xl border border-white/10 bg-neutral-950 p-4">
                  <p className="mb-3 text-sm font-semibold text-white">
                    Vista rápida de landing y reserva
                  </p>
                  <div className="grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-neutral-900">
                      <div
                        className="p-5"
                        style={{
                          background: `linear-gradient(135deg, ${generalForm.colorPrimario}33, ${generalForm.colorSecundario}26)`,
                        }}
                      >
                        <p className="text-xs font-black uppercase tracking-[0.16em] text-white/70">
                          {generalForm.nombreNegocio || "Nombre del negocio"}
                        </p>
                        <p className="mt-3 text-2xl font-black text-white">
                          {generalForm.heroTitulo || "Título principal"}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-white/70">
                          {generalForm.heroSubtitulo ||
                            "Subtítulo comercial de la portada."}
                        </p>
                        <div className="mt-4 flex gap-2">
                          <span
                            className="rounded-xl px-4 py-2 text-xs font-bold text-white"
                            style={{ backgroundColor: generalForm.colorPrimario }}
                          >
                            Reservar
                          </span>
                          <span
                            className="rounded-xl border px-4 py-2 text-xs font-bold"
                            style={{
                              borderColor: generalForm.colorSecundario,
                              color: generalForm.colorSecundario,
                            }}
                          >
                            Consultar
                          </span>
                        </div>
                      </div>
                    </div>
                    <div
                      className={`rounded-2xl border p-5 ${
                        generalForm.reservaTema === "claro"
                          ? "border-neutral-200 bg-white text-neutral-950"
                          : "border-white/10 bg-neutral-950 text-white"
                      }`}
                    >
                      <p className="text-xs font-black uppercase tracking-[0.16em] opacity-60">
                        Reserva {generalForm.reservaTema}
                      </p>
                      <p className="mt-3 text-lg font-black">Paso 1</p>
                      <div
                        className="mt-4 rounded-xl px-4 py-3 text-sm font-bold text-white"
                        style={{ backgroundColor: generalForm.colorPrimario }}
                      >
                        Continuar
                      </div>
                      <div
                        className="mt-3 h-2 rounded-full"
                        style={{ backgroundColor: generalForm.colorSecundario }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              </ConfigDetails>

              <ConfigDetails
                id="portada"
                title="Sección 1 / Hero"
                description="Imagen principal, título, subtítulo y botones de la primera pantalla."
              >

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Imagen principal de la web
                </label>
                <input
                  type="text"
                  value={generalForm.heroImageUrl}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      heroImageUrl: event.target.value,
                    }))
                  }
                  placeholder="/negocios/nombre-del-cliente/hero.jpg"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
                <p className="mt-2 text-xs leading-5 text-neutral-500">
                  Podés pegar una ruta local del proyecto. Para clientes reales:
                  public/negocios/nombre-del-cliente/hero.jpg.
                </p>
              </div>

              <div className="md:col-span-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold text-white">
                    Las imágenes de la sección beneficios se editan en su propio
                    bloque.
                  </p>
                  <p className="mt-1 text-xs leading-5 text-neutral-500">
                    Usá el acceso rápido “Beneficios” de arriba para cambiar la
                    foto grande y la foto superpuesta de esa sección.
                  </p>
                </div>
              </div>

              {imagePreviewUrls.length > 0 ? (
                <div className="md:col-span-2">
                  <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                    <p className="text-sm font-semibold text-white">
                      Vista rápida de imágenes
                    </p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      {imagePreviewUrls.map((item) => (
                        <div
                          key={item.label}
                          className="overflow-hidden rounded-2xl border border-white/10 bg-white/5"
                        >
                          <div
                            className="h-32 bg-cover bg-center"
                            style={{ backgroundImage: `url(${item.url})` }}
                          />
                          <p className="px-3 py-2 text-xs font-semibold text-neutral-300">
                            {item.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Etiqueta superior del hero
                </label>
                <input
                  type="text"
                  value={generalForm.heroEtiqueta}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      heroEtiqueta: event.target.value,
                    }))
                  }
                  placeholder="Ej: Estética profesional en Yerba Buena"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
                <p className="mt-2 text-xs text-neutral-500">
                  {generalForm.heroEtiqueta.length}/70 recomendado
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Titulo principal de la landing
                </label>
                <input
                  type="text"
                  value={generalForm.heroTitulo}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      heroTitulo: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
                <p className="mt-2 text-xs text-neutral-500">
                  {generalForm.heroTitulo.length}/80 recomendado
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Texto CTA principal
                </label>
                <input
                  type="text"
                  value={generalForm.ctaPrincipalTexto}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      ctaPrincipalTexto: event.target.value,
                    }))
                  }
                  placeholder="Reservar turno"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Texto CTA secundario
                </label>
                <input
                  type="text"
                  value={generalForm.ctaSecundarioTexto}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      ctaSecundarioTexto: event.target.value,
                    }))
                  }
                  placeholder="Consultar por WhatsApp"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Subtitulo principal
                </label>
                <textarea
                  value={generalForm.heroSubtitulo}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      heroSubtitulo: event.target.value,
                    }))
                  }
                  className="min-h-[96px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
                <p className="mt-2 text-xs text-neutral-500">
                  {generalForm.heroSubtitulo.length}/180 recomendado
                </p>
              </div>

              <div className="md:col-span-2">
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-4">
                  {[
                    ["stat1Valor", "Estadística 1 - valor", "3"],
                    ["stat1Texto", "Estadística 1 - texto", "Servicios iniciales"],
                    ["stat2Valor", "Estadística 2 - valor", "+1000"],
                    ["stat2Texto", "Estadística 2 - texto", "Turnos potenciales al año"],
                  ].map(([nameKey, label, placeholder]) => (
                    <div key={nameKey}>
                      <label className="mb-2 block text-sm font-medium text-neutral-200">
                        {label}
                      </label>
                      <input
                        type="text"
                        value={String(
                          generalForm[nameKey as keyof GeneralConfigFormState]
                        )}
                        onChange={(event) =>
                          setGeneralForm((current) => ({
                            ...current,
                            [nameKey]: event.target.value,
                          }))
                        }
                        placeholder={placeholder}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-3">
                  {[
                    ["heroCardEtiqueta", "Tarjeta sobre imagen: etiqueta", "Reserva online"],
                    ["heroCardTitulo", "Tarjeta sobre imagen: título", "Tu próximo turno empieza acá"],
                    ["heroCardTexto", "Tarjeta sobre imagen: texto", "Elegí servicio, profesional, día y horario."],
                  ].map(([nameKey, label, placeholder]) => (
                    <div key={nameKey}>
                      <label className="mb-2 block text-sm font-medium text-neutral-200">
                        {label}
                      </label>
                      <input
                        type="text"
                        value={String(
                          generalForm[nameKey as keyof GeneralConfigFormState]
                        )}
                        onChange={(event) =>
                          setGeneralForm((current) => ({
                            ...current,
                            [nameKey]: event.target.value,
                          }))
                        }
                        placeholder={placeholder}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                      />
                    </div>
                  ))}
                </div>
              </div>

              </ConfigDetails>

              <ConfigDetails
                id="contenido"
                title="Sección 2 / Servicios"
                description="Textos para explicar qué hace el negocio y cómo se presenta la lista de servicios."
              >

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Etiqueta superior de la sección
                </label>
                <input
                  type="text"
                  value={generalForm.serviciosEtiqueta}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      serviciosEtiqueta: event.target.value,
                    }))
                  }
                  placeholder="Servicios"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Titulo: que hacemos
                </label>
                <input
                  type="text"
                  value={generalForm.queHacemosTitulo}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      queHacemosTitulo: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Texto: que hacemos
                </label>
                <textarea
                  value={generalForm.queHacemosTexto}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      queHacemosTexto: event.target.value,
                    }))
                  }
                  className="min-h-[110px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold text-white">
                    Beneficios de la landing
                  </p>
                  <p className="mt-1 text-xs leading-5 text-neutral-500">
                    Para editar la sección de la captura, abrí el bloque
                    “Beneficios / confianza”. Ahí están las imágenes, el título y
                    las tres tarjetas.
                  </p>
                </div>
              </div>

              </ConfigDetails>

              <ConfigDetails
                id="beneficios"
                title="Sección 3 / Beneficios con imagen"
                description="Imagen grande, imagen superpuesta, título y tres tarjetas de confianza."
              >
                <div className="md:col-span-2">
                  <div className="rounded-2xl border border-sky-500/20 bg-sky-500/10 p-4">
                    <p className="text-sm font-semibold text-sky-100">
                      Esta es la sección de la captura
                    </p>
                    <p className="mt-1 text-xs leading-5 text-sky-100/75">
                      Controla la imagen grande, la imagen superpuesta, el título
                      grande y las tres tarjetas de confianza que aparecen debajo.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-200">
                    Imagen grande de beneficios
                  </label>
                  <input
                    type="text"
                    value={generalForm.galeriaImageUrl1}
                    onChange={(event) =>
                      setGeneralForm((current) => ({
                        ...current,
                        galeriaImageUrl1: event.target.value,
                      }))
                    }
                    placeholder="/negocios/nombre-del-cliente/beneficios-1.jpg"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-200">
                    Imagen chica superpuesta
                  </label>
                  <input
                    type="text"
                    value={generalForm.galeriaImageUrl2}
                    onChange={(event) =>
                      setGeneralForm((current) => ({
                        ...current,
                        galeriaImageUrl2: event.target.value,
                      }))
                    }
                    placeholder="/negocios/nombre-del-cliente/beneficios-2.jpg"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-200">
                    Etiqueta superior
                  </label>
                  <input
                    type="text"
                    value={generalForm.beneficiosEtiqueta}
                    onChange={(event) =>
                      setGeneralForm((current) => ({
                        ...current,
                        beneficiosEtiqueta: event.target.value,
                      }))
                    }
                    placeholder="Beneficios"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-200">
                    Título grande
                  </label>
                  <input
                    type="text"
                    value={generalForm.sobreTitulo}
                    onChange={(event) =>
                      setGeneralForm((current) => ({
                        ...current,
                        sobreTitulo: event.target.value,
                      }))
                    }
                    placeholder="Atención profesional con reserva simple"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-neutral-200">
                    Texto introductorio
                  </label>
                  <textarea
                    value={generalForm.sobreTexto}
                    onChange={(event) =>
                      setGeneralForm((current) => ({
                        ...current,
                        sobreTexto: event.target.value,
                      }))
                    }
                    className="min-h-[96px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                  />
                </div>

                {[
                  ["beneficio1Titulo", "beneficio1Texto", "Beneficio 1"],
                  ["beneficio2Titulo", "beneficio2Texto", "Beneficio 2"],
                  ["beneficio3Titulo", "beneficio3Texto", "Beneficio 3"],
                ].map(([titleKey, textKey, label]) => (
                  <div key={label} className="md:col-span-2">
                    <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-[0.8fr_1.2fr]">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-neutral-200">
                          {label} - título
                        </label>
                        <input
                          type="text"
                          value={String(generalForm[titleKey as keyof GeneralConfigFormState])}
                          onChange={(event) =>
                            setGeneralForm((current) => ({
                              ...current,
                              [titleKey]: event.target.value,
                            }))
                          }
                          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                        />
                      </div>
                      <div>
                        <label className="mb-2 block text-sm font-medium text-neutral-200">
                          {label} - texto
                        </label>
                        <input
                          type="text"
                          value={String(generalForm[textKey as keyof GeneralConfigFormState])}
                          onChange={(event) =>
                            setGeneralForm((current) => ({
                              ...current,
                              [textKey]: event.target.value,
                            }))
                          }
                          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </ConfigDetails>

              <ConfigDetails
                id="paquetes"
                title="Sección 4 / Paquetes y Sección 5 / Imagen"
                description="Primero paquetes comerciales, luego la imagen visible de la sección 5."
              >

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Etiqueta superior de paquetes
                </label>
                <input
                  type="text"
                  value={generalForm.paquetesEtiqueta}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      paquetesEtiqueta: event.target.value,
                    }))
                  }
                  placeholder="Paquetes"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Título de paquetes
                </label>
                <input
                  type="text"
                  value={generalForm.paquetesTitulo}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      paquetesTitulo: event.target.value,
                    }))
                  }
                  placeholder="Service packages for every grooming rhythm."
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              {[ 
                ["paquete1Nombre", "paquete1Texto", "Paquete 1"],
                ["paquete2Nombre", "paquete2Texto", "Paquete 2"],
                ["paquete3Nombre", "paquete3Texto", "Paquete 3"],
              ].map(([nameKey, textKey, label]) => (
                <div key={label} className="grid gap-4 md:col-span-2 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-200">
                      {label} - nombre
                    </label>
                    <input
                      type="text"
                        value={String(
                        generalForm[nameKey as keyof GeneralConfigFormState]
                      )}
                      onChange={(event) =>
                        setGeneralForm((current) => ({
                          ...current,
                          [nameKey]: event.target.value,
                        }))
                      }
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-200">
                      {label} - descripción
                    </label>
                    <input
                      type="text"
                        value={String(
                        generalForm[textKey as keyof GeneralConfigFormState]
                      )}
                      onChange={(event) =>
                        setGeneralForm((current) => ({
                          ...current,
                          [textKey]: event.target.value,
                        }))
                      }
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                    />
                  </div>
                </div>
              ))}

              {[
                ["paquete1Feature1", "paquete1Feature2", "paquete1Feature3", "Puntos del paquete 1"],
                ["paquete2Feature1", "paquete2Feature2", "paquete2Feature3", "Puntos del paquete 2"],
                ["paquete3Feature1", "paquete3Feature2", "paquete3Feature3", "Puntos del paquete 3"],
              ].map(([feature1, feature2, feature3, label]) => (
                <div key={label} className="md:col-span-2">
                  <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-3">
                    {[feature1, feature2, feature3].map((nameKey, index) => (
                      <div key={nameKey}>
                        <label className="mb-2 block text-sm font-medium text-neutral-200">
                          {label} - item {index + 1}
                        </label>
                        <input
                          type="text"
                          value={String(
                            generalForm[nameKey as keyof GeneralConfigFormState]
                          )}
                          onChange={(event) =>
                            setGeneralForm((current) => ({
                              ...current,
                              [nameKey]: event.target.value,
                            }))
                          }
                          placeholder="Texto breve"
                          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="md:col-span-2">
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-200">
                      Sección 5 - etiqueta superior
                    </label>
                    <input
                      type="text"
                      value={generalForm.menuEtiqueta}
                      onChange={(event) =>
                        setGeneralForm((current) => ({
                          ...current,
                          menuEtiqueta: event.target.value,
                        }))
                      }
                      placeholder="Experiencia"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-200">
                      Sección 5 - título
                    </label>
                    <input
                      type="text"
                      value={generalForm.menuTitulo}
                      onChange={(event) =>
                        setGeneralForm((current) => ({
                          ...current,
                          menuTitulo: event.target.value,
                        }))
                      }
                      placeholder="Una presencia digital prolija también vende."
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                    />
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Imagen de la Sección 5
                </label>
                <input
                  type="text"
                  value={generalForm.seccion5ImageUrl}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      seccion5ImageUrl: event.target.value,
                    }))
                  }
                  placeholder="/negocios/nombre-del-cliente/seccion-5.jpg"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              {[
                ["experiencia1Titulo", "experiencia1Texto", "experiencia1Visible", "Tarjeta experiencia 1"],
                ["experiencia2Titulo", "experiencia2Texto", "experiencia2Visible", "Tarjeta experiencia 2"],
                ["experiencia3Titulo", "experiencia3Texto", "experiencia3Visible", "Tarjeta experiencia 3"],
              ].map(([titleKey, textKey, visibleKey, label]) => (
                <div key={label} className="md:col-span-2">
                  <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-[0.8fr_1.2fr_auto] md:items-end">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-neutral-200">
                        {label} - título
                      </label>
                      <input
                        type="text"
                        value={String(generalForm[titleKey as keyof GeneralConfigFormState])}
                        onChange={(event) =>
                          setGeneralForm((current) => ({
                            ...current,
                            [titleKey]: event.target.value,
                          }))
                        }
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-neutral-200">
                        {label} - texto
                      </label>
                      <input
                        type="text"
                        value={String(generalForm[textKey as keyof GeneralConfigFormState])}
                        onChange={(event) =>
                          setGeneralForm((current) => ({
                            ...current,
                            [textKey]: event.target.value,
                          }))
                        }
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                      />
                    </div>
                    <label className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white">
                      <input
                        type="checkbox"
                        checked={Boolean(generalForm[visibleKey as keyof GeneralConfigFormState])}
                        onChange={(event) =>
                          setGeneralForm((current) => ({
                            ...current,
                            [visibleKey]: event.target.checked,
                          }))
                        }
                      />
                      Visible
                    </label>
                  </div>
                </div>
              ))}

              </ConfigDetails>

              <ConfigDetails
                id="textos-landing"
                title="Sección 6 / CTA y Sección 7 / Preguntas frecuentes"
                description="CTA final, imagen de la sección 7 y tres preguntas frecuentes antes del footer."
              >
              <div className="md:col-span-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-emerald-100">
                      Presets guiados para adaptar otro negocio
                    </p>
                    <p className="mt-1 text-xs leading-5 text-emerald-100/80">
                      Aplican textos base sobre la landing. Después revisá datos,
                      servicios, imágenes, mapa y guardá la configuración.
                    </p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={applySpanishLandingDefaults}
                      className="inline-flex w-full items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-bold text-black transition hover:opacity-90"
                    >
                      Base neutra
                    </button>
                    <button
                      type="button"
                      onClick={applyBeautyLandingDefaults}
                      className="inline-flex w-full items-center justify-center rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15"
                    >
                      Preset estética
                    </button>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-[0.8fr_1.2fr]">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-200">
                      CTA final - etiqueta
                    </label>
                    <input
                      type="text"
                      value={generalForm.finalCtaEtiqueta}
                      onChange={(event) =>
                        setGeneralForm((current) => ({
                          ...current,
                          finalCtaEtiqueta: event.target.value,
                        }))
                      }
                      placeholder="Próximo paso"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-200">
                      CTA final - título
                    </label>
                    <input
                      type="text"
                      value={generalForm.finalCtaTitulo}
                      onChange={(event) =>
                        setGeneralForm((current) => ({
                          ...current,
                          finalCtaTitulo: event.target.value,
                        }))
                      }
                      placeholder="Reservá tu turno online"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-neutral-200">
                      CTA final - texto
                    </label>
                    <textarea
                      value={generalForm.finalCtaTexto}
                      onChange={(event) =>
                        setGeneralForm((current) => ({
                          ...current,
                          finalCtaTexto: event.target.value,
                        }))
                      }
                      placeholder="Elegí servicio, día y horario desde el celular."
                      className="min-h-[90px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                    />
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Imagen de la Sección 7
                </label>
                <input
                  type="text"
                  value={generalForm.seccion7ImageUrl}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      seccion7ImageUrl: event.target.value,
                    }))
                  }
                  placeholder="/negocios/nombre-del-cliente/seccion-7.jpg"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-[0.8fr_1.2fr]">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-200">
                      FAQ - etiqueta superior
                    </label>
                    <input
                      type="text"
                      value={generalForm.faqEtiqueta}
                      onChange={(event) =>
                        setGeneralForm((current) => ({
                          ...current,
                          faqEtiqueta: event.target.value,
                        }))
                      }
                      placeholder="Preguntas frecuentes"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-200">
                      FAQ - título
                    </label>
                    <input
                      type="text"
                      value={generalForm.faqTitulo}
                      onChange={(event) =>
                        setGeneralForm((current) => ({
                          ...current,
                          faqTitulo: event.target.value,
                        }))
                      }
                      placeholder="Dudas simples antes de reservar."
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                    />
                  </div>
                </div>
              </div>

              {[
                ["faq1Pregunta", "faq1Respuesta", "Pregunta frecuente 1"],
                ["faq2Pregunta", "faq2Respuesta", "Pregunta frecuente 2"],
                ["faq3Pregunta", "faq3Respuesta", "Pregunta frecuente 3"],
              ].map(([questionKey, answerKey, label]) => (
                <div key={label} className="md:col-span-2">
                  <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-[0.8fr_1.2fr]">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-neutral-200">
                        {label} - pregunta
                      </label>
                      <input
                        type="text"
                        value={String(generalForm[questionKey as keyof GeneralConfigFormState])}
                        onChange={(event) =>
                          setGeneralForm((current) => ({
                            ...current,
                            [questionKey]: event.target.value,
                          }))
                        }
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-neutral-200">
                        {label} - respuesta
                      </label>
                      <input
                        type="text"
                        value={String(generalForm[answerKey as keyof GeneralConfigFormState])}
                        onChange={(event) =>
                          setGeneralForm((current) => ({
                            ...current,
                            [answerKey]: event.target.value,
                          }))
                        }
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                      />
                    </div>
                  </div>
                </div>
              ))}

              </ConfigDetails>

              <ConfigDetails
                id="contacto"
                title="Footer / Cierre negro"
                description="Logo, descripción, redes, contacto, mapa y crédito del desarrollador."
              >

              <div className="md:col-span-2">
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-3">
                  {[
                    ["contactoTitulo", "Título de contacto", "Contacto"],
                    ["linksTitulo", "Título de links", "Links útiles"],
                    ["mapaTexto", "Texto del link de mapa", "Abrir mapa"],
                  ].map(([nameKey, label, placeholder]) => (
                    <div key={nameKey}>
                      <label className="mb-2 block text-sm font-medium text-neutral-200">
                        {label}
                      </label>
                      <input
                        type="text"
                          value={String(
                          generalForm[nameKey as keyof GeneralConfigFormState]
                        )}
                        onChange={(event) =>
                          setGeneralForm((current) => ({
                            ...current,
                            [nameKey]: event.target.value,
                          }))
                        }
                        placeholder={placeholder}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Instagram
                </label>
                <input
                  type="url"
                  value={generalForm.instagram}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      instagram: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Facebook
                </label>
                <input
                  type="url"
                  value={generalForm.facebook}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      facebook: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  TikTok
                </label>
                <input
                  type="url"
                  value={generalForm.tiktok}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      tiktok: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Sitio web externo
                </label>
                <input
                  type="url"
                  value={generalForm.sitioWeb}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      sitioWeb: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Link para abrir Google Maps
                </label>
                <input
                  type="url"
                  value={generalForm.mapaLinkUrl}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      mapaLinkUrl: event.target.value,
                    }))
                  }
                  placeholder="https://maps.google.com/..."
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Mapa grande del footer
                </label>
                <input
                  type="text"
                  value={generalForm.mapaEmbedUrl}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      mapaEmbedUrl: event.target.value,
                    }))
                  }
                  placeholder='Pegá el src o el iframe completo de Google Maps'
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
                <p className="mt-2 text-xs leading-5 text-neutral-500">
                  En Google Maps: Compartir, Insertar mapa. Podés pegar el iframe
                  completo o solo el valor de src. Este mapa aparece grande
                  dentro del footer negro.
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Texto del footer
                </label>
                <textarea
                  value={generalForm.footerTexto}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      footerTexto: event.target.value,
                    }))
                  }
                  className="min-h-[90px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-3">
                  {[
                    ["footerLegalTexto", "Frase legal/marca del footer", "Web con agenda online."],
                    ["desarrolladorTexto", "Crédito desarrollador", "Desarrollado por Miq Web."],
                    ["desarrolladorCtaTexto", "CTA desarrollador", "Quiero una web como esta"],
                  ].map(([nameKey, label, placeholder]) => (
                    <div key={nameKey}>
                      <label className="mb-2 block text-sm font-medium text-neutral-200">
                        {label}
                      </label>
                      <input
                        type="text"
                          value={String(
                            generalForm[nameKey as keyof GeneralConfigFormState]
                          )}
                        onChange={(event) =>
                          setGeneralForm((current) => ({
                            ...current,
                            [nameKey]: event.target.value,
                          }))
                        }
                        placeholder={placeholder}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                      />
                    </div>
                  ))}
                </div>
              </div>

              </ConfigDetails>

              <ConfigDetails
                id="reserva"
                title="Página y reglas de reserva"
                description="Título, texto introductorio, intervalo, anticipación y días máximos disponibles."
              >

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Título de la página de reserva
                </label>
                <input
                  type="text"
                  value={generalForm.reservaTitulo}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      reservaTitulo: event.target.value,
                    }))
                  }
                  placeholder="Reservá tu turno en..."
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Texto introductorio de reserva
                </label>
                <textarea
                  value={generalForm.reservaSubtitulo}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      reservaSubtitulo: event.target.value,
                    }))
                  }
                  placeholder="Elegí servicio, horario y datos para confirmar tu turno."
                  className="min-h-[90px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Intervalo entre turnos (min)
                </label>
                <input
                  type="number"
                  min="1"
                  value={generalForm.intervaloMin}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      intervaloMin: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Anticipación mínima (horas)
                </label>
                <input
                  type="number"
                  min="0"
                  value={generalForm.anticipacionMinHoras}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      anticipacionMinHoras: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-200">
                  Días máximos de reserva
                </label>
                <input
                  type="number"
                  min="1"
                  value={generalForm.diasMaxReserva}
                  onChange={(event) =>
                    setGeneralForm((current) => ({
                      ...current,
                      diasMaxReserva: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                />
              </div>

              <div className="md:col-span-2">
                <p className="text-xs text-neutral-500">
                  Estos datos se reflejan en la página pública de reservas y en
                  el panel administrativo.
                </p>
              </div>
              </ConfigDetails>

              {generalError ? (
                <div className="md:col-span-2">
                  <p className="text-sm text-red-400">{generalError}</p>
                </div>
              ) : null}

              {generalSuccessMessage ? (
                <div className="md:col-span-2">
                  <p className="text-sm text-emerald-400">
                    {generalSuccessMessage}
                  </p>
                </div>
              ) : null}

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={generalSaving}
                  className="w-full rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {generalSaving
                    ? "Guardando..."
                    : "Guardar configuración general"}
                </button>
              </div>
            </form>
          )}
        </Card>
      </div>

      <div className="mb-5 md:mb-7">
        <ConfigDetails
          id="horarios"
          title="Horarios semanales"
          description="Bloques de atención por día. Abrí esta sección solo cuando necesites cambiar la agenda."
        >
          {weeklyLoading ? (
            <p className="md:col-span-2 text-neutral-300">
              Cargando horarios semanales...
            </p>
          ) : (
            <form
              onSubmit={handleSaveWeeklyHours}
              className="space-y-4 md:col-span-2"
            >
              {WEEK_DAYS.map((day) => {
                const blocks = weeklyHours[day.key] ?? [];

                return (
                  <div
                    key={day.key}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-white sm:text-lg">
                          {day.label}
                        </h3>
                        <p className="mt-1 text-sm text-neutral-400">
                          {blocks.length === 0
                            ? "Sin bloques cargados"
                            : `${blocks.length} bloque${blocks.length > 1 ? "s" : ""} cargado${blocks.length > 1 ? "s" : ""}`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddWeeklyBlock(day.key)}
                        className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10 md:w-auto"
                      >
                        Agregar bloque
                      </button>
                    </div>

                    {blocks.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 px-4 py-4 text-sm text-neutral-400">
                        Este dia no tiene horarios cargados.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {blocks.map((block, index) => (
                          <div
                            key={`${day.key}-${index}`}
                            className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]"
                          >
                            <div>
                              <label className="mb-2 block text-sm font-medium text-neutral-200">
                                Desde
                              </label>
                              <input
                                type="time"
                                value={block.desde}
                                onChange={(event) =>
                                  handleWeeklyBlockChange(
                                    day.key,
                                    index,
                                    "desde",
                                    event.target.value
                                  )
                                }
                                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                              />
                            </div>

                            <div>
                              <label className="mb-2 block text-sm font-medium text-neutral-200">
                                Hasta
                              </label>
                              <input
                                type="time"
                                value={block.hasta}
                                onChange={(event) =>
                                  handleWeeklyBlockChange(
                                    day.key,
                                    index,
                                    "hasta",
                                    event.target.value
                                  )
                                }
                                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                              />
                            </div>

                            <div className="flex items-end">
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveWeeklyBlock(day.key, index)
                                }
                                className="w-full rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/15"
                              >
                                Eliminar
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {weeklyError ? (
                <p className="text-sm text-red-400">{weeklyError}</p>
              ) : null}

              {weeklySuccessMessage ? (
                <p className="text-sm text-emerald-400">
                  {weeklySuccessMessage}
                </p>
              ) : null}

              <div>
                <button
                  type="submit"
                  disabled={weeklySaving}
                  className="w-full rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {weeklySaving ? "Guardando..." : "Guardar horarios semanales"}
                </button>
              </div>
            </form>
          )}
        </ConfigDetails>
      </div>

      <div className="mb-5 md:mb-7">
        <ConfigDetails
          id="servicios-cargados"
          title="Servicios cargados"
          description="Consulta y edición rápida. Para crear servicios nuevos usá la pantalla Servicios."
        >
          <div className="md:col-span-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
            <p className="text-sm font-semibold text-emerald-100">
              Creación movida a Servicios
            </p>
            <p className="mt-1 text-xs leading-5 text-emerald-100/80">
              Esta sección queda plegable para revisión rápida. El alta completa
              de servicios ahora vive en una pantalla propia para evitar que
              Configuración sea demasiado larga.
            </p>
            <a
              href="/admin/servicios"
              className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-bold text-black transition hover:opacity-90 sm:w-auto"
            >
              Ir a Servicios
            </a>
          </div>

          {successMessage ? (
            <p className="md:col-span-2 text-sm text-emerald-400">
              {successMessage}
            </p>
          ) : null}

        {loading ? (
          <p className="md:col-span-2 text-neutral-300">
            Cargando servicios...
          </p>
        ) : error ? (
          <p className="md:col-span-2 text-red-400">{error}</p>
        ) : services.length === 0 ? (
          <p className="md:col-span-2 text-neutral-300">
            No hay servicios cargados para este negocio.
          </p>
        ) : (
          <div className="space-y-4 md:col-span-2">
            {services.map((service, index) => (
              <div
                key={service.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="w-full lg:max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold text-white">
                          {service.nombre}
                        </h3>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            service.activo
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-neutral-500/15 text-neutral-300"
                          }`}
                        >
                          {service.activo ? "Activo" : "Inactivo"}
                        </span>
                      </div>

                      <p className="mt-2 break-all text-sm text-neutral-500">
                        ID: {service.id}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm text-neutral-200 sm:grid-cols-3 lg:min-w-[320px]">
                      <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                        <p className="text-neutral-400">Duracion</p>
                        <p className="mt-1 font-medium text-white">
                          {service.duracionMin} min
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                        <p className="text-neutral-400">Precio</p>
                        <p className="mt-1 font-medium text-white">
                          {formatPrice(service.precio)}
                        </p>
                      </div>

                      <div className="col-span-2 rounded-xl border border-white/10 bg-black/20 p-3 sm:col-span-1">
                        <p className="text-neutral-400">Orden</p>
                        <p className="mt-1 font-medium text-white">
                          {service.orden}
                        </p>
                      </div>
                    </div>
                  </div>

                  {editingId === service.id ? (
                    <div className="space-y-4 rounded-2xl border border-white/10 bg-black/20 p-4">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-neutral-200">
                          Nombre
                        </label>
                        <input
                          type="text"
                          value={editForm.nombre}
                          onChange={(event) =>
                            setEditForm((current) => ({
                              ...current,
                              nombre: event.target.value,
                            }))
                          }
                          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                        />
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-neutral-200">
                            Duracion (min)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={editForm.duracionMin}
                            onChange={(event) =>
                              setEditForm((current) => ({
                                ...current,
                                duracionMin: event.target.value,
                              }))
                            }
                            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-neutral-200">
                            Precio
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="100"
                            value={editForm.precio}
                            onChange={(event) =>
                              setEditForm((current) => ({
                                ...current,
                                precio: event.target.value,
                              }))
                            }
                            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
                          />
                        </div>
                      </div>

                      {editError ? (
                        <p className="text-sm text-red-400">{editError}</p>
                      ) : null}

                      <div className="grid gap-2 sm:flex sm:flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(service.id)}
                          disabled={updatingId === service.id}
                          className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                        >
                          {updatingId === service.id
                            ? "Guardando..."
                            : "Guardar cambios"}
                        </button>

                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          disabled={updatingId === service.id}
                          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleMoveService(service, "up")}
                        disabled={
                          index === 0 ||
                          movingId === service.id ||
                          deletingId === service.id ||
                          togglingId === service.id
                        }
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {movingId === service.id ? "Moviendo..." : "Subir"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveService(service, "down")}
                        disabled={
                          index === services.length - 1 ||
                          movingId === service.id ||
                          deletingId === service.id ||
                          togglingId === service.id
                        }
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {movingId === service.id ? "Moviendo..." : "Bajar"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(service)}
                        disabled={
                          deletingId === service.id || movingId === service.id
                        }
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleActive(service)}
                        disabled={
                          togglingId === service.id ||
                          deletingId === service.id ||
                          movingId === service.id
                        }
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {togglingId === service.id
                          ? "Guardando..."
                          : service.activo
                            ? "Desactivar"
                            : "Activar"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteService(service)}
                        disabled={
                          deletingId === service.id || movingId === service.id
                        }
                        className="col-span-2 w-full rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-1 sm:w-auto"
                      >
                        {deletingId === service.id
                          ? "Eliminando..."
                          : "Eliminar"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        </ConfigDetails>
      </div>
    </main>
  );
}


