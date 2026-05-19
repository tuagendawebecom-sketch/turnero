"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { DEFAULT_BUSINESS_ID } from "@/lib/business/current";
import {
  getBookingServices,
  getBusinessGeneralConfig,
  type BusinessGeneralConfig,
} from "@/lib/firebase/booking";
import {
  getPublicCacheKey,
  readPublicCache,
  writePublicCache,
} from "@/lib/business/public-cache";
import RevealOnScroll from "@/components/shared/RevealOnScroll";
import type { BookingService } from "@/types/booking";

const DEVELOPER_WHATSAPP = "5493814497092";
const LANDING_CACHE_SCOPE = "landing";

type LandingCacheData = {
  config: BusinessGeneralConfig;
  services: BookingService[];
};

type BusinessLandingProps = {
  initialData?: LandingCacheData;
};

const fallbackConfig: BusinessGeneralConfig = {
  nombreNegocio: "TuAgendaWeb",
  whatsapp: "5493814497092",
  direccion: "",
  logoUrl: "",
  faviconUrl: "",
  colorPrimario: "#0f766e",
  colorSecundario: "#f59e0b",
  reservaTema: "claro",
  heroEtiqueta: "Servicios con reserva online",
  heroTitulo: "Una web clara para mostrar tu negocio y recibir turnos",
  heroSubtitulo:
    "Presentá tu propuesta, organizá tus horarios y dejá que tus clientes reserven desde el celular sin mensajes de ida y vuelta.",
  ctaPrincipalTexto: "Reservar turno",
  ctaSecundarioTexto: "Consultar por WhatsApp",
  reservaTitulo: "",
  reservaSubtitulo: "",
  sobreTitulo: "Una experiencia ordenada desde el primer contacto.",
  sobreTexto:
    "TuAgendaWeb ayuda a que cada negocio muestre sus servicios, transmita confianza y reciba reservas de una forma simple.",
  queHacemosTitulo: "Mostrá servicios claros y fáciles de reservar.",
  queHacemosTexto:
    "La landing ordena la información importante para que el cliente entienda la propuesta, compare opciones y avance a la reserva.",
  beneficios: [
    "Atención personalizada",
    "Información clara",
    "Reserva simple",
  ],
  beneficio1Titulo: "Atención personalizada",
  beneficio1Texto:
    "Cada cliente encuentra una propuesta clara antes de comunicarse o reservar.",
  beneficio2Titulo: "Información clara",
  beneficio2Texto:
    "Servicios, horarios, ubicación y contacto quedan reunidos en un solo lugar.",
  beneficio3Titulo: "Reserva simple",
  beneficio3Texto:
    "El cliente elige servicio, profesional, día y horario desde el celular.",
  zonaAtencion: "Servicios profesionales",
  instagram: "",
  facebook: "",
  tiktok: "",
  sitioWeb: "",
  heroImageUrl:
    "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&w=1800&q=90",
  galeriaImageUrl1:
    "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=90",
  galeriaImageUrl2:
    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=90",
  seccion5ImageUrl:
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=90",
  seccion7ImageUrl:
    "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=90",
  mapaEmbedUrl: "",
  mapaLinkUrl: "",
  seoTitulo: "TuAgendaWeb | Turnos online",
  seoDescripcion:
    "Demo comercial de web personalizada con sistema de turnos online.",
  footerTexto:
    "Web comercial con reserva online, contacto directo y una experiencia clara para clientes reales.",
  landingSubtituloMarca: "Web con turnos online",
  navServiciosTexto: "Servicios",
  navBeneficiosTexto: "Beneficios",
  navPaquetesTexto: "Paquetes",
  navContactoTexto: "Contacto",
  heroCardEtiqueta: "Reserva online",
  heroCardTitulo: "Tu próximo turno empieza acá.",
  heroCardTexto: "Elegí servicio, profesional, día y horario en minutos.",
  serviciosEtiqueta: "Servicios",
  beneficiosEtiqueta: "Beneficios",
  beneficiosTitulo: "Confianza antes, durante y después de cada reserva.",
  beneficioDetalleTexto:
    "Una experiencia más clara, humana y consistente en cada atención.",
  paquetesEtiqueta: "Paquetes",
  menuEtiqueta: "Experiencia",
  menuTitulo: "Una presencia digital prolija también comunica profesionalismo.",
  finalCtaEtiqueta: "Próximo paso",
  contactoTitulo: "Contacto",
  linksTitulo: "Links",
  mapaTexto: "Abrir mapa",
  footerLegalTexto: "Atención profesional con agenda online.",
  desarrolladorTexto: "Desarrollado por Miq Web.",
  desarrolladorCtaTexto: "Quiero una web como esta",
  stat1Valor: "10+",
  stat1Texto: "Años de experiencia",
  stat2Valor: "5000+",
  stat2Texto: "Clientes atendidos",
  paquetesTitulo: "Opciones pensadas para distintos tipos de clientes.",
  paquete1Nombre: "Servicio completo",
  paquete1Texto: "Para quienes necesitan una atención integral en una sola visita.",
  paquete2Nombre: "Mantenimiento",
  paquete2Texto: "Ideal para sostener una rutina de cuidado o seguimiento.",
  paquete3Nombre: "Consulta express",
  paquete3Texto: "Una visita puntual para resolver una necesidad concreta.",
  paquete1Feature1: "Landing editable",
  paquete1Feature2: "SEO básico",
  paquete1Feature3: "Datos del negocio",
  paquete2Feature1: "Reserva por servicio",
  paquete2Feature2: "Bloqueo de duplicados",
  paquete2Feature3: "Agenda online",
  paquete3Feature1: "Turnos y clientes",
  paquete3Feature2: "Servicios y personal",
  paquete3Feature3: "Configuración visual",
  experiencia1Titulo: "Presencia cuidada",
  experiencia1Texto:
    "Una web clara ayuda a que el negocio se perciba profesional desde el primer contacto.",
  experiencia1Visible: true,
  experiencia2Titulo: "Detalles visibles",
  experiencia2Texto:
    "Textos, imágenes, servicios y contacto trabajan juntos para reducir dudas antes de reservar.",
  experiencia2Visible: true,
  experiencia3Titulo: "Experiencia consistente",
  experiencia3Texto:
    "El mismo orden se mantiene en la landing, la reserva y el panel administrativo.",
  experiencia3Visible: true,
  faqEtiqueta: "Preguntas frecuentes",
  faqTitulo: "Dudas simples antes de reservar.",
  faq1Pregunta: "¿Cómo se confirma un turno?",
  faq1Respuesta:
    "El cliente elige servicio, día y horario, deja sus datos y el turno queda registrado en el panel.",
  faq2Pregunta: "¿Se puede adaptar a otro rubro?",
  faq2Respuesta:
    "Sí. Textos, imágenes, colores, servicios, personal y datos del negocio se editan desde el admin.",
  faq3Pregunta: "¿Qué pasa si un horario ya está ocupado?",
  faq3Respuesta:
    "El sistema bloquea horarios duplicados para evitar dos reservas en el mismo tramo de agenda.",
  finalCtaTitulo: "De la visita a la reserva en pocos pasos.",
  finalCtaTexto:
    "Permití que tus clientes coordinen su turno con anticipación y sin demoras innecesarias.",
  intervaloMin: 30,
  anticipacionMinHoras: 0,
  diasMaxReserva: 30,
};

