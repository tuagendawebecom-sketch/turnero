import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { clearPublicBusinessCache } from "@/lib/business/public-cache";
import { db } from "@/lib/firebase/client";
import {
  isClearlyValidPhone,
  normalizeComparablePhone,
} from "@/lib/phone";
import type { BookingBranch, BookingService, BookingStaff } from "@/types/booking";

export type AdminBusinessService = {
  id: string;
  nombre: string;
  duracionMin: number;
  precio: number;
  activo: boolean;
  orden: number;
};

export type CreateBookingServiceInput = {
  negocioId: string;
  nombre: string;
  duracionMin: number;
  precio: number;
  activo: boolean;
};

export type CreateBookingServiceResult = {
  id: string;
};

export type BusinessDayBlock = {
  desde: string;
  hasta: string;
};

export type BusinessWeeklyHours = Record<string, BusinessDayBlock[]>;

export type BusinessBookingConfig = {
  timezone: string;
  anticipacionMinHoras: number;
  diasMaxReserva: number;
  intervaloMin: number;
  horarios: BusinessWeeklyHours;
  nombreNegocio?: string;
  whatsapp?: string;
  direccion?: string;
  logoUrl?: string;
  faviconUrl?: string;
  colorPrimario?: string;
  colorSecundario?: string;
  reservaTema?: "oscuro" | "claro";
  heroEtiqueta?: string;
  heroTitulo?: string;
  heroSubtitulo?: string;
  ctaPrincipalTexto?: string;
  ctaSecundarioTexto?: string;
  reservaTitulo?: string;
  reservaSubtitulo?: string;
  sobreTitulo?: string;
  sobreTexto?: string;
  queHacemosTitulo?: string;
  queHacemosTexto?: string;
  beneficios?: string[];
  beneficio1Titulo?: string;
  beneficio1Texto?: string;
  beneficio2Titulo?: string;
  beneficio2Texto?: string;
  beneficio3Titulo?: string;
  beneficio3Texto?: string;
  zonaAtencion?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  sitioWeb?: string;
  heroImageUrl?: string;
  galeriaImageUrl1?: string;
  galeriaImageUrl2?: string;
  seccion5ImageUrl?: string;
  seccion7ImageUrl?: string;
  mapaEmbedUrl?: string;
  mapaLinkUrl?: string;
  seoTitulo?: string;
  seoDescripcion?: string;
  footerTexto?: string;
  landingSubtituloMarca?: string;
  navServiciosTexto?: string;
  navBeneficiosTexto?: string;
  navPaquetesTexto?: string;
  navContactoTexto?: string;
  heroCardEtiqueta?: string;
  heroCardTitulo?: string;
  heroCardTexto?: string;
  serviciosEtiqueta?: string;
  beneficiosEtiqueta?: string;
  beneficiosTitulo?: string;
  beneficioDetalleTexto?: string;
  paquetesEtiqueta?: string;
  menuEtiqueta?: string;
  menuTitulo?: string;
  finalCtaEtiqueta?: string;
  contactoTitulo?: string;
  linksTitulo?: string;
  mapaTexto?: string;
  footerLegalTexto?: string;
  desarrolladorTexto?: string;
  desarrolladorCtaTexto?: string;
  stat1Valor?: string;
  stat1Texto?: string;
  stat2Valor?: string;
  stat2Texto?: string;
  paquetesTitulo?: string;
  paquete1Nombre?: string;
  paquete1Texto?: string;
  paquete2Nombre?: string;
  paquete2Texto?: string;
  paquete3Nombre?: string;
  paquete3Texto?: string;
  paquete1Feature1?: string;
  paquete1Feature2?: string;
  paquete1Feature3?: string;
  paquete2Feature1?: string;
  paquete2Feature2?: string;
  paquete2Feature3?: string;
  paquete3Feature1?: string;
  paquete3Feature2?: string;
  paquete3Feature3?: string;
  experiencia1Titulo?: string;
  experiencia1Texto?: string;
  experiencia1Visible?: boolean;
  experiencia2Titulo?: string;
  experiencia2Texto?: string;
  experiencia2Visible?: boolean;
  experiencia3Titulo?: string;
  experiencia3Texto?: string;
  experiencia3Visible?: boolean;
  faqEtiqueta?: string;
  faqTitulo?: string;
  faq1Pregunta?: string;
  faq1Respuesta?: string;
  faq2Pregunta?: string;
  faq2Respuesta?: string;
  faq3Pregunta?: string;
  faq3Respuesta?: string;
  finalCtaTitulo?: string;
  finalCtaTexto?: string;
};

export type BusinessGeneralConfig = {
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
  beneficios: string[];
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
  intervaloMin: number;
  anticipacionMinHoras: number;
  diasMaxReserva: number;
};

export type UpdateBusinessGeneralConfigInput = {
  negocioId: string;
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
  beneficios: string[];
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
  intervaloMin: number;
  anticipacionMinHoras: number;
  diasMaxReserva: number;
};

export type UpdateBusinessWeeklyHoursInput = {
  negocioId: string;
  horarios: BusinessWeeklyHours;
};

export type BusinessStatus = "activo" | "suspendido";

export type BusinessPlan = "basico";

export type BusinessProfile = {
  id: string;
  slug: string;
  nombre: string;
  ownerNombre: string;
  ownerTelefono: string;
  ownerEmail: string;
  estado: BusinessStatus;
  plan: BusinessPlan;
  activo: boolean;
};

export type UpsertBusinessProfileInput = {
  negocioId: string;
  slug: string;
  nombre: string;
  ownerNombre: string;
  ownerTelefono: string;
  ownerEmail: string;
  estado: BusinessStatus;
  plan?: BusinessPlan;
};

export type AdminOperatorBusinessItem = BusinessProfile;

export type AdminBusinessStaff = BookingStaff;
export type AdminBusinessBranch = BookingBranch;

export type CreateBusinessStaffInput = {
  negocioId: string;
  nombre: string;
  rol: string;
  branchIds?: string[];
  activo: boolean;
};

export type UpdateBusinessStaffInput = {
  negocioId: string;
  staffId: string;
  nombre: string;
  rol: string;
  branchIds?: string[];
};

export type CreateBusinessBranchInput = {
  negocioId: string;
  nombre: string;
  direccion: string;
  activo: boolean;
};

export type UpdateBusinessBranchInput = {
  negocioId: string;
  branchId: string;
  nombre: string;
  direccion: string;
};

export type AdminExpense = {
  id: string;
  fecha: string;
  concepto: string;
  categoria: string;
  monto: number;
};

export type CreateExpenseInput = {
  negocioId: string;
  fecha: string;
  concepto: string;
  categoria: string;
  monto: number;
};

export type AdminExpensesMetrics = {
  total: number;
  mesActual: number;
};

export type AdminExpensesData = {
  gastos: AdminExpense[];
  metricas: AdminExpensesMetrics;
};

function normalizeNumber(value: unknown, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeTextList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => normalizeText(item))
    .filter((item) => item.length > 0);
}

