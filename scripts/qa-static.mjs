import fs from "node:fs";

const checks = [
  { file: "app/page.tsx", includes: ["BusinessLanding"] },
  { file: "app/reservar/page.tsx", includes: ["BookingFlow"] },
  {
    file: "components/admin/AdminSidebar.tsx",
    includes: [
      "/admin/servicios",
      "/admin/configuracion",
      "Probar reserva",
    ],
  },
  {
    file: "app/admin/servicios/page.tsx",
    includes: ["Servicios, precios y duración", "Guardar servicio", "Activar", "Eliminar"],
  },
  {
    file: "app/admin/turnos/page.tsx",
    includes: ["Gestión de turnos", "Mostrando:"],
    excludes: ["Exportar CSV", "text/csv", "turnos-"],
  },
  {
    file: "components/booking/BookingFlow.tsx",
    includes: ["Reserva online", "grid-cols-2", "Dirección", "WhatsApp"],
  },
  {
    file: "docs/01-guia-comercial.md",
    includes: ["USD 100", "mejoras", "sin rehacer toda la web"],
  },
  {
    file: "docs/02-guia-adaptacion-cliente.md",
    includes: ["dominio", "npm run predeploy", "/admin/configuracion"],
  },
];

const forbiddenPatterns = [
  { label: "mojibake", pattern: /Ã|Â|â|�/ },
  { label: "debugger", pattern: /debugger/ },
  { label: "clave privada", pattern: /-----BEGIN PRIVATE KEY-----/ },
];

const errors = [];

for (const check of checks) {
  if (!fs.existsSync(check.file)) {
    errors.push(`Falta ${check.file}`);
    continue;
  }

  const content = fs.readFileSync(check.file, "utf8");

  for (const expected of check.includes) {
    if (!content.includes(expected)) {
      errors.push(`${check.file} no contiene "${expected}"`);
    }
  }

  for (const forbidden of check.excludes ?? []) {
    if (content.includes(forbidden)) {
      errors.push(`${check.file} contiene "${forbidden}"`);
    }
  }

  for (const item of forbiddenPatterns) {
    if (item.pattern.test(content)) {
      errors.push(`${check.file} contiene ${item.label}`);
    }
  }
}

console.log("QA estatico");
console.log("-----------");

if (errors.length > 0) {
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log("OK: rutas, textos y archivos clave presentes.");
