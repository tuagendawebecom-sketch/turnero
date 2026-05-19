import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { normalizeComparablePhone } from "@/lib/phone";

export type PublicReservationStatus = "pendiente" | "confirmado" | "cancelado";

export type PublicReservation = {
  id: string;
  servicio: string;
  profesional: string;
  sucursal: string;
  direccionSucursal: string;
  fecha: string;
  hora: string;
  estado: PublicReservationStatus | string;
  nombre: string;
  telefono: string;
};

type ReservationDocument = {
  servicioNombre?: unknown;
  staffNombre?: unknown;
  branchNombre?: unknown;
  branchDireccion?: unknown;
  fecha?: unknown;
  horario?: unknown;
  fechaHora?: unknown;
  estado?: unknown;
  nombre?: unknown;
  telefono?: unknown;
  telefonoNormalizado?: unknown;
  staffId?: unknown;
  branchId?: unknown;
  duracionMin?: unknown;
  intervaloMin?: unknown;
};

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeNumber(value: unknown, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function hourToMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return Number.isFinite(hours) && Number.isFinite(minutes)
    ? hours * 60 + minutes
    : Number.NaN;
}

function minutesToHour(value: number) {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function buildOccupiedSlotHours(
  horario: string,
  duracionMin?: unknown,
  intervaloMin?: unknown
) {
  const startMinutes = hourToMinutes(horario);

  if (!Number.isFinite(startMinutes)) {
    return [];
  }

  const duration = Math.max(1, normalizeNumber(duracionMin, 30));
  const interval = Math.max(1, normalizeNumber(intervaloMin, 30));
  const hours: string[] = [];

  for (let offset = 0; offset < duration; offset += interval) {
    hours.push(minutesToHour(startMinutes + offset));
  }

  return hours;
}

function buildStaffSlotKey(staffId?: string) {
  const safeStaffId = normalizeText(staffId);
  return safeStaffId
    ? `staff-${safeStaffId.replace(/[^a-zA-Z0-9_-]/g, "_")}`
    : "general";
}

function buildBranchSlotKey(branchId?: string) {
  const safeBranchId = normalizeText(branchId);
  return safeBranchId
    ? `branch-${safeBranchId.replace(/[^a-zA-Z0-9_-]/g, "_")}`
    : "branch-general";
}

function buildOccupiedSlotDocId(
  fecha: string,
  horario: string,
  staffId?: string,
  branchId?: string
) {
  return `${fecha}__${buildBranchSlotKey(branchId)}__${buildStaffSlotKey(
    staffId
  )}__${horario.replace(":", "-")}`;
}

function buildDateTime(fecha: string, horario: string) {
  return `${fecha}T${horario}:00-03:00`;
}

function isFutureReservation(data: ReservationDocument) {
  const fecha = normalizeText(data.fecha);
  const horario = normalizeText(data.horario);

  if (!fecha || !horario) {
    return false;
  }

  return new Date(buildDateTime(fecha, horario)).getTime() > Date.now();
}

function isActiveReservation(data: ReservationDocument) {
  const estado = normalizeText(data.estado) || "pendiente";
  return estado === "pendiente" || estado === "confirmado";
}

function toPublicReservation(id: string, data: ReservationDocument): PublicReservation {
  return {
    id,
    servicio: normalizeText(data.servicioNombre) || "Servicio",
    profesional: normalizeText(data.staffNombre) || "Sin profesional asignado",
    sucursal: normalizeText(data.branchNombre),
    direccionSucursal: normalizeText(data.branchDireccion),
    fecha: normalizeText(data.fecha),
    hora: normalizeText(data.horario),
    estado: normalizeText(data.estado) || "pendiente",
    nombre: normalizeText(data.nombre) || "Sin nombre",
    telefono: normalizeText(data.telefono),
  };
}

export async function findActivePublicReservationsByPhone(
  negocioId: string,
  phone: string
) {
  const normalizedPhone = normalizeComparablePhone(phone);

  if (!negocioId || !normalizedPhone || normalizedPhone.length < 7) {
    return [];
  }

  const db = getAdminDb();
  const ref = db.collection("negocios").doc(negocioId).collection("reservas");
  const snapshot = await ref.get();

  return snapshot.docs
    .map((doc) => {
      const data = doc.data() as ReservationDocument;
      const storedPhone =
        normalizeText(data.telefonoNormalizado) ||
        normalizeComparablePhone(data.telefono);

      if (storedPhone !== normalizedPhone) {
        return null;
      }

      if (!isActiveReservation(data) || !isFutureReservation(data)) {
        return null;
      }

      return toPublicReservation(doc.id, data);
    })
    .filter((item): item is PublicReservation => Boolean(item))
    .sort((a, b) => `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`));
}

export async function cancelPublicReservationByPhone(input: {
  negocioId: string;
  reservationId: string;
  phone: string;
}) {
  const normalizedPhone = normalizeComparablePhone(input.phone);

  if (!input.negocioId || !input.reservationId || normalizedPhone.length < 7) {
    throw new Error("INVALID_CANCEL_REQUEST");
  }

  const db = getAdminDb();
  const reservationRef = db
    .collection("negocios")
    .doc(input.negocioId)
    .collection("reservas")
    .doc(input.reservationId);

  await db.runTransaction(async (transaction) => {
    const reservationSnap = await transaction.get(reservationRef);

    if (!reservationSnap.exists) {
      throw new Error("RESERVATION_NOT_FOUND");
    }

    const data = reservationSnap.data() as ReservationDocument;
    const storedPhone =
      normalizeText(data.telefonoNormalizado) || normalizeComparablePhone(data.telefono);

    if (storedPhone !== normalizedPhone) {
      throw new Error("RESERVATION_NOT_FOUND");
    }

    if (!isActiveReservation(data)) {
      throw new Error("RESERVATION_NOT_ACTIVE");
    }

    if (!isFutureReservation(data)) {
      throw new Error("RESERVATION_NOT_FUTURE");
    }

    const fecha = normalizeText(data.fecha);
    const horario = normalizeText(data.horario);
    const staffId = normalizeText(data.staffId);
    const branchId = normalizeText(data.branchId);
    const occupiedSlotHours = buildOccupiedSlotHours(
      horario,
      data.duracionMin,
      data.intervaloMin
    );

    transaction.update(reservationRef, {
      estado: "cancelado",
      cancelledAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    for (const slotHour of occupiedSlotHours) {
      const slotRef = db
        .collection("negocios")
        .doc(input.negocioId)
        .collection("horariosOcupados")
        .doc(buildOccupiedSlotDocId(fecha, slotHour, staffId, branchId));
      transaction.delete(slotRef);
    }

    const legacySlotRef = db
      .collection("negocios")
      .doc(input.negocioId)
      .collection("horariosOcupados")
      .doc(input.reservationId);
    transaction.delete(legacySlotRef);
  });
}
