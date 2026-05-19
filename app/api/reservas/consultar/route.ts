import { NextResponse } from "next/server";
import { DEFAULT_BUSINESS_ID } from "@/lib/business/current";
import { findActivePublicReservationsByPhone } from "@/lib/firebase/public-reservations";
import { isClearlyValidPhone, normalizeComparablePhone } from "@/lib/phone";

type ConsultRequest = {
  negocioId?: unknown;
  telefono?: unknown;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as ConsultRequest;
  const telefono = typeof body.telefono === "string" ? body.telefono : "";
  const negocioId =
    typeof body.negocioId === "string" && body.negocioId.trim()
      ? body.negocioId.trim()
      : DEFAULT_BUSINESS_ID;

  if (!isClearlyValidPhone(telefono)) {
    return NextResponse.json(
      { error: "Ingresá un celular válido para consultar tu turno." },
      { status: 400 }
    );
  }

  const reservas = await findActivePublicReservationsByPhone(negocioId, telefono);

  return NextResponse.json({
    telefonoNormalizado: normalizeComparablePhone(telefono),
    reservas,
  });
}