const servicePackages = [
  {
    name: "Completo",
    price: "Completo",
    description: "Para quienes necesitan una atencion integral en una sola visita.",
    features: ["Visita completa", "Proceso claro", "Asesoramiento simple"],
  },
  {
    name: "Mantenimiento",
    price: "Constante",
    description: "Ideal para sostener una rutina de cuidado o seguimiento.",
    features: ["Seguimiento", "Detalles cuidados", "Frecuencia simple"],
    highlighted: true,
  },
  {
    name: "Express",
    price: "Enfocado",
    description: "Una visita puntual para resolver una necesidad concreta.",
    features: ["Necesidad puntual", "Reserva rapida", "Resultado claro"],
  },
];

function buildExperienceCards(config: BusinessGeneralConfig) {
  return [
    {
      title: config.experiencia1Titulo || fallbackConfig.experiencia1Titulo,
      text: config.experiencia1Texto || fallbackConfig.experiencia1Texto,
      visible: config.experiencia1Visible,
    },
    {
      title: config.experiencia2Titulo || fallbackConfig.experiencia2Titulo,
      text: config.experiencia2Texto || fallbackConfig.experiencia2Texto,
      visible: config.experiencia2Visible,
    },
    {
      title: config.experiencia3Titulo || fallbackConfig.experiencia3Titulo,
      text: config.experiencia3Texto || fallbackConfig.experiencia3Texto,
      visible: config.experiencia3Visible,
    },
  ].filter((item) => item.visible !== false && item.title.trim());
}

function buildFaqItems(config: BusinessGeneralConfig) {
  return [
    {
      question: config.faq1Pregunta || fallbackConfig.faq1Pregunta,
      answer: config.faq1Respuesta || fallbackConfig.faq1Respuesta,
    },
    {
      question: config.faq2Pregunta || fallbackConfig.faq2Pregunta,
      answer: config.faq2Respuesta || fallbackConfig.faq2Respuesta,
    },
    {
      question: config.faq3Pregunta || fallbackConfig.faq3Pregunta,
      answer: config.faq3Respuesta || fallbackConfig.faq3Respuesta,
    },
  ].filter((item) => item.question.trim() && item.answer.trim());
}

function buildPackageCards(config: BusinessGeneralConfig) {
  return [
    {
      id: "executive",
      name: config.paquete1Nombre || servicePackages[0].name,
      description: config.paquete1Texto || servicePackages[0].description,
      price: servicePackages[0].price,
      features: [
        config.paquete1Feature1 || servicePackages[0].features[0],
        config.paquete1Feature2 || servicePackages[0].features[1],
        config.paquete1Feature3 || servicePackages[0].features[2],
      ].filter(Boolean),
    },
    {
      id: "classic",
      name: config.paquete2Nombre || servicePackages[1].name,
      description: config.paquete2Texto || servicePackages[1].description,
      price: servicePackages[1].price,
      features: [
        config.paquete2Feature1 || servicePackages[1].features[0],
        config.paquete2Feature2 || servicePackages[1].features[1],
        config.paquete2Feature3 || servicePackages[1].features[2],
      ].filter(Boolean),
      highlighted: true,
    },
    {
      id: "express",
      name: config.paquete3Nombre || servicePackages[2].name,
      description: config.paquete3Texto || servicePackages[2].description,
      price: servicePackages[2].price,
      features: [
        config.paquete3Feature1 || servicePackages[2].features[0],
        config.paquete3Feature2 || servicePackages[2].features[1],
        config.paquete3Feature3 || servicePackages[2].features[2],
      ].filter(Boolean),
    },
  ];
}

