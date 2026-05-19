import { cpSync, existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { basename, resolve } from "node:path";

const destinationArg = process.argv[2];

if (!destinationArg) {
  console.error(
    "Uso: npm run prepare:client-copy -- C:\\ruta\\pendrive\\tuagendaweb-cliente"
  );
  process.exit(1);
}

const sourceDir = resolve(".");
const destinationDir = resolve(destinationArg);

if (
  destinationDir === sourceDir ||
  destinationDir.startsWith(`${sourceDir}\\`) ||
  sourceDir.startsWith(`${destinationDir}\\`)
) {
  console.error("Elegí una carpeta de destino fuera del proyecto actual.");
  process.exit(1);
}

const excludedNames = new Set([
  ".git",
  ".next",
  ".turbo",
  ".vercel",
  "node_modules",
  "coverage",
  "dist",
  "out",
]);

const excludedFiles = new Set([
  ".env",
  ".env.local",
  ".env.development.local",
  ".env.production.local",
  "firebase-service-account.json",
  "service-account.json",
  "npm-debug.log",
  "yarn-error.log",
  "pnpm-debug.log",
]);

function shouldCopy(source) {
  const name = basename(source);

  if (excludedNames.has(name) || excludedFiles.has(name)) {
    return false;
  }

  if (/\.log$/i.test(name)) {
    return false;
  }

  if (/service-account.*\.json$/i.test(name)) {
    return false;
  }

  return true;
}

if (existsSync(destinationDir)) {
  const stats = statSync(destinationDir);

  if (!stats.isDirectory()) {
    console.error("El destino existe pero no es una carpeta.");
    process.exit(1);
  }

  rmSync(destinationDir, { recursive: true, force: true });
}

mkdirSync(destinationDir, { recursive: true });
cpSync(sourceDir, destinationDir, {
  recursive: true,
  filter: shouldCopy,
});

console.log("Copia limpia creada en:");
console.log(destinationDir);
console.log("");
console.log("No se copiaron .env.local, .vercel, node_modules, .next ni claves privadas.");
console.log("Antes de desplegar un cliente, creá su .env.local y vinculá Vercel a un proyecto nuevo.");
