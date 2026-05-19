import fs from "node:fs";
import { execFileSync } from "node:child_process";

const requiredFiles = [
  ".env.local",
  ".env.example",
  "firebase.json",
  "firestore.rules",
  "firestore.indexes.json",
  "next.config.ts",
  "package.json",
];

const forbiddenFilePatterns = [
  /^firebase-service-account.*\.json$/i,
  /^service-account.*\.json$/i,
  /\.pem$/i,
];

const secretPatterns = [
  /-----BEGIN PRIVATE KEY-----/,
  /AIzaSyADSP/,
  /firebase-service-account-new/,
];
const allowedSecretPatternFiles = new Set([
  ".env.example",
  "scripts/predeploy-audit.mjs",
  "scripts/qa-static.mjs",
]);

function run(command, args) {
  return execFileSync(command, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function listFiles(dir, collected = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", ".next", "node_modules"].includes(entry.name)) {
      continue;
    }

    const path = `${dir}/${entry.name}`;

    if (entry.isDirectory()) {
      listFiles(path, collected);
    } else {
      collected.push(path.replace(/^\.\//, ""));
    }
  }

  return collected;
}

const errors = [];
const warnings = [];

for (const file of requiredFiles) {
  if (!fs.existsSync(file)) {
    errors.push(`Falta ${file}`);
  }
}

for (const file of listFiles(".")) {
  const fileName = file.split("/").pop() || file;

  if (forbiddenFilePatterns.some((pattern) => pattern.test(fileName))) {
    errors.push(`Archivo sensible presente: ${file}`);
  }
}

const trackedFiles = run("git", ["ls-files"])
  .split(/\r?\n/)
  .filter(Boolean);
const untrackedCommitCandidates = run("git", [
  "ls-files",
  "--others",
  "--exclude-standard",
])
  .split(/\r?\n/)
  .filter(Boolean);
const filesToScan = [...new Set([...trackedFiles, ...untrackedCommitCandidates])];

if (trackedFiles.includes(".env.local")) {
  errors.push(".env.local esta versionado. Debe quedar fuera de Git.");
}

for (const file of filesToScan) {
  if (!fs.existsSync(file)) {
    continue;
  }

  if (allowedSecretPatternFiles.has(file)) {
    continue;
  }

  const content = fs.readFileSync(file, "utf8");

  for (const pattern of secretPatterns) {
    if (pattern.test(content)) {
      errors.push(`Posible secreto en archivo que podria subirse: ${file}`);
      break;
    }
  }
}

console.log("Auditoria predeploy");
console.log("-------------------");

if (warnings.length > 0) {
  console.log("Avisos:");
  for (const warning of warnings) {
    console.log(`- ${warning}`);
  }
}

if (errors.length > 0) {
  console.error("Errores:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log("OK: no se detectaron bloqueos de seguridad para deploy.");