function buildBenefitCards(config: BusinessGeneralConfig) {
  const legacyBenefits =
    config.beneficios.length > 0 ? config.beneficios : fallbackConfig.beneficios;
  const fallbackDetail =
    config.beneficioDetalleTexto || fallbackConfig.beneficioDetalleTexto;

  return [
    {
      title: config.beneficio1Titulo || legacyBenefits[0] || fallbackConfig.beneficio1Titulo,
      text: config.beneficio1Texto || fallbackDetail,
    },
    {
      title: config.beneficio2Titulo || legacyBenefits[1] || fallbackConfig.beneficio2Titulo,
      text: config.beneficio2Texto || fallbackDetail,
    },
    {
      title: config.beneficio3Titulo || legacyBenefits[2] || fallbackConfig.beneficio3Titulo,
      text: config.beneficio3Texto || fallbackDetail,
    },
  ].filter((benefit) => benefit.title.trim());
}

function normalizeWhatsapp(value: string) {
  return value.replace(/\D/g, "");
}

function buildWhatsappHref(phone: string, message?: string) {
  const normalizedPhone = normalizeWhatsapp(phone);

  if (!normalizedPhone) {
    return "";
  }

  const encodedMessage = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${normalizedPhone}${encodedMessage}`;
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function getServiceSummary(service: BookingService) {
  const parts = [`${service.duracionMin} min`];

  if (typeof service.precio === "number" && service.precio > 0) {
    parts.push(formatPrice(service.precio));
  }

  return parts.join(" · ");
}

function getServiceLandingText(service: BookingService) {
  const summary = getServiceSummary(service);

  return summary
    ? `${summary}. Disponible para reservar online desde la página.`
    : "Disponible para reservar online desde la página.";
}

function ensureUrl(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

function getMapEmbedSrc(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  const srcMatch = trimmed.match(/src=["']([^"']+)["']/i);

  if (srcMatch?.[1]) {
    return srcMatch[1];
  }

  return trimmed;
}

function getInitials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  return words.map((word) => word[0]).join("").toUpperCase() || "M";
}

function getImageSrc(value: string, fallback = "") {
  const trimmed = value.trim();

  if (!trimmed) {
    return fallback;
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

function buildInitialsFavicon(name: string, primaryColor: string) {
  const initials = getInitials(name);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${primaryColor}"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-size="24" font-weight="800" fill="white">${initials}</text></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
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

function updatePublicMetadata(config: BusinessGeneralConfig) {
  if (typeof document === "undefined") {
    return;
  }

  const title =
    config.seoTitulo ||
    `${config.nombreNegocio || fallbackConfig.nombreNegocio} | Reservá tu turno`;
  const description =
    config.seoDescripcion ||
    config.heroSubtitulo ||
    fallbackConfig.seoDescripcion;
  const iconHref =
    getImageSrc(config.faviconUrl) ||
    getImageSrc(config.logoUrl) ||
    buildInitialsFavicon(
      config.nombreNegocio || fallbackConfig.nombreNegocio,
      config.colorPrimario || fallbackConfig.colorPrimario
    );

  document.title = title;

  let descriptionMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]'
  );

  if (!descriptionMeta) {
    descriptionMeta = document.createElement("meta");
    descriptionMeta.name = "description";
    document.head.appendChild(descriptionMeta);
  }

  descriptionMeta.content = description;

  updateFaviconLinks(iconHref);
}

function BrandMark({
  config,
  className,
  fallbackClassName,
  fallbackStyle,
}: {
  config: BusinessGeneralConfig;
  className: string;
  fallbackClassName: string;
  fallbackStyle: CSSProperties;
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoSrc = getImageSrc(config.logoUrl);

  if (logoSrc && !logoFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoSrc}
        alt={`Logo de ${config.nombreNegocio || fallbackConfig.nombreNegocio}`}
        className={className}
        loading="eager"
        onError={() => setLogoFailed(true)}
      />
    );
  }

  return (
    <span className={fallbackClassName} style={fallbackStyle}>
      {getInitials(config.nombreNegocio || fallbackConfig.nombreNegocio)}
    </span>
  );
}

export default function BusinessLanding({ initialData }: BusinessLandingProps) {
  const [config, setConfig] = useState<BusinessGeneralConfig>(
    initialData?.config ? { ...fallbackConfig, ...initialData.config } : fallbackConfig
  );
  const [services, setServices] = useState<BookingService[]>(
    initialData?.services ?? []
  );
  const [loading, setLoading] = useState(!initialData);
  const [loadError, setLoadError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const cacheKey = getPublicCacheKey(DEFAULT_BUSINESS_ID, LANDING_CACHE_SCOPE);
    const cachedData =
      readPublicCache<LandingCacheData>(cacheKey) ?? initialData ?? null;

    if (cachedData) {
      setConfig(cachedData.config);
      setServices(cachedData.services);
      setLoading(false);
      updatePublicMetadata(cachedData.config);
    }

    async function loadLandingData() {
      try {
        if (!cachedData) {
          setLoading(true);
        }
        setLoadError("");
        const [businessConfig, businessServices] = await Promise.all([
          getBusinessGeneralConfig(DEFAULT_BUSINESS_ID),
          getBookingServices(DEFAULT_BUSINESS_ID),
        ]);

        if (cancelled) {
          return;
        }

        const nextConfig = {
          ...fallbackConfig,
          ...businessConfig,
          nombreNegocio: businessConfig.nombreNegocio || fallbackConfig.nombreNegocio,
          heroTitulo: businessConfig.heroTitulo || fallbackConfig.heroTitulo,
          heroSubtitulo:
            businessConfig.heroSubtitulo || fallbackConfig.heroSubtitulo,
          heroEtiqueta: businessConfig.heroEtiqueta || fallbackConfig.heroEtiqueta,
          ctaPrincipalTexto:
            businessConfig.ctaPrincipalTexto ||
            fallbackConfig.ctaPrincipalTexto,
          ctaSecundarioTexto:
            businessConfig.ctaSecundarioTexto ||
            fallbackConfig.ctaSecundarioTexto,
          beneficios:
            businessConfig.beneficios.length > 0
              ? businessConfig.beneficios
              : fallbackConfig.beneficios,
        };

        setConfig(nextConfig);
        setServices(businessServices);
        writePublicCache<LandingCacheData>(cacheKey, {
          config: nextConfig,
          services: businessServices,
        });
      } catch (error) {
        console.error("No se pudo cargar la landing editable:", error);
        if (!cancelled) {
          if (!cachedData) {
            setLoadError(
            "No pudimos cargar la configuración del negocio. Intentá recargar la página."
            );
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadLandingData();

    return () => {
      cancelled = true;
    };
  }, [initialData]);

  useEffect(() => {
    if (!loading && !loadError) {
      updatePublicMetadata(config);
    }
  }, [config, loadError, loading]);

  const whatsappHref = useMemo(() => {
    return buildWhatsappHref(config.whatsapp);
  }, [config.whatsapp]);

  const developerHref = buildWhatsappHref(
    DEVELOPER_WHATSAPP,
    "Hola, vi una página de turnos desarrollada por ustedes y quiero una similar para mi negocio."
  );

  const heroImage = config.heroImageUrl || fallbackConfig.heroImageUrl;
  const galleryImage = config.galeriaImageUrl1 || fallbackConfig.galeriaImageUrl1;
  const secondaryGalleryImage = config.galeriaImageUrl2 || fallbackConfig.galeriaImageUrl2;
  const section5Image = config.seccion5ImageUrl || fallbackConfig.seccion5ImageUrl;
  const section7Image = config.seccion7ImageUrl || fallbackConfig.seccion7ImageUrl;
  const primaryCtaText =
    config.ctaPrincipalTexto || fallbackConfig.ctaPrincipalTexto;
  const secondaryCtaText =
    config.ctaSecundarioTexto || fallbackConfig.ctaSecundarioTexto;
  const brandSubtitle =
    config.landingSubtituloMarca || fallbackConfig.landingSubtituloMarca;
  const primaryColor = config.colorPrimario || fallbackConfig.colorPrimario;
  const secondaryColor =
    config.colorSecundario || fallbackConfig.colorSecundario;
  const landingStyle = {
    "--brand-primary": primaryColor,
    "--brand-secondary": secondaryColor,
  } as CSSProperties;
  const primaryBgStyle = { backgroundColor: primaryColor } as CSSProperties;
  const secondaryAccentStyle = {
    backgroundColor: secondaryColor,
    color: primaryColor,
  } as CSSProperties;
  const primaryTextStyle = { color: primaryColor } as CSSProperties;
  const secondaryTextStyle = { color: secondaryColor } as CSSProperties;
  const primaryBorderStyle = { borderColor: `${primaryColor}24` } as CSSProperties;
  const mapLink = ensureUrl(config.mapaLinkUrl);
  const mapEmbedSrc = getMapEmbedSrc(config.mapaEmbedUrl);
  const socialLinks = [
    config.instagram ? { label: "Instagram", href: config.instagram } : null,
    config.facebook ? { label: "Facebook", href: config.facebook } : null,
    config.tiktok ? { label: "TikTok", href: config.tiktok } : null,
    config.sitioWeb ? { label: "Sitio web", href: config.sitioWeb } : null,
  ].filter(Boolean) as { label: string; href: string }[];
  const navLinks = [
    {
      href: "#services",
      label: config.navServiciosTexto || fallbackConfig.navServiciosTexto,
    },
    {
      href: "#benefits",
      label: config.navBeneficiosTexto || fallbackConfig.navBeneficiosTexto,
    },
    {
      href: "#packages",
      label: config.navPaquetesTexto || fallbackConfig.navPaquetesTexto,
    },
    {
      href: "#contact",
      label: config.navContactoTexto || fallbackConfig.navContactoTexto,
    },
  ];
  const packageCards = buildPackageCards(config);
  const benefitCards = buildBenefitCards(config);
  const experienceCards = buildExperienceCards(config);
  const faqItems = buildFaqItems(config);
  const bookingServices =
    services.length > 0
      ? services.slice(0, 4)
      : [];

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,rgba(210,173,93,0.12),transparent_34%),#0b0b0b] px-4 text-white">
        <div className="w-full max-w-md overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.05] p-6 text-center shadow-2xl shadow-black/30 backdrop-blur">
          <div
            className="mx-auto mb-5 h-12 w-12 animate-pulse rounded-2xl shadow-lg"
            style={secondaryAccentStyle}
          />
          <p className="text-sm font-black uppercase tracking-[0.18em] text-white/45">
            TuAgendaWeb
          </p>
          <h1 className="mt-3 text-2xl font-black">
            Cargando la web del negocio
          </h1>
          <p className="mt-2 text-sm leading-6 text-white/55">
            Estamos preparando la configuración real para mostrar la demo sin datos temporales.
          </p>
          <div className="mt-6 grid gap-2">
            <span className="mx-auto h-2 w-44 animate-pulse rounded-full bg-white/10" />
            <span className="mx-auto h-2 w-32 animate-pulse rounded-full bg-white/10" />
          </div>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0b0b0b] px-4 text-white">
        <div className="w-full max-w-lg rounded-[1.5rem] border border-red-500/20 bg-red-500/10 p-6 text-center">
          <p className="text-sm font-bold text-red-100">{loadError}</p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-full bg-white px-5 py-3 text-sm font-black text-black"
          >
            Reintentar
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      className="min-h-screen overflow-x-clip bg-[#f4f3ee] text-[#101c19]"
      style={landingStyle}
    >
      <section className="bg-[#f4f3ee]">
        <header
          className="sticky top-0 z-40 min-h-[76px] border-b bg-[#f4f3ee]/95 backdrop-blur-xl"
          style={primaryBorderStyle}
        >
          <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-3 px-4 py-4 sm:px-6 md:py-5 lg:px-8">
            <Link href="/" className="flex min-w-0 items-center gap-3">
              <BrandMark
                config={config}
                className="h-11 w-11 rounded-full object-cover ring-1 ring-black/10"
                fallbackClassName="flex h-11 w-11 items-center justify-center rounded-full text-sm font-black"
                fallbackStyle={secondaryAccentStyle}
              />
              <span>
                <span className="block text-lg font-black tracking-tight">
                  {config.nombreNegocio || fallbackConfig.nombreNegocio}
                </span>
                <span className="block text-xs font-medium text-[#52615d]">
                  {brandSubtitle}
                </span>
              </span>
            </Link>

            <nav className="hidden items-center gap-8 text-sm font-semibold text-[#40504c] md:flex">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="transition hover:opacity-70"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-landing-menu"
              onClick={() => setMobileMenuOpen((current) => !current)}
              className="premium-focus inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-white text-[#101c19] shadow-md shadow-black/10 transition hover:-translate-y-0.5 md:hidden"
              style={primaryBorderStyle}
            >
              <span className="sr-only">
                {mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              </span>
              <span className="flex flex-col gap-1.5" aria-hidden="true">
                <span
                  className={`block h-0.5 w-5 rounded-full bg-current transition ${
                    mobileMenuOpen ? "translate-y-2 rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-0.5 w-5 rounded-full bg-current transition ${
                    mobileMenuOpen ? "opacity-0" : ""
                  }`}
                />
                <span
                  className={`block h-0.5 w-5 rounded-full bg-current transition ${
                    mobileMenuOpen ? "-translate-y-2 -rotate-45" : ""
                  }`}
                />
              </span>
            </button>

            <Link
              href="/reservar"
              className="premium-focus premium-interaction hidden rounded-full px-5 py-3 text-sm font-black text-white shadow-lg shadow-black/10 hover:brightness-110 md:inline-flex"
              style={primaryBgStyle}
            >
              {primaryCtaText}
            </Link>
          </div>

          <div
            id="mobile-landing-menu"
            className={`border-t bg-[#f4f3ee] px-4 pb-4 shadow-xl shadow-black/5 transition md:hidden ${
              mobileMenuOpen ? "block" : "hidden"
            }`}
            style={primaryBorderStyle}
          >
            <nav className="mx-auto grid w-full max-w-[1320px] gap-2 pt-3">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="premium-focus rounded-2xl bg-white px-4 py-3 text-sm font-black text-[#101c19] shadow-sm transition active:scale-[0.99]"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/reservar"
                onClick={() => setMobileMenuOpen(false)}
                className="premium-focus mt-1 inline-flex items-center justify-center rounded-2xl px-4 py-4 text-sm font-black text-white shadow-lg shadow-black/10 transition active:scale-[0.99]"
                style={primaryBgStyle}
              >
                {primaryCtaText}
              </Link>
            </nav>
          </div>
        </header>

        <div className="mx-auto grid min-h-[680px] w-full max-w-[1320px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:min-h-[760px] lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <RevealOnScroll
              as="p"
              className="mb-6 inline-flex rounded-full border bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.18em] shadow-sm"
              style={{ ...primaryBorderStyle, ...primaryTextStyle }}
            >
              {config.heroEtiqueta || fallbackConfig.heroEtiqueta}
            </RevealOnScroll>
            <RevealOnScroll
              as="h1"
              delay={90}
              className="max-w-4xl text-balance text-4xl font-black leading-[1.03] tracking-tight sm:text-6xl lg:text-[4.4rem]"
              style={{ fontFamily: "Manrope, Satoshi, Inter, sans-serif" }}
            >
              {config.heroTitulo || fallbackConfig.heroTitulo}
            </RevealOnScroll>
            <RevealOnScroll
              as="p"
              delay={180}
              className="mt-6 max-w-2xl text-base leading-8 text-[#52615d] sm:text-lg"
            >
              {config.heroSubtitulo || fallbackConfig.heroSubtitulo}
            </RevealOnScroll>

            <RevealOnScroll delay={270} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/reservar"
                className="premium-focus premium-interaction inline-flex items-center justify-center rounded-full px-7 py-4 text-sm font-black text-white shadow-xl shadow-black/10 hover:brightness-110"
                style={primaryBgStyle}
              >
                {primaryCtaText}
              </Link>
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="premium-focus premium-interaction inline-flex items-center justify-center rounded-full border bg-white px-7 py-4 text-sm font-black shadow-sm"
                  style={{ ...primaryBorderStyle, ...primaryTextStyle }}
                >
                  {secondaryCtaText}
                </a>
              ) : null}
            </RevealOnScroll>

            <RevealOnScroll delay={360} className="mt-10 grid max-w-xl grid-cols-2 gap-4">
              <div className="rounded-3xl border bg-white p-5 shadow-xl shadow-black/5" style={primaryBorderStyle}>
                <p className="text-3xl font-black" style={primaryTextStyle}>
                  {config.stat1Valor || "10+"}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#52615d]">
                  {config.stat1Texto || fallbackConfig.stat1Texto}
                </p>
              </div>
              <div className="rounded-3xl border bg-white p-5 shadow-xl shadow-black/5" style={primaryBorderStyle}>
                <p className="text-3xl font-black" style={primaryTextStyle}>
                  {config.stat2Valor || "5000+"}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#52615d]">
                  {config.stat2Texto || fallbackConfig.stat2Texto}
                </p>
              </div>
            </RevealOnScroll>
          </div>

          <RevealOnScroll variant="scale-in" delay={180} className="relative lg:col-span-5">
            <div
              className="relative overflow-hidden rounded-[2rem] p-1.5 shadow-2xl shadow-black/20"
              style={primaryBgStyle}
            >
              <div
                className="h-[360px] rounded-[1.6rem] bg-cover bg-center sm:h-[460px] lg:h-[520px]"
                style={{ backgroundImage: `url(${getImageSrc(heroImage)})` }}
              />
              <div
                className="absolute bottom-5 left-5 right-5 rounded-3xl border border-white/15 p-5 text-white shadow-2xl backdrop-blur-xl sm:bottom-8 sm:left-8 sm:right-8"
                style={{ backgroundColor: `${primaryColor}e6` }}
              >
                <p className="text-xs font-black uppercase tracking-[0.18em]" style={secondaryTextStyle}>
                  {config.heroCardEtiqueta || fallbackConfig.heroCardEtiqueta}
                </p>
                <p className="mt-2 text-2xl font-black">
                  {config.heroCardTitulo || fallbackConfig.heroCardTitulo}
                </p>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  {config.heroCardTexto || fallbackConfig.heroCardTexto}
                </p>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <section id="services" className="py-16 text-white sm:py-20 lg:py-28" style={primaryBgStyle}>
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <RevealOnScroll className="lg:col-span-7">
              <p className="text-sm font-black uppercase tracking-[0.18em]" style={secondaryTextStyle}>
                {config.serviciosEtiqueta || fallbackConfig.serviciosEtiqueta}
              </p>
              <h2 className="mt-4 max-w-3xl text-balance text-3xl font-black tracking-tight sm:text-5xl">
              {config.queHacemosTitulo || fallbackConfig.queHacemosTitulo}
              </h2>
            </RevealOnScroll>
            <RevealOnScroll as="p" delay={100} className="text-base leading-7 text-white/65 lg:col-span-5">
              {config.queHacemosTexto ||
                fallbackConfig.queHacemosTexto}
            </RevealOnScroll>
          </div>

          <div className="mt-9 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-5 md:grid-cols-2 lg:grid-cols-4">
            {bookingServices.length === 0 ? (
              <RevealOnScroll className="col-span-2 lg:col-span-4">
                <div className="rounded-[1.25rem] border border-white/10 bg-white/[0.055] p-5 text-sm font-semibold text-white/70 sm:p-6">
                  Todavía no hay servicios cargados. Desde el panel vas a poder
                  crearlos y mostrarlos acá automáticamente.
                  <Link
                    href="/reservar"
                    className="mt-4 inline-flex rounded-full border border-white/15 px-4 py-2 text-xs font-black text-white transition hover:bg-white/10"
                  >
                    Ver experiencia de reserva
                  </Link>
                </div>
              </RevealOnScroll>
            ) : null}
            {bookingServices.map((service, index) => (
              <RevealOnScroll key={service.id} delay={index * 95}>
              <article
                className="premium-interaction group flex min-h-[180px] flex-col rounded-[1.25rem] border border-white/10 bg-white/[0.055] p-4 shadow-black/10 hover:border-white/20 hover:bg-white/[0.09] hover:shadow-2xl sm:min-h-[250px] sm:rounded-[1.5rem] sm:p-6"
              >
                <div
                  className="mb-5 flex h-10 w-10 items-center justify-center rounded-2xl text-base font-black sm:mb-8 sm:h-12 sm:w-12 sm:text-lg"
                  style={secondaryAccentStyle}
                >
                  {index + 1}
                </div>
                <h3 className="text-base font-black leading-tight sm:text-xl">{service.nombre}</h3>
                <p className="mt-3 line-clamp-3 text-xs leading-6 text-white/62 sm:mt-4 sm:text-sm sm:leading-7">
                  {getServiceLandingText(service)}
                </p>
                <Link
                  href="/reservar"
                  className="premium-focus mt-auto inline-flex pt-5 text-xs font-black transition hover:opacity-70 sm:pt-6 sm:text-sm"
                  style={secondaryTextStyle}
                >
                  {primaryCtaText}
                </Link>
              </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <section id="benefits" className="bg-[#f4f3ee] py-20 lg:py-28">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <RevealOnScroll variant="scale-in" className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[2rem] bg-white p-1.5 shadow-2xl shadow-black/10">
              <div
                className="h-[420px] rounded-[1.6rem] bg-cover bg-center sm:h-[520px]"
                style={{ backgroundImage: `url(${getImageSrc(galleryImage)})` }}
              />
              <div
                className="absolute bottom-8 right-8 hidden h-44 w-56 rounded-[1.25rem] border-2 border-white bg-cover bg-center shadow-2xl md:block"
                style={{ backgroundImage: `url(${getImageSrc(secondaryGalleryImage)})` }}
              />
            </div>
          </RevealOnScroll>
          <div className="flex flex-col justify-center lg:col-span-6">
            <RevealOnScroll>
            <p className="text-sm font-black uppercase tracking-[0.18em]" style={primaryTextStyle}>
              {config.beneficiosEtiqueta || fallbackConfig.beneficiosEtiqueta}
            </p>
            <h2 className="mt-4 text-balance text-4xl font-black tracking-tight sm:text-5xl">
              {config.sobreTitulo ||
                config.beneficiosTitulo ||
                fallbackConfig.beneficiosTitulo}
            </h2>
            <p className="mt-5 text-base leading-8 text-[#52615d]">
              {config.sobreTexto || fallbackConfig.sobreTexto}
            </p>
            </RevealOnScroll>

            <div className="mt-8 grid gap-4">
            {benefitCards.map(
                (benefit, index) => (
                  <RevealOnScroll key={benefit.title} delay={index * 90}>
                  <div
                    className="premium-interaction rounded-3xl border bg-white p-5 shadow-sm hover:shadow-xl"
                    style={primaryBorderStyle}
                  >
                    <p className="text-lg font-black" style={primaryTextStyle}>
                      {benefit.title}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[#52615d]">
                      {benefit.text}
                    </p>
                  </div>
                  </RevealOnScroll>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="packages" className="py-20 text-white lg:py-28" style={primaryBgStyle}>
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-black uppercase tracking-[0.18em]" style={secondaryTextStyle}>
              {config.paquetesEtiqueta || fallbackConfig.paquetesEtiqueta}
            </p>
            <h2 className="mt-4 text-balance text-4xl font-black tracking-tight sm:text-5xl">
              {config.paquetesTitulo || fallbackConfig.paquetesTitulo}
            </h2>
          </RevealOnScroll>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {packageCards.map((plan, index) => (
              <RevealOnScroll key={plan.id} delay={index * 100}>
              <article
                className={`premium-interaction rounded-[1.75rem] border p-7 hover:shadow-2xl ${
                  plan.highlighted ? "" : "border-white/10 bg-white/[0.05] text-white"
                }`}
                style={
                  plan.highlighted
                    ? {
                        backgroundColor: secondaryColor,
                        borderColor: secondaryColor,
                        color: primaryColor,
                      }
                    : undefined
                }
              >
                <p className="text-sm font-black uppercase tracking-[0.16em] opacity-70">
                  {plan.price}
                </p>
                <h3 className="mt-4 text-2xl font-black">{plan.name}</h3>
                <p className="mt-4 min-h-16 text-sm leading-7 opacity-75">
                  {plan.description}
                </p>
                <ul className="mt-6 space-y-3 text-sm font-semibold">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-current opacity-60"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/reservar"
                  className={`premium-focus premium-interaction mt-8 inline-flex w-full items-center justify-center rounded-full px-5 py-4 text-sm font-black ${
                    plan.highlighted
                      ? "text-white"
                      : "bg-white"
                  }`}
                  style={
                    plan.highlighted
                      ? primaryBgStyle
                      : ({ color: primaryColor } as CSSProperties)
                  }
                >
                  {primaryCtaText}
                </Link>
              </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f4f3ee] py-16 lg:py-24">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-8">
          <RevealOnScroll className="lg:col-span-6 lg:pr-6">
            <p className="text-sm font-black uppercase tracking-[0.18em]" style={primaryTextStyle}>
              {config.menuEtiqueta || fallbackConfig.menuEtiqueta}
            </p>
            <h2 className="mt-4 text-balance text-3xl font-black tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.02]">
              {config.menuTitulo || fallbackConfig.menuTitulo}
            </h2>
          </RevealOnScroll>
          <RevealOnScroll variant="scale-in" delay={120} className="lg:col-span-6">
            <div className="overflow-hidden rounded-[1.5rem] border bg-white p-1 shadow-2xl shadow-black/10" style={primaryBorderStyle}>
              <div
                className="h-[260px] rounded-[1.25rem] bg-cover bg-center sm:h-[340px] lg:h-[360px]"
                style={{ backgroundImage: `url(${getImageSrc(section5Image)})` }}
              />
            </div>
          </RevealOnScroll>
          <div className="grid gap-4 md:grid-cols-3 lg:col-span-12">
            {experienceCards.map((item, index) => (
              <RevealOnScroll key={item.title} delay={index * 90}>
              <article
                className="premium-interaction rounded-[1.25rem] border bg-white p-5 shadow-sm hover:shadow-xl"
                style={primaryBorderStyle}
              >
                <h3 className="text-lg font-black" style={primaryTextStyle}>
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#52615d]">
                  {item.text}
                </p>
              </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="py-20 text-white lg:py-28" style={primaryBgStyle}>
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <RevealOnScroll className="lg:col-span-7">
            <p className="text-sm font-black uppercase tracking-[0.18em]" style={secondaryTextStyle}>
              {config.finalCtaEtiqueta || fallbackConfig.finalCtaEtiqueta}
            </p>
            <h2 className="mt-4 text-balance text-4xl font-black tracking-tight sm:text-6xl">
              {config.finalCtaTitulo || "From Rough to Refined in Minutes."}
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-white/65">
              {config.finalCtaTexto ||
                fallbackConfig.finalCtaTexto}
            </p>
          </RevealOnScroll>
          <RevealOnScroll delay={120} className="lg:col-span-5 lg:text-right">
            <Link
              href="/reservar"
              className="premium-focus premium-interaction inline-flex w-full items-center justify-center rounded-full px-8 py-5 text-sm font-black shadow-2xl shadow-black/20 sm:w-auto"
              style={secondaryAccentStyle}
            >
              {primaryCtaText}
            </Link>
          </RevealOnScroll>
        </div>
      </section>

      <section className="bg-[#f4f3ee] py-16 lg:py-24">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-stretch lg:px-8">
          <RevealOnScroll className="lg:col-span-5">
            <p className="text-sm font-black uppercase tracking-[0.18em]" style={primaryTextStyle}>
              {config.faqEtiqueta || fallbackConfig.faqEtiqueta}
            </p>
            <h2 className="mt-4 text-balance text-3xl font-black tracking-tight sm:text-5xl">
              {config.faqTitulo || fallbackConfig.faqTitulo}
            </h2>
            <div className="mt-7 grid gap-3">
              {faqItems.map((item, index) => (
                <RevealOnScroll key={item.question} delay={index * 85}>
                <article
                  className="premium-interaction rounded-[1.25rem] border bg-white p-5 shadow-sm hover:shadow-xl"
                  style={primaryBorderStyle}
                >
                  <h3 className="text-base font-black" style={primaryTextStyle}>
                    {item.question}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#52615d]">
                    {item.answer}
                  </p>
                </article>
                </RevealOnScroll>
              ))}
            </div>
          </RevealOnScroll>
          <RevealOnScroll variant="scale-in" delay={120} className="lg:col-span-7 lg:h-full">
            <div className="h-full overflow-hidden rounded-[1.75rem] border bg-white p-1.5 shadow-2xl shadow-black/10" style={primaryBorderStyle}>
              <div
                className="h-[260px] rounded-[1.45rem] bg-cover bg-center sm:h-[340px] lg:h-full lg:min-h-[430px]"
                style={{ backgroundImage: `url(${getImageSrc(section7Image)})` }}
              />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <RevealOnScroll as="footer" className="bg-black pb-10 text-white">
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-t border-white/10 py-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <BrandMark
                  config={config}
                  className="h-12 w-12 rounded-full object-cover ring-1 ring-white/15"
                  fallbackClassName="flex h-12 w-12 items-center justify-center rounded-full text-sm font-black"
                  fallbackStyle={secondaryAccentStyle}
                />
                <p className="text-2xl font-black">
                  {config.nombreNegocio || fallbackConfig.nombreNegocio}
                </p>
              </div>
              <p className="mt-4 max-w-md text-sm leading-7 text-white/55">
                {config.footerTexto || fallbackConfig.footerTexto}
              </p>
            </div>
            <div className="lg:col-span-3">
              <p className="font-black">
                {config.contactoTitulo || fallbackConfig.contactoTitulo}
              </p>
              <div className="mt-4 space-y-2 text-sm text-white/60">
                {config.direccion ? <p>{config.direccion}</p> : null}
                {config.whatsapp ? <p>WhatsApp: {config.whatsapp}</p> : null}
                {mapLink ? (
                  <a
                    href={mapLink}
                    target="_blank"
                    rel="noreferrer"
                    className="block underline underline-offset-4"
                  >
                    {config.mapaTexto || fallbackConfig.mapaTexto}
                  </a>
                ) : null}
              </div>
            </div>
            <div className="lg:col-span-4">
              <p className="font-black">
                {config.linksTitulo || fallbackConfig.linksTitulo}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/reservar"
                  className="rounded-full border border-white/10 px-4 py-2 text-sm font-bold text-white/70 transition hover:text-white"
                >
                  {primaryCtaText}
                </Link>
                {socialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={ensureUrl(item.href)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-white/10 px-4 py-2 text-sm font-bold text-white/70 transition hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="mb-8 overflow-hidden rounded-[1.25rem] border border-white/10 bg-white/[0.04]">
            {mapEmbedSrc ? (
              <iframe
                src={mapEmbedSrc}
                title={`Mapa de ${config.nombreNegocio || fallbackConfig.nombreNegocio}`}
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="flex min-h-48 items-center justify-center p-6 text-center">
                <div>
                  <p className="text-sm font-black text-white">Mapa pendiente</p>
                  <p className="mt-2 max-w-md text-xs leading-5 text-white/45">
                    El mapa se carga desde el iframe de Google Maps configurado en el admin.
                  </p>
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-3 border-t border-white/10 pt-5 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
            <p>
              {config.nombreNegocio || fallbackConfig.nombreNegocio} -{" "}
              {config.footerLegalTexto || fallbackConfig.footerLegalTexto}
            </p>
            <a
              href={developerHref}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 transition hover:text-white"
            >
              {config.desarrolladorTexto || fallbackConfig.desarrolladorTexto}{" "}
              {config.desarrolladorCtaTexto ||
                fallbackConfig.desarrolladorCtaTexto}
            </a>
          </div>
        </div>
      </RevealOnScroll>

      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 p-3 shadow-2xl shadow-black/40 backdrop-blur md:hidden"
        style={{ backgroundColor: `${primaryColor}f2` }}
      >
        <Link
          href="/reservar"
          className="inline-flex w-full items-center justify-center rounded-full px-5 py-4 text-sm font-black"
          style={secondaryAccentStyle}
        >
          {primaryCtaText}
        </Link>
      </div>
    </main>
  );
}

