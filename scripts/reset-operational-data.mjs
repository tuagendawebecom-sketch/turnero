import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import admin from "firebase-admin";

const OPERATIONAL_COLLECTIONS = [
  "servicios",
  "personal",
  "sucursales",
  "reservas",
  "horariosOcupados",
  "gastos",
  "clientes",
  "turnos",
];

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return;

  const content = fs.readFileSync(filePath, "utf8");

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;

    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
}

function serialize(value) {
  if (value === null || value === undefined) return value;
  if (typeof value !== "object") return value;
  if (typeof value.toDate === "function") {
    return { __type: "timestamp", iso: value.toDate().toISOString() };
  }
  if (value instanceof Date) {
    return { __type: "date", iso: value.toISOString() };
  }
  if (Array.isArray(value)) return value.map(serialize);

  return Object.fromEntries(
    Object.entries(value).map(([key, nested]) => [key, serialize(nested)])
  );
}

async function deleteSnapshot(snapshot) {
  let batch = admin.firestore().batch();
  let pending = 0;
  let deleted = 0;

  for (const item of snapshot.docs) {
    batch.delete(item.ref);
    pending += 1;
    deleted += 1;

    if (pending >= 450) {
      await batch.commit();
      batch = admin.firestore().batch();
      pending = 0;
    }
  }

  if (pending > 0) {
    await batch.commit();
  }

  return deleted;
}

async function main() {
  loadEnv(path.join(process.cwd(), ".env.local"));

  const negocioId =
    process.argv.find((arg) => arg.startsWith("--business="))?.split("=")[1] ||
    process.env.NEXT_PUBLIC_DEFAULT_BUSINESS_ID;

  if (!negocioId) {
    throw new Error("Falta NEXT_PUBLIC_DEFAULT_BUSINESS_ID o --business=...");
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Faltan credenciales FIREBASE_ADMIN_*.");
  }

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
    });
  }

  const db = admin.firestore();
  const businessRef = db.collection("negocios").doc(negocioId);
  const backup = {
    negocioId,
    createdAt: new Date().toISOString(),
    collections: {},
  };
  const deleted = {};

  for (const collectionName of OPERATIONAL_COLLECTIONS) {
    const snapshot = await businessRef.collection(collectionName).get();
    backup.collections[collectionName] = snapshot.docs.map((item) => ({
      id: item.id,
      data: serialize(item.data()),
    }));
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.join(process.cwd(), "backups");
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(
    backupDir,
    `${negocioId}-operational-reset-${stamp}.json`
  );
  fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2), "utf8");

  for (const collectionName of OPERATIONAL_COLLECTIONS) {
    const snapshot = await businessRef.collection(collectionName).get();
    deleted[collectionName] = await deleteSnapshot(snapshot);
  }

  console.log(
    JSON.stringify(
      {
        negocioId,
        backupPath,
        deleted,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
