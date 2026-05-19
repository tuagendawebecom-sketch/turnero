"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import PageIntro from "@/components/shared/PageIntro";
import Card from "@/components/shared/Card";
import {
  cancelBookingReservation,
  getAdminBookingDashboardData,
  getAdminExpensesData,
  type AdminBookingReservation,
  type AdminBookingMetrics,
  type AdminExpensesMetrics,
} from "@/lib/firebase/booking";
import { getCurrentBusinessId } from "@/lib/business/current";

type DashboardState = {
  reservas: AdminBookingReservation[];
  metricas: AdminBookingMetrics;
  gastosMetricas: AdminExpensesMetrics;
};

type ClientSummaryItem = {
  id: string;
  nombre: string;
  telefono: string;
  totalTurnos: number;
  ultimaFecha: string;
  ultimaFechaHora: string;
  ultimoServicio: string;
};

type TopServiceSummary = {
  nombre: string;
  total: number;
};

type PeakDaySummary = {
  fecha: string;
  total: number;
  label: string;
};

function getDateKeyFromDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTodayDateKey() {
  return getDateKeyFromDate(new Date());
}

function addDays(baseDate: Date, days: number) {
  const nextDate = new Date(baseDate);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function isDateKeyInRange(value: string, start: string, end: string) {
  if (!value) {
    return false;
  }

  return value >= start && value <= end;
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

function getEstadoClasses(estado: string) {
  if (estado === "confirmado") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";
  }

  if (estado === "cancelado") {
    return "border-red-500/20 bg-red-500/10 text-red-300";
  }

  return "border-yellow-500/20 bg-yellow-500/10 text-yellow-300";
}

function getRelativeDateLabel(fecha: string) {
  const today = getTodayDateKey();

  if (fecha === today) {
    return "Hoy";
  }

  const base = new Date(`${today}T00:00:00`);
  const target = new Date(`${fecha}T00:00:00`);

  const diffMs = target.getTime() - base.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    return "Mañana";
  }

  return formatFecha(fecha);
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}