function normalizeCurrencyAmount(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getCurrentMonthPrefix() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}`;
}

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

function normalizeWeeklyHours(
  value: unknown
): BusinessWeeklyHours {
  const defaultHours = createEmptyWeeklyHours();

  if (!value || typeof value !== "object") {
    return defaultHours;
  }

  const raw = value as Record<string, unknown>;

  return {
    domingo: Array.isArray(raw.domingo)
      ? raw.domingo.filter(Boolean) as BusinessDayBlock[]
      : [],
    lunes: Array.isArray(raw.lunes)
      ? raw.lunes.filter(Boolean) as BusinessDayBlock[]
      : [],
    martes: Array.isArray(raw.martes)
      ? raw.martes.filter(Boolean) as BusinessDayBlock[]
      : [],
    miercoles: Array.isArray(raw.miercoles)
      ? raw.miercoles.filter(Boolean) as BusinessDayBlock[]
      : [],
    jueves: Array.isArray(raw.jueves)
      ? raw.jueves.filter(Boolean) as BusinessDayBlock[]
      : [],
    viernes: Array.isArray(raw.viernes)
      ? raw.viernes.filter(Boolean) as BusinessDayBlock[]
      : [],
    sabado: Array.isArray(raw.sabado)
      ? raw.sabado.filter(Boolean) as BusinessDayBlock[]
      : [],
  };
}

function normalizeBusinessStatus(value: unknown): BusinessStatus {
  return value === "suspendido" ? "suspendido" : "activo";
}

export async function getBusinessProfile(
  negocioId: string
): Promise<BusinessProfile | null> {
  const businessRef = doc(db, "negocios", negocioId);
  const businessSnap = await getDoc(businessRef);

  if (!businessSnap.exists()) {
    return null;
  }

  return mapBusinessProfileFromDoc({
    id: businessSnap.id,
    data: () => businessSnap.data() as Record<string, unknown>,
  });
}



function mapBusinessProfileFromDoc(
  businessSnap: { id: string; data: () => Record<string, unknown> }
): BusinessProfile {
  const data = businessSnap.data() as Partial<BusinessProfile>;
  const estado = normalizeBusinessStatus(data.estado);

  return {
    id: businessSnap.id,
    slug:
      typeof data.slug === "string" && data.slug.trim().length > 0
        ? data.slug.trim()
        : businessSnap.id,
    nombre: typeof data.nombre === "string" ? data.nombre : "",
    ownerNombre: typeof data.ownerNombre === "string" ? data.ownerNombre : "",
    ownerTelefono:
      typeof data.ownerTelefono === "string" ? data.ownerTelefono : "",
    ownerEmail: typeof data.ownerEmail === "string" ? data.ownerEmail : "",
    estado,
    plan: data.plan === "basico" ? "basico" : "basico",
    activo:
      typeof data.activo === "boolean" ? data.activo : estado === "activo",
  };
}

export async function upsertBusinessProfile(
  input: UpsertBusinessProfileInput
): Promise<void> {
  const businessRef = doc(db, "negocios", input.negocioId);
  const businessSnap = await getDoc(businessRef);

  const estado = normalizeBusinessStatus(input.estado);
  const slug = input.slug.trim() || input.negocioId;

  await setDoc(
    businessRef,
    {
      slug,
      nombre: input.nombre.trim(),
      ownerNombre: input.ownerNombre.trim(),
      ownerTelefono: input.ownerTelefono.trim(),
      ownerEmail: input.ownerEmail.trim().toLowerCase(),
      estado,
      plan: input.plan ?? "basico",
      activo: estado === "activo",
      updatedAt: serverTimestamp(),
      ...(businessSnap.exists()
        ? {}
        : {
            createdAt: serverTimestamp(),
            fechaAlta: serverTimestamp(),
            creadoPor: "seed",
            ultimoPagoAt: null,
            vencimientoAt: null,
          }),
    },
    { merge: true }
  );
}

export async function getAdminOperatorBusinesses(): Promise<
  AdminOperatorBusinessItem[]
> {
  const businessesRef = collection(db, "negocios");
  const snapshot = await getDocs(businessesRef);

  return snapshot.docs
    .map((businessSnap) =>
      mapBusinessProfileFromDoc({
        id: businessSnap.id,
        data: () => businessSnap.data() as Record<string, unknown>,
      })
    )
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export async function updateBusinessStatus(
  negocioId: string,
  estado: BusinessStatus
): Promise<void> {
  const businessRef = doc(db, "negocios", negocioId);
  const normalizedStatus = normalizeBusinessStatus(estado);

  await updateDoc(businessRef, {
    estado: normalizedStatus,
    activo: normalizedStatus === "activo",
    updatedAt: serverTimestamp(),
  });
}

export async function getBookingServices(
  negocioId: string
): Promise<BookingService[]> {
  const ref = collection(db, "negocios", negocioId, "servicios");
  const snapshot = await getDocs(ref);

  return snapshot.docs
    .map((docItem) => ({
      id: docItem.id,
      ...(docItem.data() as Omit<BookingService, "id">),
    }))
    .filter((item) => item.activo === true)
    .sort((a, b) => a.orden - b.orden);
}

export async function getAdminBusinessServices(
  negocioId: string
): Promise<AdminBusinessService[]> {
  const ref = collection(db, "negocios", negocioId, "servicios");
  const snapshot = await getDocs(ref);

  return snapshot.docs
    .map((docItem) => {
      const data = docItem.data() as Partial<AdminBusinessService>;

      return {
        id: docItem.id,
        nombre:
          typeof data.nombre === "string"
            ? data.nombre
            : "Servicio sin nombre",
        duracionMin: Number(data.duracionMin ?? 0),
        precio: Number(data.precio ?? 0),
        activo: Boolean(data.activo),
        orden: Number(data.orden ?? 999),
      };
    })
    .sort((a, b) => a.orden - b.orden);
}

export async function createBookingService(
  input: CreateBookingServiceInput
): Promise<CreateBookingServiceResult> {
  const ref = collection(db, "negocios", input.negocioId, "servicios");
  const snapshot = await getDocs(ref);

  const lastOrder = snapshot.docs.reduce((max, docItem) => {
    const data = docItem.data() as { orden?: number };
    const currentOrder = Number(data.orden ?? 0);
    return currentOrder > max ? currentOrder : max;
  }, 0);

  const createdRef = await addDoc(ref, {
    nombre: input.nombre.trim(),
    duracionMin: Number(input.duracionMin),
    precio: Number(input.precio),
    activo: Boolean(input.activo),
    orden: lastOrder + 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  clearPublicBusinessCache(input.negocioId);

  return {
    id: createdRef.id,
  };
}

export async function setBookingServiceActiveState(
  negocioId: string,
  serviceId: string,
  activo: boolean
): Promise<void> {
  const serviceRef = doc(db, "negocios", negocioId, "servicios", serviceId);

  await updateDoc(serviceRef, {
    activo,
    updatedAt: serverTimestamp(),
  });
  clearPublicBusinessCache(negocioId);
}

export async function updateBookingService(
  negocioId: string,
  serviceId: string,
  data: {
    nombre: string;
    duracionMin: number;
    precio: number;
  }
): Promise<void> {
  const serviceRef = doc(db, "negocios", negocioId, "servicios", serviceId);

  await updateDoc(serviceRef, {
    nombre: data.nombre.trim(),
    duracionMin: Number(data.duracionMin),
    precio: Number(data.precio),
    updatedAt: serverTimestamp(),
  });
  clearPublicBusinessCache(negocioId);
}

export async function deleteBookingService(
  negocioId: string,
  serviceId: string
): Promise<void> {
  const serviceRef = doc(db, "negocios", negocioId, "servicios", serviceId);
  await deleteDoc(serviceRef);
  clearPublicBusinessCache(negocioId);
}

export async function swapBookingServicesOrder(
  negocioId: string,
  currentService: {
    id: string;
    orden: number;
  },
  targetService: {
    id: string;
    orden: number;
  }
): Promise<void> {
  if (currentService.id === targetService.id) {
    return;
  }

  const currentRef = doc(
    db,
    "negocios",
    negocioId,
    "servicios",
    currentService.id
  );

  const targetRef = doc(
    db,
    "negocios",
    negocioId,
    "servicios",
    targetService.id
  );

  await runTransaction(db, async (transaction) => {
    transaction.update(currentRef, {
      orden: targetService.orden,
      updatedAt: serverTimestamp(),
    });

    transaction.update(targetRef, {
      orden: currentService.orden,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function getBookingStaff(
  negocioId: string
): Promise<BookingStaff[]> {
  const ref = collection(db, "negocios", negocioId, "personal");
  const snapshot = await getDocs(ref);

  return snapshot.docs
    .map((docItem) => {
      const data = docItem.data() as Partial<BookingStaff>;

      return {
        id: docItem.id,
        nombre: normalizeText(data.nombre) || "Profesional",
        rol: normalizeText(data.rol),
        branchIds: normalizeTextList(data.branchIds),
        activo: data.activo !== false,
        orden: normalizeNumber(data.orden, 999),
      };
    })
    .filter((item) => item.activo)
    .sort((a, b) => a.orden - b.orden);
}

export async function getAdminBusinessStaff(
  negocioId: string
): Promise<AdminBusinessStaff[]> {
  const ref = collection(db, "negocios", negocioId, "personal");
  const snapshot = await getDocs(ref);

  return snapshot.docs
    .map((docItem) => {
      const data = docItem.data() as Partial<AdminBusinessStaff>;

      return {
        id: docItem.id,
        nombre: normalizeText(data.nombre) || "Profesional",
        rol: normalizeText(data.rol),
        branchIds: normalizeTextList(data.branchIds),
        activo: data.activo !== false,
        orden: normalizeNumber(data.orden, 999),
      };
    })
    .sort((a, b) => a.orden - b.orden);
}

export async function createBusinessStaff(
  input: CreateBusinessStaffInput
): Promise<void> {
  const ref = collection(db, "negocios", input.negocioId, "personal");
  const snapshot = await getDocs(ref);
  const lastOrder = snapshot.docs.reduce((max, docItem) => {
    const data = docItem.data() as { orden?: number };
    const currentOrder = normalizeNumber(data.orden, 0);
    return currentOrder > max ? currentOrder : max;
  }, 0);

  await addDoc(ref, {
    nombre: input.nombre.trim(),
    rol: input.rol.trim(),
    branchIds: normalizeTextList(input.branchIds),
    activo: Boolean(input.activo),
    orden: lastOrder + 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  clearPublicBusinessCache(input.negocioId);
}

export async function updateBusinessStaff(
  input: UpdateBusinessStaffInput
): Promise<void> {
  const staffRef = doc(
    db,
    "negocios",
    input.negocioId,
    "personal",
    input.staffId
  );

  await updateDoc(staffRef, {
    nombre: input.nombre.trim(),
    rol: input.rol.trim(),
    branchIds: normalizeTextList(input.branchIds),
    updatedAt: serverTimestamp(),
  });
  clearPublicBusinessCache(input.negocioId);
}

export async function setBusinessStaffActiveState(
  negocioId: string,
  staffId: string,
  activo: boolean
): Promise<void> {
  const staffRef = doc(db, "negocios", negocioId, "personal", staffId);

  await updateDoc(staffRef, {
    activo,
    updatedAt: serverTimestamp(),
  });
  clearPublicBusinessCache(negocioId);
}

export async function deleteBusinessStaff(
  negocioId: string,
  staffId: string
): Promise<void> {
  const staffRef = doc(db, "negocios", negocioId, "personal", staffId);
  await deleteDoc(staffRef);
  clearPublicBusinessCache(negocioId);
}

export async function getBookingBranches(
  negocioId: string
): Promise<BookingBranch[]> {
  const ref = collection(db, "negocios", negocioId, "sucursales");
  const snapshot = await getDocs(ref);

  return snapshot.docs
    .map((docItem) => {
      const data = docItem.data() as Partial<BookingBranch>;

      return {
        id: docItem.id,
        nombre: normalizeText(data.nombre) || "Sucursal",
        direccion: normalizeText(data.direccion),
        activo: data.activo !== false,
        orden: normalizeNumber(data.orden, 999),
      };
    })
    .filter((item) => item.activo)
    .sort((a, b) => a.orden - b.orden);
}

export async function getAdminBusinessBranches(
  negocioId: string
): Promise<AdminBusinessBranch[]> {
  const ref = collection(db, "negocios", negocioId, "sucursales");
  const snapshot = await getDocs(ref);

  return snapshot.docs
    .map((docItem) => {
      const data = docItem.data() as Partial<BookingBranch>;

      return {
        id: docItem.id,
        nombre: normalizeText(data.nombre) || "Sucursal",
        direccion: normalizeText(data.direccion),
        activo: data.activo !== false,
        orden: normalizeNumber(data.orden, 999),
      };
    })
    .sort((a, b) => a.orden - b.orden);
}

export async function createBusinessBranch(
  input: CreateBusinessBranchInput
): Promise<void> {
  const ref = collection(db, "negocios", input.negocioId, "sucursales");
  const snapshot = await getDocs(ref);
  const lastOrder = snapshot.docs.reduce((max, docItem) => {
    const data = docItem.data() as { orden?: number };
    const currentOrder = normalizeNumber(data.orden, 0);
    return currentOrder > max ? currentOrder : max;
  }, 0);

  await addDoc(ref, {
    nombre: input.nombre.trim(),
    direccion: input.direccion.trim(),
    activo: Boolean(input.activo),
    orden: lastOrder + 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  clearPublicBusinessCache(input.negocioId);
}

export async function updateBusinessBranch(
  input: UpdateBusinessBranchInput
): Promise<void> {
  const branchRef = doc(
    db,
    "negocios",
    input.negocioId,
    "sucursales",
    input.branchId
  );

  await updateDoc(branchRef, {
    nombre: input.nombre.trim(),
    direccion: input.direccion.trim(),
    updatedAt: serverTimestamp(),
  });
  clearPublicBusinessCache(input.negocioId);
}

export async function setBusinessBranchActiveState(
  negocioId: string,
  branchId: string,
  activo: boolean
): Promise<void> {
  const branchRef = doc(db, "negocios", negocioId, "sucursales", branchId);

  await updateDoc(branchRef, {
    activo,
    updatedAt: serverTimestamp(),
  });
  clearPublicBusinessCache(negocioId);
}

export async function deleteBusinessBranch(
  negocioId: string,
  branchId: string
): Promise<void> {
  const branchRef = doc(db, "negocios", negocioId, "sucursales", branchId);
  await deleteDoc(branchRef);
  clearPublicBusinessCache(negocioId);
}

export async function getBusinessBookingConfig(
  negocioId: string
): Promise<BusinessBookingConfig | null> {
  const configRef = doc(db, "negocios", negocioId, "configuracion", "general");
  const configSnap = await getDoc(configRef);

  if (!configSnap.exists()) {
    return null;
  }

  return configSnap.data() as BusinessBookingConfig;
}

export async function getBusinessGeneralConfig(
  negocioId: string
): Promise<BusinessGeneralConfig> {
  const configRef = doc(db, "negocios", negocioId, "configuracion", "general");
  const configSnap = await getDoc(configRef);
  const data = configSnap.exists()
    ? (configSnap.data() as Partial<BusinessBookingConfig>)
    : {};

  return {
    nombreNegocio: normalizeText(data.nombreNegocio),
    whatsapp: normalizeText(data.whatsapp),
    direccion: normalizeText(data.direccion),
    logoUrl: normalizeText(data.logoUrl),
    faviconUrl: normalizeText(data.faviconUrl),
    colorPrimario: normalizeText(data.colorPrimario) || "#22c55e",
    colorSecundario: normalizeText(data.colorSecundario) || "#ef4444",
    reservaTema: data.reservaTema === "claro" ? "claro" : "oscuro",
    heroEtiqueta: normalizeText(data.heroEtiqueta),
    heroTitulo: normalizeText(data.heroTitulo),
    heroSubtitulo: normalizeText(data.heroSubtitulo),
    ctaPrincipalTexto: normalizeText(data.ctaPrincipalTexto),
    ctaSecundarioTexto: normalizeText(data.ctaSecundarioTexto),
    reservaTitulo: normalizeText(data.reservaTitulo),
    reservaSubtitulo: normalizeText(data.reservaSubtitulo),
    sobreTitulo: normalizeText(data.sobreTitulo),
    sobreTexto: normalizeText(data.sobreTexto),
    queHacemosTitulo: normalizeText(data.queHacemosTitulo),
    queHacemosTexto: normalizeText(data.queHacemosTexto),
    beneficios: normalizeTextList(data.beneficios),
    beneficio1Titulo: normalizeText(data.beneficio1Titulo),
    beneficio1Texto: normalizeText(data.beneficio1Texto),
    beneficio2Titulo: normalizeText(data.beneficio2Titulo),
    beneficio2Texto: normalizeText(data.beneficio2Texto),
    beneficio3Titulo: normalizeText(data.beneficio3Titulo),
    beneficio3Texto: normalizeText(data.beneficio3Texto),
    zonaAtencion: normalizeText(data.zonaAtencion),
    instagram: normalizeText(data.instagram),
    facebook: normalizeText(data.facebook),
    tiktok: normalizeText(data.tiktok),
    sitioWeb: normalizeText(data.sitioWeb),
    heroImageUrl: normalizeText(data.heroImageUrl),
    galeriaImageUrl1: normalizeText(data.galeriaImageUrl1),
    galeriaImageUrl2: normalizeText(data.galeriaImageUrl2),
    seccion5ImageUrl: normalizeText(data.seccion5ImageUrl),
    seccion7ImageUrl: normalizeText(data.seccion7ImageUrl),
    mapaEmbedUrl: normalizeText(data.mapaEmbedUrl),
    mapaLinkUrl: normalizeText(data.mapaLinkUrl),
    seoTitulo: normalizeText(data.seoTitulo),
    seoDescripcion: normalizeText(data.seoDescripcion),
    footerTexto: normalizeText(data.footerTexto),
    landingSubtituloMarca: normalizeText(data.landingSubtituloMarca),
    navServiciosTexto: normalizeText(data.navServiciosTexto),
    navBeneficiosTexto: normalizeText(data.navBeneficiosTexto),
    navPaquetesTexto: normalizeText(data.navPaquetesTexto),
    navContactoTexto: normalizeText(data.navContactoTexto),
    heroCardEtiqueta: normalizeText(data.heroCardEtiqueta),
    heroCardTitulo: normalizeText(data.heroCardTitulo),
    heroCardTexto: normalizeText(data.heroCardTexto),
    serviciosEtiqueta: normalizeText(data.serviciosEtiqueta),
    beneficiosEtiqueta: normalizeText(data.beneficiosEtiqueta),
    beneficiosTitulo: normalizeText(data.beneficiosTitulo),
    beneficioDetalleTexto: normalizeText(data.beneficioDetalleTexto),
    paquetesEtiqueta: normalizeText(data.paquetesEtiqueta),
    menuEtiqueta: normalizeText(data.menuEtiqueta),
    menuTitulo: normalizeText(data.menuTitulo),
    finalCtaEtiqueta: normalizeText(data.finalCtaEtiqueta),
    contactoTitulo: normalizeText(data.contactoTitulo),
    linksTitulo: normalizeText(data.linksTitulo),
    mapaTexto: normalizeText(data.mapaTexto),
    footerLegalTexto: normalizeText(data.footerLegalTexto),
    desarrolladorTexto: normalizeText(data.desarrolladorTexto),
    desarrolladorCtaTexto: normalizeText(data.desarrolladorCtaTexto),
    stat1Valor: normalizeText(data.stat1Valor),
    stat1Texto: normalizeText(data.stat1Texto),
    stat2Valor: normalizeText(data.stat2Valor),
    stat2Texto: normalizeText(data.stat2Texto),
    paquetesTitulo: normalizeText(data.paquetesTitulo),
    paquete1Nombre: normalizeText(data.paquete1Nombre),
    paquete1Texto: normalizeText(data.paquete1Texto),
    paquete2Nombre: normalizeText(data.paquete2Nombre),
    paquete2Texto: normalizeText(data.paquete2Texto),
    paquete3Nombre: normalizeText(data.paquete3Nombre),
    paquete3Texto: normalizeText(data.paquete3Texto),
    paquete1Feature1: normalizeText(data.paquete1Feature1),
    paquete1Feature2: normalizeText(data.paquete1Feature2),
    paquete1Feature3: normalizeText(data.paquete1Feature3),
    paquete2Feature1: normalizeText(data.paquete2Feature1),
    paquete2Feature2: normalizeText(data.paquete2Feature2),
    paquete2Feature3: normalizeText(data.paquete2Feature3),
    paquete3Feature1: normalizeText(data.paquete3Feature1),
    paquete3Feature2: normalizeText(data.paquete3Feature2),
    paquete3Feature3: normalizeText(data.paquete3Feature3),
    experiencia1Titulo: normalizeText(data.experiencia1Titulo),
    experiencia1Texto: normalizeText(data.experiencia1Texto),
    experiencia1Visible: data.experiencia1Visible !== false,
    experiencia2Titulo: normalizeText(data.experiencia2Titulo),
    experiencia2Texto: normalizeText(data.experiencia2Texto),
    experiencia2Visible: data.experiencia2Visible !== false,
    experiencia3Titulo: normalizeText(data.experiencia3Titulo),
    experiencia3Texto: normalizeText(data.experiencia3Texto),
    experiencia3Visible: data.experiencia3Visible !== false,
    faqEtiqueta: normalizeText(data.faqEtiqueta),
    faqTitulo: normalizeText(data.faqTitulo),
    faq1Pregunta: normalizeText(data.faq1Pregunta),
    faq1Respuesta: normalizeText(data.faq1Respuesta),
    faq2Pregunta: normalizeText(data.faq2Pregunta),
    faq2Respuesta: normalizeText(data.faq2Respuesta),
    faq3Pregunta: normalizeText(data.faq3Pregunta),
    faq3Respuesta: normalizeText(data.faq3Respuesta),
    finalCtaTitulo: normalizeText(data.finalCtaTitulo),
    finalCtaTexto: normalizeText(data.finalCtaTexto),
    intervaloMin: normalizeNumber(data.intervaloMin, 30),
    anticipacionMinHoras: normalizeNumber(data.anticipacionMinHoras, 0),
    diasMaxReserva: normalizeNumber(data.diasMaxReserva, 30),
  };
}

export async function updateBusinessGeneralConfig(
  input: UpdateBusinessGeneralConfigInput
): Promise<void> {
  const configRef = doc(
    db,
    "negocios",
    input.negocioId,
    "configuracion",
    "general"
  );

  await setDoc(
    configRef,
    {
      nombreNegocio: input.nombreNegocio.trim(),
      whatsapp: input.whatsapp.trim(),
      direccion: input.direccion.trim(),
      logoUrl: input.logoUrl.trim(),
      faviconUrl: input.faviconUrl.trim(),
      colorPrimario: input.colorPrimario.trim(),
      colorSecundario: input.colorSecundario.trim(),
      reservaTema: input.reservaTema === "claro" ? "claro" : "oscuro",
      heroEtiqueta: input.heroEtiqueta.trim(),
      heroTitulo: input.heroTitulo.trim(),
      heroSubtitulo: input.heroSubtitulo.trim(),
      ctaPrincipalTexto: input.ctaPrincipalTexto.trim(),
      ctaSecundarioTexto: input.ctaSecundarioTexto.trim(),
      reservaTitulo: input.reservaTitulo.trim(),
      reservaSubtitulo: input.reservaSubtitulo.trim(),
      sobreTitulo: input.sobreTitulo.trim(),
      sobreTexto: input.sobreTexto.trim(),
      queHacemosTitulo: input.queHacemosTitulo.trim(),
      queHacemosTexto: input.queHacemosTexto.trim(),
      beneficios: input.beneficios.map((item) => item.trim()).filter(Boolean),
      beneficio1Titulo: input.beneficio1Titulo.trim(),
      beneficio1Texto: input.beneficio1Texto.trim(),
      beneficio2Titulo: input.beneficio2Titulo.trim(),
      beneficio2Texto: input.beneficio2Texto.trim(),
      beneficio3Titulo: input.beneficio3Titulo.trim(),
      beneficio3Texto: input.beneficio3Texto.trim(),
      zonaAtencion: input.zonaAtencion.trim(),
      instagram: input.instagram.trim(),
      facebook: input.facebook.trim(),
      tiktok: input.tiktok.trim(),
      sitioWeb: input.sitioWeb.trim(),
      heroImageUrl: input.heroImageUrl.trim(),
      galeriaImageUrl1: input.galeriaImageUrl1.trim(),
      galeriaImageUrl2: input.galeriaImageUrl2.trim(),
      seccion5ImageUrl: input.seccion5ImageUrl.trim(),
      seccion7ImageUrl: input.seccion7ImageUrl.trim(),
      mapaEmbedUrl: input.mapaEmbedUrl.trim(),
      mapaLinkUrl: input.mapaLinkUrl.trim(),
      seoTitulo: input.seoTitulo.trim(),
      seoDescripcion: input.seoDescripcion.trim(),
      footerTexto: input.footerTexto.trim(),
      landingSubtituloMarca: input.landingSubtituloMarca.trim(),
      navServiciosTexto: input.navServiciosTexto.trim(),
      navBeneficiosTexto: input.navBeneficiosTexto.trim(),
      navPaquetesTexto: input.navPaquetesTexto.trim(),
      navContactoTexto: input.navContactoTexto.trim(),
      heroCardEtiqueta: input.heroCardEtiqueta.trim(),
      heroCardTitulo: input.heroCardTitulo.trim(),
      heroCardTexto: input.heroCardTexto.trim(),
      serviciosEtiqueta: input.serviciosEtiqueta.trim(),
      beneficiosEtiqueta: input.beneficiosEtiqueta.trim(),
      beneficiosTitulo: input.beneficiosTitulo.trim(),
      beneficioDetalleTexto: input.beneficioDetalleTexto.trim(),
      paquetesEtiqueta: input.paquetesEtiqueta.trim(),
      menuEtiqueta: input.menuEtiqueta.trim(),
      menuTitulo: input.menuTitulo.trim(),
      finalCtaEtiqueta: input.finalCtaEtiqueta.trim(),
      contactoTitulo: input.contactoTitulo.trim(),
      linksTitulo: input.linksTitulo.trim(),
      mapaTexto: input.mapaTexto.trim(),
      footerLegalTexto: input.footerLegalTexto.trim(),
      desarrolladorTexto: input.desarrolladorTexto.trim(),
      desarrolladorCtaTexto: input.desarrolladorCtaTexto.trim(),
      stat1Valor: input.stat1Valor.trim(),
      stat1Texto: input.stat1Texto.trim(),
      stat2Valor: input.stat2Valor.trim(),
      stat2Texto: input.stat2Texto.trim(),
      paquetesTitulo: input.paquetesTitulo.trim(),
      paquete1Nombre: input.paquete1Nombre.trim(),
      paquete1Texto: input.paquete1Texto.trim(),
      paquete2Nombre: input.paquete2Nombre.trim(),
      paquete2Texto: input.paquete2Texto.trim(),
      paquete3Nombre: input.paquete3Nombre.trim(),
      paquete3Texto: input.paquete3Texto.trim(),
      paquete1Feature1: input.paquete1Feature1.trim(),
      paquete1Feature2: input.paquete1Feature2.trim(),
      paquete1Feature3: input.paquete1Feature3.trim(),
      paquete2Feature1: input.paquete2Feature1.trim(),
      paquete2Feature2: input.paquete2Feature2.trim(),
      paquete2Feature3: input.paquete2Feature3.trim(),
      paquete3Feature1: input.paquete3Feature1.trim(),
      paquete3Feature2: input.paquete3Feature2.trim(),
      paquete3Feature3: input.paquete3Feature3.trim(),
      experiencia1Titulo: input.experiencia1Titulo.trim(),
      experiencia1Texto: input.experiencia1Texto.trim(),
      experiencia1Visible: Boolean(input.experiencia1Visible),
      experiencia2Titulo: input.experiencia2Titulo.trim(),
      experiencia2Texto: input.experiencia2Texto.trim(),
      experiencia2Visible: Boolean(input.experiencia2Visible),
      experiencia3Titulo: input.experiencia3Titulo.trim(),
      experiencia3Texto: input.experiencia3Texto.trim(),
      experiencia3Visible: Boolean(input.experiencia3Visible),
      faqEtiqueta: input.faqEtiqueta.trim(),
      faqTitulo: input.faqTitulo.trim(),
      faq1Pregunta: input.faq1Pregunta.trim(),
      faq1Respuesta: input.faq1Respuesta.trim(),
      faq2Pregunta: input.faq2Pregunta.trim(),
      faq2Respuesta: input.faq2Respuesta.trim(),
      faq3Pregunta: input.faq3Pregunta.trim(),
      faq3Respuesta: input.faq3Respuesta.trim(),
      finalCtaTitulo: input.finalCtaTitulo.trim(),
      finalCtaTexto: input.finalCtaTexto.trim(),
      intervaloMin: Number(input.intervaloMin),
      anticipacionMinHoras: Number(input.anticipacionMinHoras),
      diasMaxReserva: Number(input.diasMaxReserva),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function getBusinessWeeklyHours(
  negocioId: string
): Promise<BusinessWeeklyHours> {
  const configRef = doc(db, "negocios", negocioId, "configuracion", "general");
  const configSnap = await getDoc(configRef);

  if (!configSnap.exists()) {
    return createEmptyWeeklyHours();
  }

  const data = configSnap.data() as Partial<BusinessBookingConfig>;
  return normalizeWeeklyHours(data.horarios);
}

export async function updateBusinessWeeklyHours(
  input: UpdateBusinessWeeklyHoursInput
): Promise<void> {
  const configRef = doc(
    db,
    "negocios",
    input.negocioId,
    "configuracion",
    "general"
  );

  await setDoc(
    configRef,
    {
      horarios: input.horarios,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  clearPublicBusinessCache(input.negocioId);
}

export async function getAdminExpensesData(
  negocioId: string
): Promise<AdminExpensesData> {
  const ref = collection(db, "negocios", negocioId, "gastos");
  const snapshot = await getDocs(ref);
  const currentMonthPrefix = getCurrentMonthPrefix();

  const gastos = snapshot.docs
    .map((docItem) => {
      const data = docItem.data() as Partial<AdminExpense>;

      return {
        id: docItem.id,
        fecha: normalizeText(data.fecha),
        concepto: normalizeText(data.concepto) || "Gasto",
        categoria: normalizeText(data.categoria) || "General",
        monto: normalizeCurrencyAmount(data.monto),
      };
    })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const metricas = gastos.reduce<AdminExpensesMetrics>(
    (acc, gasto) => {
      acc.total += gasto.monto;

      if (gasto.fecha.startsWith(currentMonthPrefix)) {
        acc.mesActual += gasto.monto;
      }

      return acc;
    },
    { total: 0, mesActual: 0 }
  );

  return {
    gastos,
    metricas,
  };
}

export async function createExpense(input: CreateExpenseInput): Promise<void> {
  const ref = collection(db, "negocios", input.negocioId, "gastos");

  await addDoc(ref, {
    fecha: input.fecha.trim(),
    concepto: input.concepto.trim(),
    categoria: input.categoria.trim() || "General",
    monto: Number(input.monto),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteExpense(
  negocioId: string,
  expenseId: string
): Promise<void> {
  const expenseRef = doc(db, "negocios", negocioId, "gastos", expenseId);
  await deleteDoc(expenseRef);
}

export type CreateBookingReservationInput = {
  negocioId: string;
  servicioId: string;
  servicioNombre: string;
  precioEstimado?: number;
  duracionMin?: number;
  intervaloMin?: number;
  staffId?: string;
  staffNombre?: string;
  branchId?: string;
  branchNombre?: string;
  branchDireccion?: string;
  fecha: string;
  horario: string;
  nombre: string;
  telefono: string;
  observacion?: string;
  origen?: string;
};

export type CreateBookingReservationResult = {
  id: string;
};

export type BookingReservationStatus =
  | "pendiente"
  | "confirmado"
  | "cancelado";

export type ExistingBookingReservation = {
  id: string;
  fecha: string;
  horario: string;
  duracionMin: number;
  staffId: string;
  branchId: string;
  estado: BookingReservationStatus | string;
};

export type AdminBookingReservation = {
  id: string;
  servicioId: string;
  servicioNombre: string;
  precioEstimado: number;
  duracionMin: number;
  staffId: string;
  staffNombre: string;
  branchId: string;
  branchNombre: string;
  branchDireccion: string;
  fecha: string;
  horario: string;
  fechaHora: string;
  nombre: string;
  telefono: string;
  telefonoNormalizado: string;
  observacion: string;
  estado: BookingReservationStatus | string;
  origen: string;
  cancelledAt?: string;
};

export type AdminBookingMetrics = {
  total: number;
  pendientes: number;
  confirmados: number;
  cancelados: number;
  ingresosEstimados: number;
};

export type AdminBookingDashboardData = {
  reservas: AdminBookingReservation[];
  metricas: AdminBookingMetrics;
};

export type CancelBookingReservationInput = {
  negocioId: string;
  reservationId: string;
};

export type AdminClientStatus = "Activo" | "Nuevo";

export type AdminClientItem = {
  id: string;
  nombre: string;
  telefono: string;
  ultimaVisita: string;
  turnos: number;
  estado: AdminClientStatus;
  observaciones: string;
};

export type AdminClientsMetrics = {
  total: number;
  activos: number;
  nuevos: number;
};

export type AdminClientsData = {
  clientes: AdminClientItem[];
  metricas: AdminClientsMetrics;
};

export type AdminAppointmentStatusLabel =
  | "Pendiente"
  | "Confirmado"
  | "Cancelado";

export type AdminAppointmentItem = {
  id: string;
  fecha: string;
  fechaHora: string;
  hora: string;
  cliente: string;
  servicio: string;
  duracionMin: number;
  precioEstimado: number;
  profesional: string;
  sucursal: string;
  direccionSucursal: string;
  estado: BookingReservationStatus | string;
  estadoLabel: AdminAppointmentStatusLabel | string;
  telefono: string;
  telefonoNormalizado: string;
  observacion: string;
};

export type AdminAppointmentsMetrics = {
  total: number;
  pendientes: number;
  confirmados: number;
  cancelados: number;
};

export type AdminAppointmentsData = {
  turnos: AdminAppointmentItem[];
  metricas: AdminAppointmentsMetrics;
};

type AdminClientAccumulator = {
  id: string;
  nombre: string;
  telefono: string;
  ultimaVisita: string;
  ultimaFechaHora: string;
  turnos: number;
  observaciones: string;
};

function buildReservationDocId(
  fecha: string,
  horario: string,
  staffId?: string,
  branchId?: string
) {
  return `${fecha}__${buildBranchSlotKey(branchId)}__${buildStaffSlotKey(staffId)}__${horario.replace(":", "-")}`;
}

function parseHourFromReservationDocId(reservationId: string) {
  const parts = reservationId.split("__");
  const rawHour = parts.at(-1);
  return rawHour ? rawHour.replace("-", ":") : "";
}

function buildStaffSlotKey(staffId?: string) {
  const normalizedStaffId = normalizeText(staffId);

  if (!normalizedStaffId) {
    return "general";
  }

  return `staff-${normalizedStaffId.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}

