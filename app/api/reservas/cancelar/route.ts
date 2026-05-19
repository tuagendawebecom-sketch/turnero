import { NextResponse } from "next/server";
import { DEFAULT_BUSINESS_ID } from "@/lib/business/current";
import { cancelPublicReservationByPhone } from "@/lib/firebase/public-reservations";
import { isClearlyValidPhone } from "@/lib/phone";

type CancelRequest = {
  negocioId?: unknown;
  reservationId?: unknown;
  telefono?: unknown;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as CancelRequest;
  const telefono = typeof body.telefono === "string" ? body.telefono : "";
  const reservationId =
    typeof body.reservationId === "string" ? body.reservationId.trim() : "";
  const negocioId =
    typeof body.negocioId === "string" && body.negocioId.trim()
      ? body.negocioId.trim()
      : DEFAULT_BUSINESS_ID;

  if (!reservationId || !isClearlyValidPhone(telefono)) {
    return NextResponse.json(
      { error: "No pudimos identificar el turno a cancelar." },
      { status: 400 }
    );
  }

  try {
    await cancelPublicReservationByPhone({
      negocioId,
      reservationId,
      phone: telefono,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const userMessage =
      message === "RESERVATION_NOT_ACTIVE"
        ? "Ese turno ya está cancelado."
        : message === "RESERVATION_NOT_FUTURE"
          ? "Ese turno ya pasó y no se puede cancelar desde la web."
          : "No pudimos cancelar el turno. Revisá el celular o consultá por WhatsApp.";

    return NextResponse.json({ error: userMessage }, { status: 400 });
  }
}
