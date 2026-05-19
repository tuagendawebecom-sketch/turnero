"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Card from "@/components/shared/Card";
import PageIntro from "@/components/shared/PageIntro";
import {
  getAdminBookingReservations,
  getAdminClientsData,
  type AdminBookingReservation,
  type AdminClientItem,
  type AdminClientsMetrics,
} from "@/lib/firebase/booking";
import { getCurrentBusinessId } from "@/lib/business/current";

type ClientsState = {
  clientes: AdminClientItem[];
  metricas: AdminClientsMetrics;
  reservas: AdminBookingReservation[];
};

function getClientBadgeClasses(estado: string) {
  if (estado === "Activo") {
    return "border border-green-500/20 bg-green-500/15 text-green-300";
  }

  if (estado === "Nuevo") {
    return "border border-blue-500/20 bg-blue-500/15 text-blue-300";
  }

  return "border border-neutral-500/20 bg-neutral-500/15 text-neutral-300";
}

function getReservationStatusClasses(estado: string) {
  if (estado === "confirmado") {
    return "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300";
  }

  if (estado === "cancelado") {
    return "border border-red-500/20 bg-red-500/10 text-red-300";
  }

  return "border border-yellow-500/20 bg-yellow-500/10 text-yellow-300";
}

function formatFecha(fecha: string) {
  if (!fecha) {
    return "-";
  }

  const [year, month, day] = fecha.split("-");

  if (!year || !month || !day) {
    return fecha;
  }

  return `${day}/${month}/${year}`;
}

function normalizeWhatsappPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");

  if (!digits) {
    return "";
  }

  if (digits.startsWith("54")) {
    return digits;
  }

  if (digits.startsWith("0")) {
    return `54${digits.slice(1)}`;
  }

  return `54${digits}`;
}

function buildWhatsappUrl(nombre: string, telefono: string) {
  const normalizedPhone = normalizeWhatsappPhone(telefono);

  if (!normalizedPhone) {
    return "";
  }

  const firstName = nombre.trim().split(" ")[0] || "hola";
  const message = `Hola ${firstName}, te escribimos para ayudarte con tu próximo turno.`;
  const encodedMessage = encodeURIComponent(message);

  return `https://wa.me/${normalizedPhone}?text=${encodedMessage}`;
}

type ClientMetricCardProps = {
  label: string;
  value: number;
  detail?: string;
  tone?: "neutral" | "good" | "info";
};

function ClientMetricCard({
  label,
  value,
  detail,
  tone = "neutral",
}: ClientMetricCardProps) {
  const valueClass =
    tone === "good"
      ? "text-emerald-300"
      : tone === "info"
        ? "text-sky-300"
        : "text-white";

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <p className="text-sm text-neutral-400">{label}</p>
      <p className={`mt-2 text-2xl font-bold sm:text-3xl ${valueClass}`}>
        {value}
      </p>
      {detail ? (
        <p className="mt-2 text-xs leading-5 text-neutral-500">{detail}</p>
      ) : null}
    </div>
  );
}