function buildBranchSlotKey(branchId?: string) {
  const normalizedBranchId = normalizeText(branchId);

  if (!normalizedBranchId) {
    return "branch-general";
  }

  return `branch-${normalizedBranchId.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}

function buildOccupiedSlotDocId(
  fecha: string,
  horario: string,
  staffId?: string,
  branchId?: string
) {
  return `${fecha}__${buildBranchSlotKey(branchId)}__${buildStaffSlotKey(staffId)}__${horario.replace(":", "-")}`;
}

function hourToMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return Number.NaN;
  }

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

function buildOccupiedSlotHours(
  horario: string,
  duracionMin?: number,
  intervaloMin?: number
) {
  const startMinutes = hourToMinutes(horario);

  if (!Number.isFinite(startMinutes)) {
    return [];
  }

  const safeDuration = Math.max(1, normalizeNumber(duracionMin, 30));
  const safeInterval = Math.max(1, normalizeNumber(intervaloMin, 30));
  const hours: string[] = [];

  for (let offset = 0; offset < safeDuration; offset += safeInterval) {
    hours.push(minutesToHour(startMinutes + offset));
  }

  return hours;
}

function buildReservationDateTimeValue(fecha: string, horario: string) {
  return `${fecha}T${horario}:00`;
}

function normalizeReservationDateTime(
  fecha?: string,
  horario?: string,
  fechaHora?: string
) {
  if (typeof fechaHora === "string" && fechaHora.length > 0) {
    return fechaHora;
  }

  if (typeof fecha === "string" && typeof horario === "string") {
    return buildReservationDateTimeValue(fecha, horario);
  }

  return "";
}

function formatClientVisitDate(fecha: string) {
  if (!fecha) {
    return "-";
  }

  const [year, month, day] = fecha.split("-");

  if (!year || !month || !day) {
    return fecha;
  }

  return `${day}/${month}/${year}`;
}

function formatAppointmentStatusLabel(
  estado: BookingReservationStatus | string
): AdminAppointmentStatusLabel {
  if (estado === "confirmado") {
    return "Confirmado";
  }

  if (estado === "cancelado") {
    return "Cancelado";
  }

  return "Pendiente";
}

export async function createBookingReservation(
  input: CreateBookingReservationInput
): Promise<CreateBookingReservationResult> {
  const nombre = input.nombre.trim();
  const telefono = input.telefono.trim();
  const telefonoNormalizado = normalizeComparablePhone(telefono);

  if (!nombre) {
    throw new Error("BOOKING_NAME_REQUIRED");
  }

  if (!isClearlyValidPhone(telefono)) {
    throw new Error("BOOKING_PHONE_REQUIRED");
  }

  const staffId = input.staffId?.trim() ?? "";
  const staffNombre = input.staffNombre?.trim() ?? "";
  const branchId = input.branchId?.trim() ?? "";
  const branchNombre = input.branchNombre?.trim() ?? "";
  const branchDireccion = input.branchDireccion?.trim() ?? "";
  const [activeBranches, activeStaff, activeServices] = await Promise.all([
    getBookingBranches(input.negocioId),
    getBookingStaff(input.negocioId),
    getBookingServices(input.negocioId),
  ]);
  const selectedService = activeServices.find(
    (service) => service.id === input.servicioId.trim()
  );

  if (!selectedService) {
    throw new Error("BOOKING_SERVICE_INVALID");
  }

  if (activeBranches.length > 0) {
    if (!branchId) {
      throw new Error("BOOKING_BRANCH_REQUIRED");
    }

    const branchExists = activeBranches.some((branch) => branch.id === branchId);

    if (!branchExists) {
      throw new Error("BOOKING_BRANCH_INVALID");
    }
  }

  const eligibleStaff =
    activeBranches.length > 0 && branchId
      ? activeStaff.filter((person) => person.branchIds.includes(branchId))
      : activeStaff;

  if (eligibleStaff.length > 0 && !staffId) {
    throw new Error("BOOKING_STAFF_REQUIRED");
  }

  if (staffId) {
    const staffExists = eligibleStaff.some((person) => person.id === staffId);

    if (!staffExists) {
      throw new Error("BOOKING_STAFF_INVALID_FOR_BRANCH");
    }
  }

  const reservationId = buildReservationDocId(
    input.fecha,
    input.horario,
    staffId,
    branchId
  );
  const legacyReservationId = `${input.fecha}__${input.horario.replace(":", "-")}`;
  const duracionMin = Math.max(
    1,
    normalizeNumber(selectedService.duracionMin, input.duracionMin ?? 30)
  );
  const intervaloMin = Math.max(1, normalizeNumber(input.intervaloMin, 30));
  const occupiedSlotHours = buildOccupiedSlotHours(
    input.horario,
    duracionMin,
    intervaloMin
  );
  const reservationRef = doc(
    db,
    "negocios",
    input.negocioId,
    "reservas",
    reservationId
  );
  const occupiedSlotRefs = occupiedSlotHours.map((slotHour) =>
    doc(
      db,
      "negocios",
      input.negocioId,
      "horariosOcupados",
      buildOccupiedSlotDocId(input.fecha, slotHour, staffId, branchId)
    )
  );
  const legacyOccupiedSlotRef = doc(
    db,
    "negocios",
    input.negocioId,
    "horariosOcupados",
    legacyReservationId
  );

  await runTransaction(db, async (transaction) => {
    const legacyOccupiedSlotSnap = await transaction.get(legacyOccupiedSlotRef);

    if (legacyOccupiedSlotSnap.exists()) {
      throw new Error("BOOKING_SLOT_ALREADY_TAKEN");
    }

    const occupiedSlotSnaps = await Promise.all(
      occupiedSlotRefs.map((slotRef) => transaction.get(slotRef))
    );

    if (occupiedSlotSnaps.some((slotSnap) => slotSnap.exists())) {
      throw new Error("BOOKING_SLOT_ALREADY_TAKEN");
    }

    occupiedSlotHours.forEach((slotHour, index) => {
      transaction.set(occupiedSlotRefs[index], {
        fecha: input.fecha,
        horario: slotHour,
        horarioInicio: input.horario,
        fechaHora: buildReservationDateTimeValue(input.fecha, slotHour),
        reservaId: reservationId,
        staffId,
        staffNombre,
        branchId,
        branchNombre,
        branchDireccion,
        duracionMin,
        intervaloMin,
        createdAt: serverTimestamp(),
      });
    });

    transaction.set(reservationRef, {
      servicioId: input.servicioId,
      servicioNombre: selectedService.nombre || input.servicioNombre,
      precioEstimado: normalizeCurrencyAmount(selectedService.precio),
      duracionMin,
      intervaloMin,
      staffId,
      staffNombre,
      branchId,
      branchNombre,
      branchDireccion,
      fecha: input.fecha,
      horario: input.horario,
      fechaHora: buildReservationDateTimeValue(input.fecha, input.horario),
      nombre,
      telefono,
      telefonoNormalizado,
      observacion: input.observacion?.trim() ?? "",
      estado: "confirmado",
      origen: input.origen?.trim() || "web",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  return {
    id: reservationId,
  };
}

export async function cancelBookingReservation(
  input: CancelBookingReservationInput
): Promise<void> {
  const reservationRef = doc(
    db,
    "negocios",
    input.negocioId,
    "reservas",
    input.reservationId
  );
  const occupiedSlotRef = doc(
    db,
    "negocios",
    input.negocioId,
    "horariosOcupados",
    input.reservationId
  );

  await runTransaction(db, async (transaction) => {
    const reservationSnap = await transaction.get(reservationRef);
    const reservationData = reservationSnap.exists()
      ? (reservationSnap.data() as Partial<AdminBookingReservation>)
      : {};
    const fecha = normalizeText(reservationData.fecha);
    const horario = normalizeText(reservationData.horario);
    const staffId = normalizeText(reservationData.staffId);
    const branchId = normalizeText(
      (reservationData as { branchId?: unknown }).branchId
    );
    const duracionMin = normalizeNumber(reservationData.duracionMin, 30);
    const intervaloMin = normalizeNumber(
      (reservationData as { intervaloMin?: unknown }).intervaloMin,
      30
    );
    const occupiedSlotHours = buildOccupiedSlotHours(
      horario,
      duracionMin,
      intervaloMin
    );

    transaction.update(reservationRef, {
      estado: "cancelado",
      cancelledAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    transaction.delete(occupiedSlotRef);

    if (fecha) {
      occupiedSlotHours.forEach((slotHour) => {
        transaction.delete(
          doc(
            db,
            "negocios",
            input.negocioId,
            "horariosOcupados",
            buildOccupiedSlotDocId(fecha, slotHour, staffId, branchId)
          )
        );
      });
    }
  });
  clearPublicBusinessCache(input.negocioId);
}

export async function getExistingReservationsByDate(
  negocioId: string,
  fecha: string
): Promise<ExistingBookingReservation[]> {
  const ref = collection(db, "negocios", negocioId, "reservas");
  const reservationsQuery = query(ref, where("fecha", "==", fecha));
  const snapshot = await getDocs(reservationsQuery);

  return snapshot.docs
    .map((item) => {
      const data = item.data() as Omit<ExistingBookingReservation, "id">;

      return {
        id: item.id,
        fecha: data.fecha,
        horario: data.horario,
        duracionMin: normalizeNumber(
          (data as { duracionMin?: unknown }).duracionMin,
          30
        ),
        staffId: normalizeText((data as { staffId?: unknown }).staffId),
        branchId: normalizeText((data as { branchId?: unknown }).branchId),
        estado: data.estado,
      };
    })
    .filter((item) => item.estado !== "cancelado");
}

export async function getReservedBookingSlotsByDate(
  negocioId: string,
  fecha: string,
  options: {
    staffId?: string;
    branchId?: string;
  } = {}
): Promise<string[]> {
  const ref = collection(db, "negocios", negocioId, "horariosOcupados");
  const occupiedSlotsQuery = query(ref, where("fecha", "==", fecha));
  const snapshot = await getDocs(occupiedSlotsQuery);
  const selectedStaffId = normalizeText(options.staffId);
  const selectedBranchId = normalizeText(options.branchId);

  return Array.from(
    new Set(
      snapshot.docs
        .filter((item) => {
          const data = item.data() as { staffId?: unknown; branchId?: unknown };
          const occupiedStaffId = normalizeText(data.staffId);
          const occupiedBranchId = normalizeText(data.branchId);

          const matchesBranch =
            !selectedBranchId ||
            !occupiedBranchId ||
            occupiedBranchId === selectedBranchId;
          const matchesStaff =
            !selectedStaffId ||
            !occupiedStaffId ||
            occupiedStaffId === selectedStaffId;

          return matchesBranch && matchesStaff;
        })
        .map((item) => {
          const data = item.data() as { horario?: unknown };
          return typeof data.horario === "string"
            ? data.horario
            : parseHourFromReservationDocId(item.id);
        })
        .filter((horario) => typeof horario === "string" && horario.length > 0)
    )
  ).sort();
}

export async function getAdminBookingReservations(
  negocioId: string
): Promise<AdminBookingReservation[]> {
  const ref = collection(db, "negocios", negocioId, "reservas");
  const snapshot = await getDocs(ref);

  return snapshot.docs
    .map((item) => {
      const data = item.data() as Partial<AdminBookingReservation>;

      return {
        id: item.id,
        servicioId: typeof data.servicioId === "string" ? data.servicioId : "",
        servicioNombre:
          typeof data.servicioNombre === "string" ? data.servicioNombre : "",
        precioEstimado: normalizeCurrencyAmount(data.precioEstimado),
        duracionMin: normalizeNumber(data.duracionMin, 30),
        staffId: typeof data.staffId === "string" ? data.staffId : "",
        staffNombre:
          typeof data.staffNombre === "string" ? data.staffNombre : "",
        branchId: typeof data.branchId === "string" ? data.branchId : "",
        branchNombre:
          typeof data.branchNombre === "string" ? data.branchNombre : "",
        branchDireccion:
          typeof data.branchDireccion === "string" ? data.branchDireccion : "",
        fecha: typeof data.fecha === "string" ? data.fecha : "",
        horario: typeof data.horario === "string" ? data.horario : "",
        fechaHora: normalizeReservationDateTime(
          typeof data.fecha === "string" ? data.fecha : "",
          typeof data.horario === "string" ? data.horario : "",
          typeof data.fechaHora === "string" ? data.fechaHora : ""
        ),
        nombre: typeof data.nombre === "string" ? data.nombre : "",
        telefono: typeof data.telefono === "string" ? data.telefono : "",
        telefonoNormalizado:
          typeof data.telefonoNormalizado === "string"
            ? data.telefonoNormalizado
            : normalizeComparablePhone(data.telefono),
        observacion:
          typeof data.observacion === "string" ? data.observacion : "",
        estado: typeof data.estado === "string" ? data.estado : "pendiente",
        origen: typeof data.origen === "string" ? data.origen : "web",
        cancelledAt:
          typeof data.cancelledAt === "string" ? data.cancelledAt : "",
      };
    })
    .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora));
}

export function buildAdminBookingMetrics(
  reservas: AdminBookingReservation[]
): AdminBookingMetrics {
  return reservas.reduce<AdminBookingMetrics>(
    (acc, reserva) => {
      acc.total += 1;

      if (reserva.estado === "pendiente") {
        acc.pendientes += 1;
      }

      if (reserva.estado === "confirmado") {
        acc.confirmados += 1;
        acc.ingresosEstimados += normalizeCurrencyAmount(
          reserva.precioEstimado
        );
      }

      if (reserva.estado === "cancelado") {
        acc.cancelados += 1;
      }

      return acc;
    },
    {
      total: 0,
      pendientes: 0,
      confirmados: 0,
      cancelados: 0,
      ingresosEstimados: 0,
    }
  );
}

export async function getAdminBookingDashboardData(
  negocioId: string
): Promise<AdminBookingDashboardData> {
  const reservas = await getAdminBookingReservations(negocioId);
  const metricas = buildAdminBookingMetrics(reservas);

  return {
    reservas,
    metricas,
  };
}

export function buildAdminClientsData(
  reservas: AdminBookingReservation[]
): AdminClientsData {
  const clientsMap = new Map<string, AdminClientAccumulator>();

  reservas.forEach((reserva) => {
    const telefono =
      reserva.telefonoNormalizado || normalizeComparablePhone(reserva.telefono);

    if (!telefono) {
      return;
    }

    const fechaHora =
      reserva.fechaHora ||
      normalizeReservationDateTime(reserva.fecha, reserva.horario);
    const observacion = reserva.observacion.trim();
    const nombre = reserva.nombre.trim() || "Sin nombre";

    const existingClient = clientsMap.get(telefono);

    if (!existingClient) {
      clientsMap.set(telefono, {
        id: telefono,
        nombre,
        telefono: reserva.telefono || telefono,
        ultimaVisita: reserva.fecha,
        ultimaFechaHora: fechaHora,
        turnos: 1,
        observaciones: observacion,
      });

      return;
    }

    existingClient.turnos += 1;

    if (fechaHora > existingClient.ultimaFechaHora) {
      existingClient.nombre = nombre;
      existingClient.ultimaVisita = reserva.fecha;
      existingClient.ultimaFechaHora = fechaHora;
    }

    if (observacion && !existingClient.observaciones) {
      existingClient.observaciones = observacion;
    }
  });

  const clientes: AdminClientItem[] = Array.from(clientsMap.values())
    .map((cliente) => {
      const estado: AdminClientStatus =
        cliente.turnos > 1 ? "Activo" : "Nuevo";

      return {
        id: cliente.id,
        nombre: cliente.nombre,
        telefono: cliente.telefono,
        ultimaVisita: formatClientVisitDate(cliente.ultimaVisita),
        turnos: cliente.turnos,
        estado,
        observaciones: cliente.observaciones,
      };
    })
    .sort((a, b) => b.turnos - a.turnos);

  const metricas = clientes.reduce<AdminClientsMetrics>(
    (acc, cliente) => {
      acc.total += 1;

      if (cliente.estado === "Activo") {
        acc.activos += 1;
      }

      if (cliente.estado === "Nuevo") {
        acc.nuevos += 1;
      }

      return acc;
    },
    {
      total: 0,
      activos: 0,
      nuevos: 0,
    }
  );

  return {
    clientes,
    metricas,
  };
}

export async function getAdminClientsData(
  negocioId: string
): Promise<AdminClientsData> {
  const reservas = await getAdminBookingReservations(negocioId);

  return buildAdminClientsData(reservas);
}

export function buildAdminAppointmentsData(
  reservas: AdminBookingReservation[]
): AdminAppointmentsData {
  const turnos: AdminAppointmentItem[] = [...reservas]
    .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora))
    .map((reserva) => ({
      id: reserva.id,
      fecha: reserva.fecha,
      fechaHora: reserva.fechaHora,
      hora: reserva.horario,
      cliente: reserva.nombre || "Sin nombre",
      servicio: reserva.servicioNombre || "Servicio",
      duracionMin: normalizeNumber(reserva.duracionMin, 30),
      precioEstimado: normalizeCurrencyAmount(reserva.precioEstimado),
      profesional: reserva.staffNombre || "Sin asignar",
      sucursal: reserva.branchNombre || "Sin sucursal",
      direccionSucursal: reserva.branchDireccion || "",
      estado: reserva.estado,
      estadoLabel: formatAppointmentStatusLabel(reserva.estado),
      telefono: reserva.telefono || "",
      telefonoNormalizado:
        reserva.telefonoNormalizado || normalizeComparablePhone(reserva.telefono),
      observacion: reserva.observacion || "",
    }));

  const metricas = turnos.reduce<AdminAppointmentsMetrics>(
    (acc, turno) => {
      acc.total += 1;

      if (turno.estado === "confirmado") {
        acc.confirmados += 1;
      }

      if (turno.estado === "cancelado") {
        acc.cancelados += 1;
      }

      if (turno.estado === "pendiente") {
        acc.pendientes += 1;
      }

      return acc;
    },
    {
      total: 0,
      pendientes: 0,
      confirmados: 0,
      cancelados: 0,
    }
  );

  return {
    turnos,
    metricas,
  };
}

export async function getAdminAppointmentsData(
  negocioId: string
): Promise<AdminAppointmentsData> {
  const reservas = await getAdminBookingReservations(negocioId);

  return buildAdminAppointmentsData(reservas);
}
