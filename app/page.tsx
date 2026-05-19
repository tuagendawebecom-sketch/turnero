import type { Metadata } from "next";
import BusinessLanding from "@/components/site/BusinessLanding";
import { DEFAULT_BUSINESS_ID } from "@/lib/business/current";
import { getPublicLandingInitialData } from "@/lib/business/public-server";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const initialData = await getPublicLandingInitialData(DEFAULT_BUSINESS_ID);
  const config = initialData?.config;
  const title =
    config?.seoTitulo ||
    (config?.nombreNegocio
      ? `${config.nombreNegocio} | Reservá tu turno`
      : "TuAgendaWeb | Turnos online");
  const description =
    config?.seoDescripcion ||
    config?.heroSubtitulo ||
    "Web comercial con sistema de turnos online para negocios.";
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

export default async function HomePage() {
  const initialData = await getPublicLandingInitialData(DEFAULT_BUSINESS_ID);

  return <BusinessLanding initialData={initialData} />;
}