export default function ClientesPage() {
  const [search, setSearch] = useState("");
  const [expandedClientId, setExpandedClientId] = useState("");
  const [data, setData] = useState<ClientsState>({
    clientes: [],
    metricas: {
      total: 0,
      activos: 0,
      nuevos: 0,
    },
    reservas: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const negocioId = useMemo(() => getCurrentBusinessId(), []);
  const loadClients = useCallback(async () => {
    if (!negocioId) {
      setError("No se pudo identificar el negocio actual.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [clientsData, reservas] = await Promise.all([
        getAdminClientsData(negocioId),
        getAdminBookingReservations(negocioId),
      ]);

      setData({
        clientes: clientsData.clientes,
        metricas: clientsData.metricas,
        reservas,
      });
    } catch (err) {
      console.error("Error cargando clientes:", err);
      setError("No se pudo cargar la base de clientes.");
    } finally {
      setLoading(false);
    }
  }, [negocioId]);

  useEffect(() => {
    void loadClients();
  }, [loadClients]);

  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return data.clientes;
    }

    return data.clientes.filter((cliente) => {
      const nombre = cliente.nombre?.toLowerCase() ?? "";
      const telefono = cliente.telefono?.toLowerCase() ?? "";

      return nombre.includes(query) || telefono.includes(query);
    });
  }, [data.clientes, search]);

  const reservationHistoryByPhone = useMemo(() => {
    const historyMap = new Map<string, AdminBookingReservation[]>();

    data.reservas.forEach((reserva) => {
      const telefono = reserva.telefono?.trim();

      if (!telefono) {
        return;
      }

      const existingReservations = historyMap.get(telefono) ?? [];
      existingReservations.push(reserva);
      historyMap.set(telefono, existingReservations);
    });

    historyMap.forEach((reservas, telefono) => {
      historyMap.set(
        telefono,
        [...reservas].sort((a, b) => b.fechaHora.localeCompare(a.fechaHora))
      );
    });

    return historyMap;
  }, [data.reservas]);

  const clientesRecurrentes = useMemo(() => {
    return data.clientes.filter((cliente) => cliente.turnos > 1).length;
  }, [data.clientes]);

  const clientesConWhatsapp = useMemo(() => {
    return data.clientes.filter((cliente) => normalizeWhatsappPhone(cliente.telefono))
      .length;
  }, [data.clientes]);

  const clientesParaRecontactar = useMemo(() => {
    return data.clientes.filter((cliente) => cliente.estado === "Nuevo").length;
  }, [data.clientes]);

  function handleToggleClient(clientId: string) {
    setExpandedClientId((currentValue) =>
      currentValue === clientId ? "" : clientId
    );
  }

  return (
    <main>
      <div className="mb-7 md:mb-9">
        <PageIntro
          eyebrow="Admin / Clientes"
          title="Base de clientes"
          description="Listado real de clientes del negocio con informacion util para seguimiento."
        />
      </div>

      {loading && (
        <Card>
          <p className="text-neutral-300">Cargando clientes...</p>
        </Card>
      )}

      {!loading && error && (
        <Card>
          <p className="text-red-300">{error}</p>
        </Card>
      )}

      {!loading && !error && (
        <>
          <Card className="mb-5 overflow-hidden border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.16),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] md:mb-7">
            <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-sky-200">
                  Clientes y seguimiento
                </p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {data.metricas.total} clientes registrados,{" "}
                  {clientesRecurrentes} recurrentes.
                </h2>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-300 sm:text-base sm:leading-7">
                  Usa esta base para encontrar clientes rápido, revisar su
                  historial y recontactar por WhatsApp desde el celular.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <a
                  href="#buscar-clientes"
                  className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                  Buscar cliente
                </a>
                <a
                  href="/admin/turnos#cargar-turno"
                  className="rounded-xl border border-white/10 bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
                >
                  Cargar turno
                </a>
              </div>
            </div>
          </Card>

          <div className="mb-5 grid grid-cols-2 gap-3 md:mb-7 md:grid-cols-4 md:gap-4">
            <ClientMetricCard
              label="Clientes totales"
              value={data.metricas.total}
              detail="Contactos detectados por teléfono."
            />
            <ClientMetricCard
              label="Recurrentes"
              value={clientesRecurrentes}
              detail="Clientes con más de un turno."
              tone="good"
            />
            <ClientMetricCard
              label="Nuevos"
              value={clientesParaRecontactar}
              detail="Clientes con un solo turno."
              tone="info"
            />
            <ClientMetricCard
              label="Con WhatsApp"
              value={clientesConWhatsapp}
              detail="Listos para contacto rápido."
            />
          </div>

          <Card id="buscar-clientes" className="mb-5 scroll-mt-24 md:mb-7">
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white sm:text-xl">
                  Buscar cliente
                </h2>
                <p className="mt-1 text-sm text-neutral-400">
                  Buscá por nombre o teléfono.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Ej: Juan o 3814000001"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-neutral-700"
                />

                <div className="text-sm text-neutral-400 md:text-right">
                  Resultados: {filteredClients.length}
                </div>
              </div>

              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
                >
                  Limpiar búsqueda
                </button>
              ) : null}
            </div>
          </Card>

          {filteredClients.length === 0 ? (
            <Card>
              <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 text-neutral-300">
                <p className="font-semibold text-white">Sin resultados</p>
                <p className="mt-2 text-sm leading-6 text-neutral-400">
                  No se encontraron clientes con esa búsqueda. Probá limpiar el
                  texto o crear un turno manual para registrar un nuevo cliente.
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Limpiar búsqueda
                  </button>
                  <a
                    href="/admin/turnos#cargar-turno"
                    className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
                  >
                    Cargar turno manual
                  </a>
                </div>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredClients.map((cliente) => {
                const isExpanded = expandedClientId === cliente.id;
                const historial =
                  reservationHistoryByPhone.get(cliente.telefono) ?? [];
                const whatsappUrl = buildWhatsappUrl(
                  cliente.nombre,
                  cliente.telefono
                );

                return (
                  <Card key={cliente.id}>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-4">
                        <button
                          type="button"
                          onClick={() => handleToggleClient(cliente.id)}
                          className="w-full text-left"
                        >
                          <div className="flex flex-col gap-4">
                            <div className="min-w-0">
                              <h3 className="text-lg font-semibold text-white">
                                {cliente.nombre}
                              </h3>
                              <p className="mt-1 break-words text-sm text-neutral-400">
                                {cliente.telefono}
                              </p>
                              <p className="mt-2 text-xs leading-5 text-neutral-500">
                                {cliente.turnos > 1
                                  ? "Cliente recurrente"
                                  : "Nuevo cliente para seguimiento"}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] lg:items-center">
                              <div className="rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3">
                                <p className="text-xs text-neutral-400">
                                  Última visita
                                </p>
                                <p className="mt-1 font-medium text-white">
                                  {cliente.ultimaVisita}
                                </p>
                              </div>

                              <div className="rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3">
                                <p className="text-xs text-neutral-400">
                                  Turnos
                                </p>
                                <p className="mt-1 font-medium text-white">
                                  {cliente.turnos}
                                </p>
                              </div>

                              <span
                                className={`inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-medium ${getClientBadgeClasses(
                                  cliente.estado
                                )}`}
                              >
                                {cliente.estado}
                              </span>

                              <span className="inline-flex items-center justify-center rounded-full border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-neutral-300">
                                {isExpanded
                                  ? "Ocultar historial"
                                  : "Ver historial"}
                              </span>
                            </div>
                          </div>
                        </button>

                        {whatsappUrl ? (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex w-full items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20 sm:w-auto"
                          >
                            WhatsApp
                          </a>
                        ) : null}
                      </div>

                      {cliente.observaciones ? (
                        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                          <p className="mb-1 text-sm text-neutral-400">
                            Observación
                          </p>
                          <p className="break-words text-neutral-200">
                            {cliente.observaciones}
                          </p>
                        </div>
                      ) : null}

                      {isExpanded ? (
                        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <h4 className="text-sm font-semibold uppercase tracking-[0.18em] text-neutral-400">
                                Historial de turnos
                              </h4>
                              <p className="mt-1 text-sm text-neutral-500">
                                Reservas reales del cliente.
                              </p>
                            </div>

                            <div className="text-sm text-neutral-400">
                              Total: {historial.length}
                            </div>
                          </div>

                          {historial.length === 0 ? (
                            <div className="rounded-xl border border-neutral-800 bg-black/20 p-4 text-neutral-300">
                              Este cliente todavía no tiene historial visible.
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {historial.map((reserva) => (
                                <div
                                  key={reserva.id}
                                  className="rounded-xl border border-neutral-800 bg-black/20 p-4"
                                >
                                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                    <div className="min-w-0">
                                      <p className="font-medium text-white">
                                        {reserva.servicioNombre || "Servicio"}
                                      </p>
                                      <p className="mt-1 text-sm text-neutral-400">
                                        {formatFecha(reserva.fecha)} -{" "}
                                        {reserva.horario || "-"}
                                      </p>
                                    </div>

                                    <span
                                      className={`w-fit rounded-full px-3 py-2 text-xs font-medium capitalize ${getReservationStatusClasses(
                                        reserva.estado
                                      )}`}
                                    >
                                      {reserva.estado}
                                    </span>
                                  </div>

                                  {reserva.observacion ? (
                                    <div className="mt-3 rounded-lg border border-neutral-800 bg-neutral-950 p-3">
                                      <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                                        Observación del turno
                                      </p>
                                      <p className="mt-1 break-words text-sm text-neutral-300">
                                        {reserva.observacion}
                                      </p>
                                    </div>
                                  ) : null}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </main>
  );
}