function buildClientWhatsappHref(reserva: AdminBookingReservation) {
  const phone = normalizePhone(reserva.telefono || "");

  if (!phone) {
    return "";
  }

  const message = [
    `Hola ${reserva.nombre || ""}, te escribimos por tu turno.`,
    "",
    `Servicio: ${reserva.servicioNombre || "Servicio"}`,
    `Fecha: ${formatFecha(reserva.fecha)}`,
    `Hora: ${reserva.horario}`,
  ].join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function buildFollowUpWhatsappHref(client: ClientSummaryItem) {
  const phone = normalizePhone(client.telefono || "");

  if (!phone) {
    return "";
  }

  const message = [
    `Hola ${client.nombre || ""}, ¿cómo estás?`,
    "",
    "Te escribimos para recordarte que podés reservar tu próximo turno cuando quieras.",
    client.ultimoServicio
      ? `La última vez te atendiste por: ${client.ultimoServicio}.`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function parseReservaDateTime(reserva: AdminBookingReservation) {
  if (!reserva.fechaHora) {
    return new Date(0);
  }

  return new Date(reserva.fechaHora);
}

type DashboardMetricCardProps = {
  label: string;
  value: string | number;
  detail?: string;
  tone?: "neutral" | "good" | "danger";
};

function DashboardMetricCard({
  label,
  value,
  detail,
  tone = "neutral",
}: DashboardMetricCardProps) {
  const valueClass =
    tone === "good"
      ? "text-emerald-300"
      : tone === "danger"
        ? "text-red-300"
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

export default function AdminPage() {
  const [data, setData] = useState<DashboardState>({
    reservas: [],
    metricas: {
      total: 0,
      pendientes: 0,
      confirmados: 0,
      cancelados: 0,
      ingresosEstimados: 0,
    },
    gastosMetricas: {
      total: 0,
      mesActual: 0,
    },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelingReservationId, setCancelingReservationId] = useState("");
  const negocioId = useMemo(() => getCurrentBusinessId(), []);

  const loadDashboard = useCallback(async () => {
    if (!negocioId) {
      setError("No se pudo identificar el negocio actual.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [dashboardData, expensesData] = await Promise.all([
        getAdminBookingDashboardData(negocioId),
        getAdminExpensesData(negocioId),
      ]);
      setData({
        ...dashboardData,
        gastosMetricas: expensesData.metricas,
      });
    } catch (err) {
      console.error("Error cargando dashboard admin:", err);
      setError("No se pudo cargar el dashboard.");
    } finally {
      setLoading(false);
    }
  }, [negocioId]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  async function handleCancelReservation(reserva: AdminBookingReservation) {
    const confirmed = window.confirm(
      `Cancelar el turno de ${reserva.nombre || "este cliente"} el ${formatFecha(
        reserva.fecha
      )} a las ${reserva.horario}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancelingReservationId(reserva.id);
      setError("");

      if (!negocioId) {
        setError("No se pudo identificar el negocio actual.");
        return;
      }

      await cancelBookingReservation({
        negocioId,
        reservationId: reserva.id,
      });

      await loadDashboard();
    } catch (err) {
      console.error("Error cancelando reserva:", err);
      setError("No se pudo cancelar el turno.");
    } finally {
      setCancelingReservationId("");
    }
  }

  const today = new Date();
  const todayDateKey = getDateKeyFromDate(today);
  const currentMonthKey = todayDateKey.slice(0, 7);
  const next7DaysEndKey = getDateKeyFromDate(addDays(today, 6));

  const turnosHoy = useMemo(() => {
    return data.reservas.filter(
      (item) => item.fecha === todayDateKey && item.estado !== "cancelado"
    ).length;
  }, [data.reservas, todayDateKey]);

  const confirmadosHoy = useMemo(() => {
    return data.reservas.filter(
      (item) => item.fecha === todayDateKey && item.estado === "confirmado"
    ).length;
  }, [data.reservas, todayDateKey]);

  const confirmadosMesActual = useMemo(() => {
    return data.reservas.filter(
      (item) =>
        item.estado === "confirmado" && item.fecha.startsWith(currentMonthKey)
    );
  }, [currentMonthKey, data.reservas]);

  const ingresosMesActual = useMemo(() => {
    return confirmadosMesActual.reduce(
      (total, item) => total + Number(item.precioEstimado || 0),
      0
    );
  }, [confirmadosMesActual]);

  const ticketPromedioMes = useMemo(() => {
    if (!confirmadosMesActual.length) {
      return 0;
    }

    return ingresosMesActual / confirmadosMesActual.length;
  }, [confirmadosMesActual.length, ingresosMesActual]);

  const totalClientes = useMemo(() => {
    return new Set(
      data.reservas
        .map((item) => item.telefono?.trim())
        .filter((item) => typeof item === "string" && item.length > 0)
    ).size;
  }, [data.reservas]);

  const serviciosConReservas = useMemo(() => {
    return new Set(
      data.reservas
        .map((item) => item.servicioNombre?.trim())
        .filter((item) => typeof item === "string" && item.length > 0)
    ).size;
  }, [data.reservas]);

  const reservasConfirmadas = useMemo(() => {
    return data.reservas.filter((item) => item.estado === "confirmado");
  }, [data.reservas]);

  const proximosConfirmados = useMemo(() => {
    const now = new Date();

    return [...data.reservas]
      .filter((item) => {
        if (item.estado !== "confirmado" || !item.fechaHora) {
          return false;
        }

        return parseReservaDateTime(item).getTime() >= now.getTime();
      })
      .sort(
        (a, b) =>
          parseReservaDateTime(a).getTime() - parseReservaDateTime(b).getTime()
      );
  }, [data.reservas]);

  const confirmadosProximos7Dias = useMemo(() => {
    return reservasConfirmadas.filter((item) =>
      isDateKeyInRange(item.fecha, todayDateKey, next7DaysEndKey)
    ).length;
  }, [reservasConfirmadas, todayDateKey, next7DaysEndKey]);

  const servicioMasReservado = useMemo<TopServiceSummary | null>(() => {
    const counter = new Map<string, number>();

    for (const item of reservasConfirmadas) {
      const servicio = item.servicioNombre?.trim();

      if (!servicio) {
        continue;
      }

      counter.set(servicio, (counter.get(servicio) ?? 0) + 1);
    }

    let winner: TopServiceSummary | null = null;

    for (const [nombre, total] of counter.entries()) {
      if (!winner || total > winner.total) {
        winner = { nombre, total };
      }
    }

    return winner;
  }, [reservasConfirmadas]);

  const diaMasCargadoProximo = useMemo<PeakDaySummary | null>(() => {
    const counter = new Map<string, number>();

    for (const item of reservasConfirmadas) {
      if (!isDateKeyInRange(item.fecha, todayDateKey, next7DaysEndKey)) {
        continue;
      }

      counter.set(item.fecha, (counter.get(item.fecha) ?? 0) + 1);
    }

    let winner: { fecha: string; total: number } | null = null;

    for (const [fecha, total] of counter.entries()) {
      if (!winner || total > winner.total) {
        winner = { fecha, total };
      }
    }

    if (!winner) {
      return null;
    }

    return {
      fecha: winner.fecha,
      total: winner.total,
      label: getRelativeDateLabel(winner.fecha),
    };
  }, [reservasConfirmadas, todayDateKey, next7DaysEndKey]);

  const resumenRapido = useMemo(() => {
    if (confirmadosProximos7Dias === 0) {
      return "Todavía no tenés turnos confirmados para los próximos 7 días.";
    }

    if (servicioMasReservado && diaMasCargadoProximo) {
      return `Tenés ${confirmadosProximos7Dias} turnos confirmados en los próximos 7 días. ${servicioMasReservado.nombre} es tu servicio más reservado y ${diaMasCargadoProximo.label} viene siendo el día más cargado.`;
    }

    if (servicioMasReservado) {
      return `Tenés ${confirmadosProximos7Dias} turnos confirmados en los próximos 7 días. ${servicioMasReservado.nombre} es tu servicio más reservado hasta ahora.`;
    }

    return `Tenés ${confirmadosProximos7Dias} turnos confirmados en los próximos 7 días.`;
  }, [
    confirmadosProximos7Dias,
    servicioMasReservado,
    diaMasCargadoProximo,
  ]);

  const canceladosRecientes = useMemo(() => {
    return [...data.reservas]
      .filter((item) => item.estado === "cancelado")
      .sort(
        (a, b) =>
          parseReservaDateTime(b).getTime() - parseReservaDateTime(a).getTime()
      )
      .slice(0, 8);
  }, [data.reservas]);

  const proximosTurnosVisibles = useMemo(() => {
    return proximosConfirmados.slice(0, 8);
  }, [proximosConfirmados]);

  const clientSummary = useMemo(() => {
    const map = new Map<string, ClientSummaryItem>();

    reservasConfirmadas.forEach((item) => {
      const telefono = item.telefono?.trim();

      if (!telefono) {
        return;
      }

      const nombre = item.nombre?.trim() || "Sin nombre";
      const servicio = item.servicioNombre?.trim() || "Servicio";
      const fechaHora = item.fechaHora || `${item.fecha}T${item.horario}:00`;

      const existing = map.get(telefono);

      if (!existing) {
        map.set(telefono, {
          id: telefono,
          nombre,
          telefono,
          totalTurnos: 1,
          ultimaFecha: item.fecha,
          ultimaFechaHora: fechaHora,
          ultimoServicio: servicio,
        });
        return;
      }

      existing.totalTurnos += 1;

      if (fechaHora > existing.ultimaFechaHora) {
        existing.nombre = nombre;
        existing.ultimaFecha = item.fecha;
        existing.ultimaFechaHora = fechaHora;
        existing.ultimoServicio = servicio;
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      b.ultimaFechaHora.localeCompare(a.ultimaFechaHora)
    );
  }, [reservasConfirmadas]);

  const clientesNuevosRecientes = useMemo(() => {
    return clientSummary.filter((item) => item.totalTurnos === 1).slice(0, 6);
  }, [clientSummary]);

  const clientesParaSeguimiento = useMemo(() => {
    return clientSummary
      .filter(
        (item) => item.totalTurnos === 1 && item.ultimaFecha <= todayDateKey
      )
      .slice(0, 6);
  }, [clientSummary, todayDateKey]);

  const clientesSinRepetir = useMemo(() => {
    return clientSummary.filter((item) => item.totalTurnos === 1).length;
  }, [clientSummary]);

  const resumenSeguimiento = useMemo(() => {
    if (clientesSinRepetir === 0) {
      return "Todos los clientes registrados ya repitieron al menos una vez.";
    }

    return `Tenés ${clientesSinRepetir} cliente${
      clientesSinRepetir === 1 ? "" : "s"
    } que todavía no repitieron turno.`;
  }, [clientesSinRepetir]);

  const balanceSimple = ingresosMesActual - data.gastosMetricas.mesActual;
  const balanceTone = balanceSimple >= 0 ? "good" : "danger";

  return (
    <main>
      <div className="mb-7 md:mb-9">
        <PageIntro
          eyebrow="Panel del negocio"
          title="Dashboard del negocio"
          description="Vista rápida y real de la agenda para controlar turnos, cancelaciones, rendimiento simple y seguimiento comercial."
        />
      </div>

      {loading && (
        <Card>
          <p className="text-neutral-300">Cargando dashboard...</p>
        </Card>
      )}

      {!loading && error && (
        <Card>
          <p className="text-red-300">{error}</p>
        </Card>
      )}

      {!loading && !error && (
        <>
          <div className="mb-5 md:mb-7">
            <Card className="overflow-hidden border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.16),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))]">
              <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-200">
                    Resumen ejecutivo
                  </p>
                  <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Hoy tenés {turnosHoy} turno{turnosHoy === 1 ? "" : "s"} y{" "}
                    {proximosConfirmados.length} próximo
                    {proximosConfirmados.length === 1 ? "" : "s"} confirmado
                    {proximosConfirmados.length === 1 ? "" : "s"}.
                  </h2>
                  <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-300 sm:text-base sm:leading-7">
                    {resumenRapido}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                  <Link
                    href="/admin/turnos"
                    className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
                  >
                    Ver agenda
                  </Link>
                  <Link
                    href="/admin/servicios"
                    className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
                  >
                    Editar servicios
                  </Link>
                  <Link
                    href="/reservar"
                    target="_blank"
                    className="rounded-xl border border-white/10 bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
                  >
                    Ver web pública
                  </Link>
                </div>
              </div>
            </Card>
          </div>

          <div className="mb-5 grid gap-3 md:mb-7 md:grid-cols-2 md:gap-4 xl:grid-cols-4">
            <DashboardMetricCard
              label="Ingresos del mes"
              value={formatMoney(ingresosMesActual)}
              detail="Turnos confirmados con precio cargado."
              tone="good"
            />
            <DashboardMetricCard
              label="Gastos del mes"
              value={formatMoney(data.gastosMetricas.mesActual)}
              detail="Egresos cargados manualmente."
            />
            <DashboardMetricCard
              label="Ticket promedio"
              value={formatMoney(ticketPromedioMes)}
              detail="Promedio por turno confirmado."
            />
            <DashboardMetricCard
              label="Balance simple"
              value={formatMoney(balanceSimple)}
              detail="Ingresos menos gastos del mes."
              tone={balanceTone}
            />
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3 md:mb-7 md:gap-4 xl:grid-cols-5">
            <Card>
              <p className="mb-1 text-sm text-neutral-400">Turnos de hoy</p>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {turnosHoy}
              </p>
            </Card>

            <Card>
              <p className="mb-1 text-sm text-neutral-400">Turnos del mes</p>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {confirmadosMesActual.length}
              </p>
            </Card>

            <Card>
              <p className="mb-1 text-sm text-neutral-400">
                Próximos confirmados
              </p>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {proximosConfirmados.length}
              </p>
            </Card>

            <Card>
              <p className="mb-1 text-sm text-neutral-400">Cancelados</p>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {data.metricas.cancelados}
              </p>
            </Card>

            <Card>
              <p className="mb-1 text-sm text-neutral-400">Clientes únicos</p>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {totalClientes}
              </p>
            </Card>

            <Card>
              <p className="mb-1 text-sm text-neutral-400">
                Servicios activos
              </p>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {serviciosConReservas}
              </p>
            </Card>

            <Card className="col-span-2 xl:col-span-1">
              <p className="mb-1 text-sm text-neutral-400">Confirmados hoy</p>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {confirmadosHoy}
              </p>
            </Card>
          </div>

          <div className="mb-5 md:mb-7">
            <Card>
              <div className="mb-4 md:mb-5">
                <h2 className="text-lg font-semibold text-white sm:text-xl">
                  Rendimiento rápido
                </h2>
                <p className="mt-1 text-sm text-neutral-400">
                  Lectura simple para entender cómo viene la agenda y qué se
                  está moviendo más.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 sm:p-4">
                  <p className="text-sm text-neutral-400">Próximos 7 días</p>
                  <p className="mt-2 text-xl font-bold text-white sm:text-2xl">
                    {confirmadosProximos7Dias}
                  </p>
                  <p className="mt-2 text-xs text-neutral-500 sm:text-sm">
                    Confirmados entre hoy y los próximos 6 días.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3 sm:p-4">
                  <p className="text-sm text-neutral-400">Servicio líder</p>
                  <p className="mt-2 text-xl font-bold text-white sm:text-2xl">
                    {servicioMasReservado?.nombre || "Sin datos"}
                  </p>
                  <p className="mt-2 text-xs text-neutral-500 sm:text-sm">
                    {servicioMasReservado
                      ? `${servicioMasReservado.total} reservas confirmadas`
                      : "Todavía no hay reservas confirmadas suficientes."}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3 sm:p-4">
                  <p className="text-sm text-neutral-400">Día más cargado</p>
                  <p className="mt-2 text-xl font-bold text-white sm:text-2xl">
                    {diaMasCargadoProximo?.label || "Sin carga"}
                  </p>
                  <p className="mt-2 text-xs text-neutral-500 sm:text-sm">
                    {diaMasCargadoProximo
                      ? `${diaMasCargadoProximo.total} turnos confirmados`
                      : "No hay carga próxima registrada."}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3 sm:p-4">
                  <p className="text-sm text-neutral-400">Lectura rápida</p>
                  <p className="mt-2 text-xs leading-5 text-neutral-200 sm:text-sm sm:leading-6">
                    {resumenRapido}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="mb-5 md:mb-7">
            <Card>
              <div className="mb-4 md:mb-5">
                <h2 className="text-lg font-semibold text-white sm:text-xl">
                  Seguimiento comercial
                </h2>
                <p className="mt-1 text-sm text-neutral-400">
                  Clientes que todavía no repitieron y oportunidades simples de
                  recontacto.
                </p>
              </div>

              <div className="mb-5 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 sm:p-4">
                  <p className="text-sm text-neutral-400">Sin repetir</p>
                  <p className="mt-2 text-xl font-bold text-white sm:text-2xl">
                    {clientesSinRepetir}
                  </p>
                  <p className="mt-2 text-xs text-neutral-500 sm:text-sm">
                    Clientes con un solo turno confirmado.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3 sm:p-4">
                  <p className="text-sm text-neutral-400">Nuevos recientes</p>
                  <p className="mt-2 text-xl font-bold text-white sm:text-2xl">
                    {clientesNuevosRecientes.length}
                  </p>
                  <p className="mt-2 text-xs text-neutral-500 sm:text-sm">
                    Últimos clientes ingresados que todavía no repitieron.
                  </p>
                </div>

                <div className="col-span-2 rounded-xl border border-white/10 bg-white/5 p-3 sm:p-4 xl:col-span-1">
                  <p className="text-sm text-neutral-400">Lectura comercial</p>
                  <p className="mt-2 text-xs leading-5 text-neutral-200 sm:text-sm sm:leading-6">
                    {resumenSeguimiento}
                  </p>
                </div>
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <div>
                  <div className="mb-4">
                    <h3 className="text-base font-semibold text-white sm:text-lg">
                      Clientes nuevos recientes
                    </h3>
                    <p className="mt-1 text-sm text-neutral-400">
                      Lista rápida para detectar nuevos ingresos.
                    </p>
                  </div>

                  {clientesNuevosRecientes.length === 0 ? (
                    <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-neutral-300">
                      No hay clientes nuevos recientes para mostrar.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {clientesNuevosRecientes.map((client) => (
                        <div
                          key={`nuevo-${client.id}`}
                          className="rounded-xl border border-neutral-800 bg-neutral-950 p-4"
                        >
                          <p className="font-semibold text-white">
                            {client.nombre}
                          </p>
                          <p className="mt-1 break-words text-sm text-neutral-400">
                            {client.telefono}
                          </p>
                          <p className="mt-2 text-sm text-neutral-300">
                            Última visita: {formatFecha(client.ultimaFecha)}
                          </p>
                          <p className="mt-1 text-sm text-neutral-500">
                            Último servicio: {client.ultimoServicio}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="mb-4">
                    <h3 className="text-base font-semibold text-white sm:text-lg">
                      Clientes para seguimiento
                    </h3>
                    <p className="mt-1 text-sm text-neutral-400">
                      Contacto rápido por WhatsApp para incentivar una nueva
                      reserva.
                    </p>
                  </div>

                  {clientesParaSeguimiento.length === 0 ? (
                    <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-neutral-300">
                      No hay clientes para seguimiento en este momento.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {clientesParaSeguimiento.map((client) => {
                        const whatsappHref = buildFollowUpWhatsappHref(client);

                        return (
                          <div
                            key={`seguimiento-${client.id}`}
                            className="rounded-xl border border-neutral-800 bg-neutral-950 p-4"
                          >
                            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                              <div className="min-w-0">
                                <p className="font-semibold text-white">
                                  {client.nombre}
                                </p>
                                <p className="mt-1 break-words text-sm text-neutral-400">
                                  {client.telefono}
                                </p>
                                <p className="mt-2 text-sm text-neutral-300">
                                  Última visita: {formatFecha(client.ultimaFecha)}
                                </p>
                                <p className="mt-1 text-sm text-neutral-500">
                                  Último servicio: {client.ultimoServicio}
                                </p>
                              </div>

                              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                                {whatsappHref ? (
                                  <a
                                    href={whatsappHref}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex w-full items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20 sm:w-auto"
                                  >
                                    Escribir por WhatsApp
                                  </a>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-5 md:space-y-7">
            <Card>
              <div className="mb-4 flex flex-col gap-3 md:mb-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white sm:text-xl">
                    Próximos turnos confirmados
                  </h2>
                  <p className="mt-1 text-sm text-neutral-400">
                    Agenda inmediata con acceso rápido a WhatsApp y cancelación.
                  </p>
                </div>

                <div className="text-sm text-neutral-400">
                  Mostrando: {proximosTurnosVisibles.length}
                </div>
              </div>

              {proximosTurnosVisibles.length === 0 ? (
                <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-neutral-300">
                  Todavía no hay turnos confirmados próximos.
                </div>
              ) : (
                <div className="space-y-3">
                  {proximosTurnosVisibles.map((reserva) => {
                    const whatsappHref = buildClientWhatsappHref(reserva);

                    return (
                      <div
                        key={reserva.id}
                        className="rounded-xl border border-neutral-800 bg-neutral-950 p-4"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold text-white">
                                {reserva.nombre || "Sin nombre"}
                              </p>

                              <span
                                className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${getEstadoClasses(
                                  reserva.estado
                                )}`}
                              >
                                {reserva.estado}
                              </span>

                              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-neutral-300">
                                {getRelativeDateLabel(reserva.fecha)}
                              </span>
                            </div>

                            <p className="mt-2 text-sm text-neutral-300">
                              {reserva.servicioNombre || "Servicio"} -{" "}
                              {formatFecha(reserva.fecha)} - {reserva.horario}
                            </p>

                            <p className="mt-1 break-words text-sm text-neutral-500">
                              {reserva.telefono || "Sin teléfono"}
                            </p>

                            {reserva.observacion ? (
                              <div className="mt-3 rounded-lg border border-neutral-800 bg-black/20 p-3">
                                <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                                  Observación
                                </p>
                                <p className="mt-1 break-words text-sm text-neutral-300">
                                  {reserva.observacion}
                                </p>
                              </div>
                            ) : null}
                          </div>

                          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:justify-end">
                            {whatsappHref ? (
                              <a
                                href={whatsappHref}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex w-full items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20 sm:w-auto"
                              >
                                WhatsApp
                              </a>
                            ) : null}

                            <button
                              type="button"
                              onClick={() => handleCancelReservation(reserva)}
                              disabled={cancelingReservationId === reserva.id}
                              className="inline-flex w-full items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >
                              {cancelingReservationId === reserva.id
                                ? "Cancelando..."
                                : "Cancelar"}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card>
              <div className="mb-4 flex flex-col gap-3 md:mb-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white sm:text-xl">
                    Cancelados recientes
                  </h2>
                  <p className="mt-1 text-sm text-neutral-400">
                    Últimos turnos que fueron cancelados en la agenda.
                  </p>
                </div>

                <div className="text-sm text-neutral-400">
                  Total: {data.metricas.cancelados}
                </div>
              </div>

              {canceladosRecientes.length === 0 ? (
                <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-neutral-300">
                  Todavía no hay turnos cancelados.
                </div>
              ) : (
                <div className="space-y-3">
                  {canceladosRecientes.map((reserva) => (
                    <div
                      key={reserva.id}
                      className="rounded-xl border border-neutral-800 bg-neutral-950 p-4"
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-white">
                              {reserva.nombre || "Sin nombre"}
                            </p>

                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${getEstadoClasses(
                                reserva.estado
                              )}`}
                            >
                              {reserva.estado}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-neutral-300">
                            {reserva.servicioNombre || "Servicio"} -{" "}
                            {formatFecha(reserva.fecha)} - {reserva.horario}
                          </p>

                          <p className="mt-1 break-words text-sm text-neutral-500">
                            {reserva.telefono || "Sin teléfono"}
                          </p>
                        </div>
                      </div>

                      {reserva.observacion ? (
                        <div className="mt-3 rounded-lg border border-neutral-800 bg-black/20 p-3">
                          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                            Observación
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
            </Card>
          </div>
        </>
      )}
    </main>
  );
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}


