import type { Metadata } from "next";
import BookingFlow from "@/components/booking/BookingFlow";
import { DEFAULT_BUSINESS_ID } from "@/lib/business/current";
import { getPublicBookingInitialData } from "@/lib/business/public-server";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const initialData = await getPublicBookingInitialData(DEFAULT_BUSINESS_ID);
  const config = initialData?.config;
  const businessName = config?.nombreNegocio || "TuAgendaWeb";
  const title = config?.seoTitulo || `${businessName} | Reservá tu turno`;
  const description =
    config?.seoDescripcion ||
    config?.reservaSubtitulo ||
    "Reservá tu turno online de forma rápida y simple.";
  const icon = config?.faviconUrl || config?.logoUrl || "/icon.svg";

  return {
    title,
    description,
    icons: {
      icon,
      shortcut: icon,
    },
  };
}

export default async function ReservarPage() {
  const initialData = await getPublicBookingInitialData(DEFAULT_BUSINESS_ID);

  return (
    <main className="min-h-screen bg-neutral-950">
      <BookingFlow negocioId={DEFAULT_BUSINESS_ID} initialData={initialData} />
    </main>
  );
}
