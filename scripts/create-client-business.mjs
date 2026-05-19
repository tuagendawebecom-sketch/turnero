import { existsSync, readFileSync } from "node:fs";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const APPLY = process.argv.includes("--apply");

function getArg(name, fallback = "") {
  const prefix = `--${name}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length).trim() : fallback;
}

function parseEnvFile(path) {
  if (!existsSync(path)) {
    throw new Error(`No existe ${path}. Crea .env.local antes de ejecutar este comando.`);
  }

  const result = {};

  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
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
    throw new Error(`Falta ${key} en .env.local`);
  }

  return value;
}

function slugToName(value) {
  return value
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

const presetConfigs = {
  neutro: {
    colorPrimario: "#0f766e",
    colorSecundario: "#f59e0b",
    landingSubtituloMarca: "Servicios con reserva online",
    heroEtiqueta: "Servicios con reserva online",
    heroTitulo: "Una web clara para mostrar tu negocio y recibir turnos",
    heroSubtitulo:
      "Presenta tu propuesta, organiza tus horarios y deja que tus clientes reserven desde el celular sin mensajes de ida y vuelta.",
    sobreTitulo: "Una experiencia ordenada desde el primer contacto.",
    sobreTexto:
      "Mostra servicios, contacto, ubicacion y disponibilidad con una experiencia clara para clientes reales.",
    queHacemosTitulo: "Servicios claros y faciles de reservar.",
    queHacemosTexto:
      "La informacion importante queda ordenada para que el cliente entienda la propuesta y avance a la reserva.",
    beneficios: ["Atencion personalizada", "Informacion clara", "Reserva simple"],
    beneficio1Titulo: "Atencion personalizada",
    beneficio1Texto: "Cada cliente encuentra una propuesta clara antes de reservar.",
    beneficio2Titulo: "Informacion clara",
    beneficio2Texto: "Servicios, horarios, ubicacion y contacto quedan reunidos.",
    beneficio3Titulo: "Reserva simple",
    beneficio3Texto: "El cliente elige servicio, profesional, dia y horario.",
    paquetesTitulo: "Opciones pensadas para distintos tipos de clientes.",
    paquete1Nombre: "Servicio completo",
    paquete1Texto: "Atencion integral para resolver todo en una visita.",
    paquete2Nombre: "Mantenimiento",
    paquete2Texto: "Ideal para sostener una rutina de cuidado o seguimiento.",
    paquete3Nombre: "Consulta express",
    paquete3Texto: "Una visita puntual para resolver una necesidad concreta.",
    menuEtiqueta: "Experiencia",
    menuTitulo: "Una presencia digital prolija tambien comunica profesionalismo.",
    finalCtaTitulo: "De la visita a la reserva en pocos pasos.",
    finalCtaTexto: "Coordina turnos con anticipacion y sin demoras innecesarias.",
    footerTexto:
      "Atencion profesional, contacto directo y una experiencia cuidada de principio a fin.",
    footerLegalTexto: "Atencion profesional con agenda online.",
  },
  estetica: {
    colorPrimario: "#be185d",
    colorSecundario: "#f59e0b",
    landingSubtituloMarca: "Estetica y bienestar",
    heroEtiqueta: "Estetica profesional",
    heroTitulo: "Tratamientos esteticos con reserva online simple",
    heroSubtitulo:
      "Mostra tus tratamientos, transmiti confianza y permiti que cada clienta reserve su proximo turno desde el celular.",
    sobreTitulo: "Un espacio cuidado para verte y sentirte mejor.",
    sobreTexto:
      "Tratamientos esteticos, atencion personalizada y una experiencia pensada para que cada visita sea clara y tranquila.",
    queHacemosTitulo: "Tratamientos claros para cada necesidad.",
    queHacemosTexto:
      "Organiza faciales, corporales, depilacion, masajes o servicios de belleza con duracion, precio y disponibilidad visibles.",
    beneficios: ["Atencion personalizada", "Higiene y confort", "Resultados cuidados"],
    beneficio1Titulo: "Atencion personalizada",
    beneficio1Texto: "Cada tratamiento se adapta a la necesidad, rutina y objetivo de la persona.",
    beneficio2Titulo: "Higiene y confort",
    beneficio2Texto: "El espacio y los tiempos se preparan para una experiencia tranquila.",
    beneficio3Titulo: "Resultados cuidados",
    beneficio3Texto: "La propuesta prioriza asesoramiento claro, constancia y confianza.",
    paquetesTitulo: "Opciones para distintos objetivos de cuidado.",
    paquete1Nombre: "Facial completo",
    paquete1Texto: "Limpieza, cuidado y asesoramiento para renovar la piel.",
    paquete2Nombre: "Corporal",
    paquete2Texto: "Tratamientos pensados para relajacion, estetica y bienestar.",
    paquete3Nombre: "Express",
    paquete3Texto: "Una visita puntual para resolver un cuidado especifico.",
    menuEtiqueta: "Experiencia",
    menuTitulo: "Cuidado, privacidad y calma en cada visita.",
    finalCtaTitulo: "Reserva tu momento sin esperar una respuesta.",
    finalCtaTexto: "Elegi el tratamiento, revisa disponibilidad y coordina tu visita.",
    footerTexto:
      "Tratamientos esteticos, atencion personalizada y reserva online para coordinar tu visita con tranquilidad.",
    footerLegalTexto: "Estetica y bienestar con agenda online.",
  },
};

const presetServices = {
  neutro: [
    { nombre: "Consulta inicial", duracionMin: 30, precio: 0, activo: true, orden: 1 },
    { nombre: "Servicio principal", duracionMin: 60, precio: 0, activo: true, orden: 2 },
    { nombre: "Seguimiento", duracionMin: 30, precio: 0, activo: true, orden: 3 },
  ],
  estetica: [
    { nombre: "Limpieza facial", duracionMin: 60, precio: 0, activo: true, orden: 1 },
    { nombre: "Perfilado de cejas", duracionMin: 30, precio: 0, activo: true, orden: 2 },
    { nombre: "Masaje relajante", duracionMin: 60, precio: 0, activo: true, orden: 3 },
    { nombre: "Tratamiento corporal", duracionMin: 75, precio: 0, activo: true, orden: 4 },
  ],
};

async function addDocsIfEmpty(collectionRef, items, label) {
  const snapshot = await collectionRef.limit(1).get();

  if (!snapshot.empty) {
    console.log(`OK ${label}: ya tiene datos, no se duplico.`);
    return;
  }

  if (!APPLY) {
    console.log(`[dry-run] Crear ${items.length} item(s) en ${label}`);
    return;
  }

  const batch = collectionRef.firestore.batch();

  for (const item of items) {
    batch.set(collectionRef.doc(), {
      ...item,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }

  await batch.commit();
  console.log(`OK ${label}: creados ${items.length}`);
}

async function main() {
  const env = parseEnvFile(".env.local");
  const businessId =
    getArg("id") || env.NEXT_PUBLIC_DEFAULT_BUSINESS_ID?.trim() || "";
  const presetName = getArg("preset", "neutro").toLowerCase();
  const preset = presetConfigs[presetName];

  if (!businessId || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(businessId)) {
    throw new Error("Usa --id=nombre-del-cliente con letras minusculas, numeros y guiones.");
  }

  if (!preset) {
    throw new Error("Preset invalido. Usa --preset=neutro o --preset=estetica.");
  }

  const businessName = getArg("name", slugToName(businessId));
  const whatsapp = getArg("whatsapp");
  const address = getArg("address");
  const ownerEmail = getArg("owner-email", env.ADMIN_SEED_EMAIL?.trim().toLowerCase() || "");
  const ownerName = getArg("owner-name");
  const ownerPhone = getArg("owner-phone");
  const adminPassword = env.ADMIN_SEED_PASSWORD?.trim();

  if (!getApps().length) {
    initializeApp({
      credential: cert({
        projectId: requireEnv(env, "FIREBASE_ADMIN_PROJECT_ID"),
        clientEmail: requireEnv(env, "FIREBASE_ADMIN_CLIENT_EMAIL"),
        privateKey: requireEnv(env, "FIREBASE_ADMIN_PRIVATE_KEY").replace(/\\n/g, "\n"),
      }),
    });
  }

  const db = getFirestore();
  const auth = getAuth();
  const businessRef = db.collection("negocios").doc(businessId);
  const businessSnap = await businessRef.get();

  console.log(
    APPLY
      ? `Creando/adaptando negocio ${businessId} (${presetName})`
      : `Dry-run para ${businessId} (${presetName}). Agrega --apply para escribir.`
  );

  if (APPLY) {
    await businessRef.set(
      {
        activo: true,
        estado: "activo",
        nombre: businessName,
        slug: businessId,
        ownerEmail,
        ownerNombre: ownerName,
        ownerTelefono: ownerPhone,
        plan: "basico",
        updatedAt: FieldValue.serverTimestamp(),
        ...(businessSnap.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
      },
      { merge: true }
    );
  } else {
    console.log(`[dry-run] Crear/actualizar negocios/${businessId}`);
  }

  const config = {
    nombreNegocio: businessName,
    whatsapp,
    direccion: address,
    logoUrl: "",
    reservaTema: "claro",
    ctaPrincipalTexto: "Reservar turno",
    ctaSecundarioTexto: "Consultar por WhatsApp",
    reservaTitulo: `Reserva tu turno en ${businessName}`,
    reservaSubtitulo: "Elegi servicio, horario y deja tus datos para confirmar tu turno.",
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
    seoTitulo: `${businessName} | Reserva tu turno`,
    seoDescripcion: `${businessName}: servicios con reserva online.`,
    navServiciosTexto: presetName === "estetica" ? "Tratamientos" : "Servicios",
    navBeneficiosTexto: presetName === "estetica" ? "Cuidado" : "Confianza",
    navPaquetesTexto: presetName === "estetica" ? "Rutinas" : "Opciones",
    navContactoTexto: "Contacto",
    heroCardEtiqueta: "Reserva online",
    heroCardTitulo: presetName === "estetica" ? "Tu proximo cuidado empieza aca." : "Tu proximo turno empieza aca.",
    heroCardTexto: "Elegi servicio, profesional, dia y horario en minutos.",
    serviciosEtiqueta: presetName === "estetica" ? "Tratamientos" : "Servicios",
    beneficiosEtiqueta: presetName === "estetica" ? "Cuidado" : "Confianza",
    paquetesEtiqueta: presetName === "estetica" ? "Rutinas" : "Opciones",
    finalCtaEtiqueta: "Proximo paso",
    contactoTitulo: "Contacto",
    linksTitulo: "Links utiles",
    mapaTexto: "Abrir mapa",
    desarrolladorTexto: "Desarrollado por Miq Web.",
    desarrolladorCtaTexto: "Quiero una web como esta",
    stat1Valor: presetName === "estetica" ? "10+" : "10+",
    stat1Texto: presetName === "estetica" ? "Tratamientos disponibles" : "Anios de experiencia",
    stat2Valor: presetName === "estetica" ? "100%" : "5000+",
    stat2Texto: presetName === "estetica" ? "Reserva online" : "Clientes atendidos",
    timezone: "America/Argentina/Buenos_Aires",
    intervaloMin: 30,
    anticipacionMinHoras: 0,
    diasMaxReserva: 30,
    horarios: createDefaultHours(),
    ...preset,
    updatedAt: FieldValue.serverTimestamp(),
  };

  if (APPLY) {
    await businessRef.collection("configuracion").doc("general").set(config, { merge: true });
    console.log(`OK negocios/${businessId}/configuracion/general`);
  } else {
    console.log(`[dry-run] Crear/actualizar negocios/${businessId}/configuracion/general`);
  }

  await addDocsIfEmpty(
    businessRef.collection("servicios"),
    presetServices[presetName],
    `negocios/${businessId}/servicios`
  );

  await addDocsIfEmpty(
    businessRef.collection("personal"),
    [{ nombre: "Profesional", rol: "Atencion", activo: true, orden: 1 }],
    `negocios/${businessId}/personal`
  );

  if (ownerEmail && adminPassword) {
    if (APPLY) {
      let user;

      try {
        user = await auth.getUserByEmail(ownerEmail);
      } catch {
        user = await auth.createUser({
          email: ownerEmail,
          password: adminPassword,
          displayName: ownerName || businessName,
        });
      }

      await db.collection("businessUsers").doc(user.uid).set(
        {
          negocioId: businessId,
          role: "owner",
          email: ownerEmail,
          isActive: true,
          updatedAt: FieldValue.serverTimestamp(),
          createdAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      console.log(`OK acceso admin vinculado: ${ownerEmail}`);
    } else {
      console.log(`[dry-run] Crear/vincular acceso admin ${ownerEmail}`);
    }
  } else {
    console.log("SKIP acceso admin: define --owner-email y ADMIN_SEED_PASSWORD si queres crearlo ahora.");
  }

  console.log(APPLY ? "Cliente inicializado." : "Dry-run finalizado.");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
