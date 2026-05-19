import "server-only";

import { getAdminDb } from "@/lib/firebase/admin";
import type {
  BusinessBookingConfig,
  BusinessGeneralConfig,
  BusinessProfile,
} from "@/lib/firebase/booking";
import type { BookingBranch, BookingService, BookingStaff } from "@/types/booking";

export type PublicLandingInitialData = {
  config: BusinessGeneralConfig;
  services: BookingService[];
};

export type PublicBookingInitialData = {
  profile: BusinessProfile | null;
  services: BookingService[];
  staff: BookingStaff[];
  branches: BookingBranch[];
  config: BusinessBookingConfig | null;
};

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeTextList(value: unknown) {
  return Array.isArray(value)
    ? value.map((item) => normalizeText(item)).filter(Boolean)
    : [];
}

function normalizeNumber(value: unknown, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeStatus(value: unknown) {
  return value === "suspendido" ? "suspendido" : "activo";
}

function emptyWeeklyHours() {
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

function normalizeWeeklyHours(value: unknown): BusinessBookingConfig["horarios"] {
  if (!value || typeof value !== "object") {
    return emptyWeeklyHours();
  }

  const raw = value as Record<string, unknown>;

  return {
    domingo: Array.isArray(raw.domingo) ? raw.domingo.filter(Boolean) : [],
    lunes: Array.isArray(raw.lunes) ? raw.lunes.filter(Boolean) : [],
    martes: Array.isArray(raw.martes) ? raw.martes.filter(Boolean) : [],
    miercoles: Array.isArray(raw.miercoles) ? raw.miercoles.filter(Boolean) : [],
    jueves: Array.isArray(raw.jueves) ? raw.jueves.filter(Boolean) : [],
    viernes: Array.isArray(raw.viernes) ? raw.viernes.filter(Boolean) : [],
    sabado: Array.isArray(raw.sabado) ? raw.sabado.filter(Boolean) : [],
  };
}

function mapProfile(id: string, data: Record<string, unknown>): BusinessProfile {
  const estado = normalizeStatus(data.estado);

  return {
    id,
    slug: normalizeText(data.slug) || id,
    nombre: normalizeText(data.nombre),
    ownerNombre: normalizeText(data.ownerNombre),
    ownerTelefono: normalizeText(data.ownerTelefono),
    ownerEmail: normalizeText(data.ownerEmail),
    estado,
    plan: "basico",
    activo: typeof data.activo === "boolean" ? data.activo : estado === "activo",
  };
}

function mapBookingConfig(data: Record<string, unknown>): BusinessBookingConfig {
  return {
    timezone: normalizeText(data.timezone) || "America/Argentina/Tucuman",
    anticipacionMinHoras: normalizeNumber(data.anticipacionMinHoras, 0),
    diasMaxReserva: normalizeNumber(data.diasMaxReserva, 30),
    intervaloMin: normalizeNumber(data.intervaloMin, 30),
    horarios: normalizeWeeklyHours(data.horarios),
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
  };
}

function mapGeneralConfig(data: Record<string, unknown>): BusinessGeneralConfig {
  const config = mapBookingConfig(data);

  return {
    nombreNegocio: config.nombreNegocio || "",
    whatsapp: config.whatsapp || "",
    direccion: config.direccion || "",
    logoUrl: config.logoUrl || "",
    faviconUrl: config.faviconUrl || "",
    colorPrimario: config.colorPrimario || "#22c55e",
    colorSecundario: config.colorSecundario || "#ef4444",
    reservaTema: config.reservaTema === "claro" ? "claro" : "oscuro",
    heroEtiqueta: config.heroEtiqueta || "",
    heroTitulo: config.heroTitulo || "",
    heroSubtitulo: config.heroSubtitulo || "",
    ctaPrincipalTexto: config.ctaPrincipalTexto || "",
    ctaSecundarioTexto: config.ctaSecundarioTexto || "",
    reservaTitulo: config.reservaTitulo || "",
    reservaSubtitulo: config.reservaSubtitulo || "",
    sobreTitulo: config.sobreTitulo || "",
    sobreTexto: config.sobreTexto || "",
    queHacemosTitulo: config.queHacemosTitulo || "",
    queHacemosTexto: config.queHacemosTexto || "",
    beneficios: config.beneficios || [],
    beneficio1Titulo: config.beneficio1Titulo || "",
    beneficio1Texto: config.beneficio1Texto || "",
    beneficio2Titulo: config.beneficio2Titulo || "",
    beneficio2Texto: config.beneficio2Texto || "",
    beneficio3Titulo: config.beneficio3Titulo || "",
    beneficio3Texto: config.beneficio3Texto || "",
    zonaAtencion: config.zonaAtencion || "",
    instagram: config.instagram || "",
    facebook: config.facebook || "",
    tiktok: config.tiktok || "",
    sitioWeb: config.sitioWeb || "",
    heroImageUrl: config.heroImageUrl || "",
    galeriaImageUrl1: config.galeriaImageUrl1 || "",
    galeriaImageUrl2: config.galeriaImageUrl2 || "",
    seccion5ImageUrl: config.seccion5ImageUrl || "",
    seccion7ImageUrl: config.seccion7ImageUrl || "",
    mapaEmbedUrl: config.mapaEmbedUrl || "",
    mapaLinkUrl: config.mapaLinkUrl || "",
    seoTitulo: config.seoTitulo || "",
    seoDescripcion: config.seoDescripcion || "",
    footerTexto: config.footerTexto || "",
    landingSubtituloMarca: config.landingSubtituloMarca || "",
    navServiciosTexto: config.navServiciosTexto || "",
    navBeneficiosTexto: config.navBeneficiosTexto || "",
    navPaquetesTexto: config.navPaquetesTexto || "",
    navContactoTexto: config.navContactoTexto || "",
    heroCardEtiqueta: config.heroCardEtiqueta || "",
    heroCardTitulo: config.heroCardTitulo || "",
    heroCardTexto: config.heroCardTexto || "",
    serviciosEtiqueta: config.serviciosEtiqueta || "",
    beneficiosEtiqueta: config.beneficiosEtiqueta || "",
    beneficiosTitulo: config.beneficiosTitulo || "",
    beneficioDetalleTexto: config.beneficioDetalleTexto || "",
    paquetesEtiqueta: config.paquetesEtiqueta || "",
    menuEtiqueta: config.menuEtiqueta || "",
    menuTitulo: config.menuTitulo || "",
    finalCtaEtiqueta: config.finalCtaEtiqueta || "",
    contactoTitulo: config.contactoTitulo || "",
    linksTitulo: config.linksTitulo || "",
    mapaTexto: config.mapaTexto || "",
    footerLegalTexto: config.footerLegalTexto || "",
    desarrolladorTexto: config.desarrolladorTexto || "",
    desarrolladorCtaTexto: config.desarrolladorCtaTexto || "",
    stat1Valor: config.stat1Valor || "",
    stat1Texto: config.stat1Texto || "",
    stat2Valor: config.stat2Valor || "",
    stat2Texto: config.stat2Texto || "",
    paquetesTitulo: config.paquetesTitulo || "",
    paquete1Nombre: config.paquete1Nombre || "",
    paquete1Texto: config.paquete1Texto || "",
    paquete2Nombre: config.paquete2Nombre || "",
    paquete2Texto: config.paquete2Texto || "",
    paquete3Nombre: config.paquete3Nombre || "",
    paquete3Texto: config.paquete3Texto || "",
    paquete1Feature1: config.paquete1Feature1 || "",
    paquete1Feature2: config.paquete1Feature2 || "",
    paquete1Feature3: config.paquete1Feature3 || "",
    paquete2Feature1: config.paquete2Feature1 || "",
    paquete2Feature2: config.paquete2Feature2 || "",
    paquete2Feature3: config.paquete2Feature3 || "",
    paquete3Feature1: config.paquete3Feature1 || "",
    paquete3Feature2: config.paquete3Feature2 || "",
    paquete3Feature3: config.paquete3Feature3 || "",
    experiencia1Titulo: config.experiencia1Titulo || "",
    experiencia1Texto: config.experiencia1Texto || "",
    experiencia1Visible: config.experiencia1Visible !== false,
    experiencia2Titulo: config.experiencia2Titulo || "",
    experiencia2Texto: config.experiencia2Texto || "",
    experiencia2Visible: config.experiencia2Visible !== false,
    experiencia3Titulo: config.experiencia3Titulo || "",
    experiencia3Texto: config.experiencia3Texto || "",
    experiencia3Visible: config.experiencia3Visible !== false,
    faqEtiqueta: config.faqEtiqueta || "",
    faqTitulo: config.faqTitulo || "",
    faq1Pregunta: config.faq1Pregunta || "",
    faq1Respuesta: config.faq1Respuesta || "",
    faq2Pregunta: config.faq2Pregunta || "",
    faq2Respuesta: config.faq2Respuesta || "",
    faq3Pregunta: config.faq3Pregunta || "",
    faq3Respuesta: config.faq3Respuesta || "",
    finalCtaTitulo: config.finalCtaTitulo || "",
    finalCtaTexto: config.finalCtaTexto || "",
    intervaloMin: config.intervaloMin,
    anticipacionMinHoras: config.anticipacionMinHoras,
    diasMaxReserva: config.diasMaxReserva,
  };
}

function mapService(id: string, data: Record<string, unknown>): BookingService {
  return {
    id,
    nombre: normalizeText(data.nombre) || "Servicio",
    duracionMin: normalizeNumber(data.duracionMin, 30),
    precio: normalizeNumber(data.precio, 0),
    activo: data.activo === true,
    orden: normalizeNumber(data.orden, 999),
  };
}

function mapStaff(id: string, data: Record<string, unknown>): BookingStaff {
  return {
    id,
    nombre: normalizeText(data.nombre) || "Profesional",
    rol: normalizeText(data.rol),
    branchIds: normalizeTextList(data.branchIds),
    activo: data.activo !== false,
    orden: normalizeNumber(data.orden, 999),
  };
}

function mapBranch(id: string, data: Record<string, unknown>): BookingBranch {
  return {
    id,
    nombre: normalizeText(data.nombre) || "Sucursal",
    direccion: normalizeText(data.direccion),
    activo: data.activo !== false,
    orden: normalizeNumber(data.orden, 999),
  };
}

export async function getPublicLandingInitialData(
  negocioId: string
): Promise<PublicLandingInitialData | undefined> {
  try {
    const db = getAdminDb();
    const [configSnap, servicesSnap] = await Promise.all([
      db.collection("negocios").doc(negocioId).collection("configuracion").doc("general").get(),
      db.collection("negocios").doc(negocioId).collection("servicios").get(),
    ]);

    return {
      config: mapGeneralConfig(configSnap.exists ? configSnap.data() ?? {} : {}),
      services: servicesSnap.docs
        .map((item) => mapService(item.id, item.data()))
        .filter((item) => item.activo)
        .sort((a, b) => a.orden - b.orden),
    };
  } catch (error) {
    console.error("No se pudieron precargar datos publicos de landing:", error);
    return undefined;
  }
}

export async function getPublicBookingInitialData(
  negocioId: string
): Promise<PublicBookingInitialData | undefined> {
  try {
    const db = getAdminDb();
    const businessRef = db.collection("negocios").doc(negocioId);
    const [profileSnap, configSnap, servicesSnap, staffSnap, branchesSnap] =
      await Promise.all([
        businessRef.get(),
        businessRef.collection("configuracion").doc("general").get(),
        businessRef.collection("servicios").get(),
        businessRef.collection("personal").get(),
        businessRef.collection("sucursales").get(),
      ]);

    return {
      profile: profileSnap.exists
        ? mapProfile(profileSnap.id, profileSnap.data() ?? {})
        : null,
      config: configSnap.exists ? mapBookingConfig(configSnap.data() ?? {}) : null,
      services: servicesSnap.docs
        .map((item) => mapService(item.id, item.data()))
        .filter((item) => item.activo)
        .sort((a, b) => a.orden - b.orden),
      staff: staffSnap.docs
        .map((item) => mapStaff(item.id, item.data()))
        .filter((item) => item.activo)
        .sort((a, b) => a.orden - b.orden),
      branches: branchesSnap.docs
        .map((item) => mapBranch(item.id, item.data()))
        .filter((item) => item.activo)
        .sort((a, b) => a.orden - b.orden),
    };
  } catch (error) {
    console.error("No se pudieron precargar datos publicos de reserva:", error);
    return undefined;
  }
}
