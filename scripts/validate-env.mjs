import fs from "node:fs";

const envPath = ".env.local";

function parseEnv(text) {
  const env = {};

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line || line.startsWith("#")) {
      continue;
    }

    const separatorIndex = line.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    env[key] = value;
  }

  return env;
}

function mask(value) {
  if (!value) {
    return "faltante";
  }

  if (value.length <= 10) {
    return "configurado";
  }

  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}

const requiredPublicKeys = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "NEXT_PUBLIC_DEFAULT_BUSINESS_ID",
];

const requiredPrivateKeys = [
  "FIREBASE_ADMIN_PROJECT_ID",
  "FIREBASE_ADMIN_CLIENT_EMAIL",
  "FIREBASE_ADMIN_PRIVATE_KEY",
];

if (!fs.existsSync(envPath)) {
  console.error("No existe .env.local. Copia .env.example y completa los valores reales.");
  process.exit(1);
}

const env = parseEnv(fs.readFileSync(envPath, "utf8"));
const missing = [...requiredPublicKeys, ...requiredPrivateKeys].filter(
  (key) => !env[key]
);

const privateKey = env.FIREBASE_ADMIN_PRIVATE_KEY || "";
const privateKeyLooksValid =
  privateKey.includes("BEGIN PRIVATE KEY") &&
  privateKey.includes("\\n") &&
  privateKey.includes("END PRIVATE KEY");

const projectIdsMatch =
  env.NEXT_PUBLIC_FIREBASE_PROJECT_ID === env.FIREBASE_ADMIN_PROJECT_ID;

console.log("Validacion de entorno");
console.log("----------------------");
console.log(`Proyecto publico: ${mask(env.NEXT_PUBLIC_FIREBASE_PROJECT_ID)}`);
console.log(`Proyecto admin: ${mask(env.FIREBASE_ADMIN_PROJECT_ID)}`);
console.log(`Negocio activo: ${env.NEXT_PUBLIC_DEFAULT_BUSINESS_ID || "faltante"}`);
console.log(`Email Admin SDK: ${mask(env.FIREBASE_ADMIN_CLIENT_EMAIL)}`);
console.log(
  `Clave privada Admin SDK: ${privateKeyLooksValid ? "formato correcto" : "revisar formato"}`
);

if (missing.length > 0) {
  console.error(`\nFaltan variables: ${missing.join(", ")}`);
  process.exit(1);
}

if (!projectIdsMatch) {
  console.error(
    "\nEl proyecto publico y el proyecto Admin SDK no coinciden. Revisa .env.local."
  );
  process.exit(1);
}

if (!privateKeyLooksValid) {
  console.error(
    "\nLa clave privada debe estar en una sola linea y usar \\n literales."
  );
  process.exit(1);
}

console.log("\nOK: entorno listo para desarrollo y deploy.");
