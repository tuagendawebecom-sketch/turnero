import { existsSync, readFileSync } from "node:fs";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const APPLY = process.argv.includes("--apply");
const ENV_PATH = ".env.local";

function parseEnvFile(path) {
  if (!existsSync(path)) {
    throw new Error(`No existe ${path}`);
  }

  const result = {};
  const lines = readFileSync(path, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const equalsIndex = trimmed.indexOf("=");

    if (equalsIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, equalsIndex).trim();
    let value = trimmed.slice(equalsIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    result[key] = value;
  }

  return result;
}

function requireEnv(env, key) {
  const value = env[key]?.trim();

  if (!value) {
    throw new Error(`Falta ${key} en ${ENV_PATH}`);
  }

  return value;
}

function normalizeBusinessName(businessId) {
  return businessId
    .split("-")
    .filter(Boolean)
    .map((item) => item.slice(0, 1).toUpperCase() + item.slice(1))
    .join(" ");
}

function createDefaultHours() {
  return {
    domingo: [],
    lunes: [{ desde: "09:00", hasta: "13:00" }, { desde: "16:00", hasta: "20:00" }],
    martes: [{ desde: "09:00", hasta: "13:00" }, { desde: "16:00", hasta: "20:00" }],
    miercoles: [{ desde: "09:00", hasta: "13:00" }, { desde: "16:00", hasta: "20:00" }],
    jueves: [{ desde: "09:00", hasta: "13:00" }, { desde: "16:00", hasta: "20:00" }],
    viernes: [{ desde: "09:00", hasta: "13:00" }, { desde: "16:00", hasta: "20:00" }],
    sabado: [{ desde: "09:00", hasta: "13:00" }],
  };
}

async function setDocMerge(ref, data, label) {
  if (!APPLY) {
    console.log(`[dry-run] Crear/actualizar ${label}`);
    return;
  }

  await ref.set(data, { merge: true });
  console.log(`OK ${label}`);
}

async function addDocIfEmpty(collectionRef, items, label) {
  const snapshot = await collectionRef.limit(1).get();

  if (!snapshot.empty) {
    console.log(`OK ${label}: ya tiene datos`);
    return;
  }

  if (!APPLY) {
    console.log(`[dry-run] Crear ${items.length} item(s) en ${label}`);
    return;
  }

  const batch = collectionRef.firestore.batch();

  items.forEach((item) => {
    const ref = collectionRef.doc();
    batch.set(ref, {
      ...item,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  await batch.commit();
  console.log(`OK ${label}: creados ${items.length}`);
}

async function seedAdminUser({ env, auth, db, businessId, businessData }) {
  const email =
    env.ADMIN_SEED_EMAIL?.trim().toLowerCase() ||
    String(businessData.ownerEmail || "").trim().toLowerCase();
  const password = env.ADMIN_SEED_PASSWORD?.trim();

  if (!email || !password) {
    console.log(
      "SKIP acceso admin: define ADMIN_SEED_EMAIL y ADMIN_SEED_PASSWORD en .env.local para crearlo"
    );
    return;
  }

  if (!APPLY) {
    console.log(`[dry-run] Crear/vincular usuario admin ${email}`);
    return;
  }

  let user;

  try {
    user = await auth.getUserByEmail(email);
  } catch {
    user = await auth.createUser({
      email,
      password,
      displayName: businessData.nombre || businessId,
    });
  }

  await db.collection("businessUsers").doc(user.uid).set(
    {
      negocioId: businessId,
      role: "owner",
      email,
      isActive: true,
      updatedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  console.log(`OK acceso admin vinculado: ${email}`);
}

async function main() {
  const env = parseEnvFile(ENV_PATH);
  const businessId = requireEnv(env, "NEXT_PUBLIC_DEFAULT_BUSINESS_ID");
  const projectId = requireEnv(env, "FIREBASE_ADMIN_PROJECT_ID");
  const clientEmail = requireEnv(env, "FIREBASE_ADMIN_CLIENT_EMAIL");
  const privateKey = requireEnv(env, "FIREBASE_ADMIN_PRIVATE_KEY").replace(
    /\\n/g,
    "\n"
  );

  if (!getApps().length) {
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  }

  const db = getFirestore();
  const auth = getAuth();
  const businessRef = db.collection("negocios").doc(businessId);
  const businessSnap = await businessRef.get();
  const currentBusiness = businessSnap.exists ? businessSnap.data() ?? {} : {};
  const businessName =
    String(currentBusiness.nombre || "").trim() ||
    normalizeBusinessName(businessId);
  const ownerEmail =
    String(currentBusiness.ownerEmail || "").trim() ||
    env.ADMIN_SEED_EMAIL?.trim().toLowerCase() ||
    "";

  console.log(
    APPLY
      ? `Inicializando negocio ${businessId}`
      : `Modo dry-run para ${businessId}. Agrega --apply para escribir.`
  );

  await setDocMerge(
    businessRef,
    {
      activo: currentBusiness.activo ?? true,
      estado: currentBusiness.estado || "activo",
      nombre: businessName,
      slug: businessId,
      ownerEmail,
      ownerNombre: currentBusiness.ownerNombre || "",
      ownerTelefono: currentBusiness.ownerTelefono || "",
      plan: currentBusiness.plan || "basico",
      updatedAt: FieldValue.serverTimestamp(),
      ...(businessSnap.exists
        ? {}
        : {
            createdAt: FieldValue.serverTimestamp(),
          }),
    },
    `negocios/${businessId}`
  );

  const configRef = businessRef.collection("configuracion").doc("general");
  const configSnap = await configRef.get();
  const currentConfig = configSnap.exists ? configSnap.data() ?? {} : {};

  await setDocMerge(
    configRef,
    {
      nombreNegocio: currentConfig.nombreNegocio || businessName,
      whatsapp: currentConfig.whatsapp || currentBusiness.telefono || "",
      direccion: currentConfig.direccion || "",
      logoUrl: currentConfig.logoUrl || "",
      colorPrimario: currentConfig.colorPrimario || "#22c55e",
      colorSecundario: currentConfig.colorSecundario || "#ef4444",
      reservaTema: currentConfig.reservaTema || "oscuro",
      heroEtiqueta: currentConfig.heroEtiqueta || businessName,
      heroTitulo:
        currentConfig.heroTitulo || `${businessName}: reservas online`,
      heroSubtitulo:
        currentConfig.heroSubtitulo ||
        "Elegi servicio, dia y horario disponible desde tu celular.",
      ctaPrincipalTexto: currentConfig.ctaPrincipalTexto || "Reservar turno",
      ctaSecundarioTexto:
        currentConfig.ctaSecundarioTexto || "Consultar por WhatsApp",
      reservaTitulo:
        currentConfig.reservaTitulo || `Reserva tu turno en ${businessName}`,
      reservaSubtitulo:
        currentConfig.reservaSubtitulo ||
        "Elegi servicio, horario y deja tus datos para confirmar tu turno.",
      sobreTitulo:
        currentConfig.sobreTitulo ||
        "Atencion profesional con reserva simple",
      sobreTexto:
        currentConfig.sobreTexto ||
        "Somos un negocio local enfocado en brindar una atencion cercana, ordenada y profesional.",
      queHacemosTitulo:
        currentConfig.queHacemosTitulo || "Que hacemos",
      queHacemosTexto:
        currentConfig.queHacemosTexto ||
        "Ofrecemos servicios pensados para que cada cliente reciba una experiencia practica, cuidada y adaptada a sus necesidades.",
      beneficios: currentConfig.beneficios || [
        "Atencion personalizada",
        "Servicios claros y bien organizados",
        "Comunicacion directa con el negocio",
      ],
      zonaAtencion: currentConfig.zonaAtencion || "",
      instagram: currentConfig.instagram || "",
      facebook: currentConfig.facebook || "",
      tiktok: currentConfig.tiktok || "",
      sitioWeb: currentConfig.sitioWeb || "",
      heroImageUrl: currentConfig.heroImageUrl || "",
      galeriaImageUrl1: currentConfig.galeriaImageUrl1 || "",
      galeriaImageUrl2: currentConfig.galeriaImageUrl2 || "",
      mapaEmbedUrl: currentConfig.mapaEmbedUrl || "",
      mapaLinkUrl: currentConfig.mapaLinkUrl || "",
      footerTexto:
        currentConfig.footerTexto ||
        "Gracias por visitar nuestro sitio. Te esperamos.",
      landingSubtituloMarca:
        currentConfig.landingSubtituloMarca || "Negocio local",
      navServiciosTexto: currentConfig.navServiciosTexto || "Servicios",
      navBeneficiosTexto: currentConfig.navBeneficiosTexto || "Beneficios",
      navPaquetesTexto: currentConfig.navPaquetesTexto || "Paquetes",
      navContactoTexto: currentConfig.navContactoTexto || "Contacto",
      heroCardEtiqueta: currentConfig.heroCardEtiqueta || "Reserva online",
      heroCardTitulo:
        currentConfig.heroCardTitulo || "Tu proximo turno empieza aca.",
      heroCardTexto:
        currentConfig.heroCardTexto ||
        "Elegi servicio, profesional, dia y horario en minutos.",
      serviciosEtiqueta: currentConfig.serviciosEtiqueta || "Servicios",
      beneficiosEtiqueta: currentConfig.beneficiosEtiqueta || "Beneficios",
      beneficiosTitulo:
        currentConfig.beneficiosTitulo ||
        "Pensado para clientes que quieren resolver rapido y bien.",
      beneficioDetalleTexto:
        currentConfig.beneficioDetalleTexto ||
        "Una experiencia mas clara antes, durante y despues de cada visita.",
      paquetesEtiqueta: currentConfig.paquetesEtiqueta || "Paquetes",
      menuEtiqueta: currentConfig.menuEtiqueta || "Experiencia",
      menuTitulo:
        currentConfig.menuTitulo ||
        "Una presencia digital prolija tambien comunica profesionalismo.",
      finalCtaEtiqueta: currentConfig.finalCtaEtiqueta || "Reserva ahora",
      contactoTitulo: currentConfig.contactoTitulo || "Contacto",
      linksTitulo: currentConfig.linksTitulo || "Links",
      mapaTexto: currentConfig.mapaTexto || "Abrir mapa",
      footerLegalTexto:
        currentConfig.footerLegalTexto ||
        "Atencion profesional con reserva online.",
      desarrolladorTexto:
        currentConfig.desarrolladorTexto || "Desarrollado por Miq Web.",
      desarrolladorCtaTexto:
        currentConfig.desarrolladorCtaTexto || "Quiero una web como esta",
      stat1Valor: currentConfig.stat1Valor || "10+",
      stat1Texto: currentConfig.stat1Texto || "Años de experiencia",
      stat2Valor: currentConfig.stat2Valor || "5000+",
      stat2Texto: currentConfig.stat2Texto || "Clientes atendidos",
      paquetesTitulo:
        currentConfig.paquetesTitulo ||
        "Paquetes pensados para distintos tipos de visita",
      paquete1Nombre: currentConfig.paquete1Nombre || "Servicio completo",
      paquete1Texto:
        currentConfig.paquete1Texto ||
        "Atencion integral para resolver todo en una visita.",
      paquete2Nombre: currentConfig.paquete2Nombre || "Mantenimiento",
      paquete2Texto:
        currentConfig.paquete2Texto ||
        "Ideal para sostener una rutina de cuidado o seguimiento.",
      paquete3Nombre: currentConfig.paquete3Nombre || "Consulta express",
      paquete3Texto:
        currentConfig.paquete3Texto ||
        "Una visita puntual para resolver una necesidad concreta.",
      finalCtaTitulo:
        currentConfig.finalCtaTitulo || "De la visita a la reserva en pocos pasos",
      finalCtaTexto:
        currentConfig.finalCtaTexto ||
        "Elegi servicio, dia y horario desde el celular.",
      timezone: currentConfig.timezone || "America/Argentina/Buenos_Aires",
      intervaloMin: currentConfig.intervaloMin || 30,
      anticipacionMinHoras: currentConfig.anticipacionMinHoras ?? 0,
      diasMaxReserva: currentConfig.diasMaxReserva || 30,
      horarios: currentConfig.horarios || createDefaultHours(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    `negocios/${businessId}/configuracion/general`
  );

  await addDocIfEmpty(
    businessRef.collection("servicios"),
    [
      {
        nombre: "Consulta inicial",
        duracionMin: 30,
        precio: 5000,
        activo: true,
        orden: 1,
      },
      {
        nombre: "Servicio principal",
        duracionMin: 60,
        precio: 7000,
        activo: true,
        orden: 2,
      },
      {
        nombre: "Seguimiento",
        duracionMin: 30,
        precio: 4000,
        activo: true,
        orden: 3,
      },
    ],
    `negocios/${businessId}/servicios`
  );

  await addDocIfEmpty(
    businessRef.collection("personal"),
    [
      {
        nombre: businessName,
        rol: "Profesional",
        activo: true,
        orden: 1,
      },
    ],
    `negocios/${businessId}/personal`
  );

  await seedAdminUser({
    env,
    auth,
    db,
    businessId,
    businessData: {
      ...currentBusiness,
      nombre: businessName,
      ownerEmail,
    },
  });

  console.log(APPLY ? "Seed finalizado." : "Dry-run finalizado.");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
