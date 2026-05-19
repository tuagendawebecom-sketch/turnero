"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Card from "@/components/shared/Card";
import PageIntro from "@/components/shared/PageIntro";
import {
  cancelBookingReservation,
  createBookingReservation,
  getAdminAppointmentsData,
  getBookingBranches,
  getBookingServices,
  getBookingStaff,
  getBusinessGeneralConfig,
  type AdminAppointmentItem,
  type AdminAppointmentsMetrics,
} from "@/lib/firebase/booking";
import { getCurrentBusinessId } from "@/lib/business/current";
import { isClearlyValidPhone } from "@/lib/phone";
import type { BookingBranch, BookingService, BookingStaff } from "@/types/booking";

type TurnosState = {
  turnos: AdminAppointmentItem[];
  metricas: AdminAppointmentsMetrics;
};

type TurnosFilter = "todos" | "confirmado" | "pendiente" | "cancelado";

function getEstadoClasses(estado: string) {
  if (estado === "Confirmado") {
    return "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300";
  }

  if (estado === "Cancelado") {
    return "border border-red-500/20 bg-red-500/10 text-red-300";
  }

  return "border border-yellow-500/20 bg-yellow-500/10 text-yellow-300";
}

function getFilterButtonClasses(
  value: TurnosFilter,
  activeFilter: TurnosFilter
) {
  if (value === activeFilter) {
    return "border-white bg-white text-black";
  }

  return "border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-700";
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

function buildWhatsappUrl(cliente: string, telefono?: string) {
  if (!telefono) {
    return "";
  }

  const normalizedPhone = normalizeWhatsappPhone(telefono);

  if (!normalizedPhone) {
    return "";
  }

  const firstName = cliente.trim().split(" ")[0] || "hola";
  const message = `Hola ${firstName}, te escribimos por tu turno.`;
  const encodedMessage = encodeURIComponent(message);

  return `https://wa.me/${normalizedPhone}?text=${encodedMessage}`;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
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

function isValidTimeValue(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

type TurnosMetricCardProps = {
  label: string;
  value: number;
  detail?: string;
  tone?: "neutral" | "good" | "warning" | "danger";
};

function TurnosMetricCard({
  label,
  value,
  detail,
  tone = "neutral",
}: TurnosMetricCardProps) {
  const valueClass =
    tone === "good"
      ? "text-emerald-300"
      : tone === "warning"
        ? "text-yellow-300"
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

export default function TurnosPage() {
  const [data, setData] = useState<TurnosState>({
    turnos: [],
    metricas: {
      total: 0,
      pendientes: 0,
      confirmados: 0,
      cancelados: 0,
    },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState<TurnosFilter>("todos");
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [cancelingTurnoId, setCancelingTurnoId] = useState("");
  const [services, setServices] = useState<BookingService[]>([]);
  const [staff, setStaff] = useState<BookingStaff[]>([]);
  const [branches, setBranches] = useState<BookingBranch[]>([]);
  const [intervaloMin, setIntervaloMin] = useState(30);
  const [manualSaving, setManualSaving] = useState(false);
  const [manualForm, setManualForm] = useState({
    servicioId: "",
    branchId: "",
    staffId: "",
    fecha: "",
    horario: "",
    nombre: "",
    telefono: "",
    observacion: "",
  });
  const negocioId = useMemo(() => getCurrentBusinessId(), []);

  const loadTurnos = useCallback(async () => {
    if (!negocioId) {
      setError("No se pudo identificar el negocio actual.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const appointmentsData = await getAdminAppointmentsData(negocioId);
      setData(appointmentsData);
    } catch (err) {
      console.error("Error cargando turnos:", err);
      setError("No se pudo cargar la agenda.");
    } finally {
      setLoading(false);
    }
  }, [negocioId]);

  useEffect(() => {
    void loadTurnos();
  }, [loadTurnos]);

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      if (!negocioId) {
        return;
      }

      try {
        const [servicesData, staffData, branchesData, generalConfig] = await Promise.all([
          getBookingServices(negocioId),
          getBookingStaff(negocioId),
          getBookingBranches(negocioId),
          getBusinessGeneralConfig(negocioId),
        ]);

        if (cancelled) {
          return;
        }

        setServices(servicesData);
        setStaff(staffData);
        setBranches(branchesData);
        setIntervaloMin(Math.max(1, generalConfig.intervaloMin || 30));
      } catch (err) {
        console.error("Error cargando opciones de turnos:", err);

        if (!cancelled) {
          setError("No se pudieron cargar servicios, personal u horarios.");
        }
      }
    }

    void loadOptions();

    return () => {
      cancelled = true;
    };
  }, [negocioId]);

  async function handleCancelTurno(turno: AdminAppointmentItem) {
    const confirmed = window.confirm(
      `Cancelar el turno de ${turno.cliente || "este cliente"} el ${formatFecha(
        turno.fecha
      )} a las ${turno.hora}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancelingTurnoId(turno.id);
      setError("");

      if (!negocioId) {
        setError("No se pudo identificar el negocio actual.");
        return;
      }

      await cancelBookingReservation({
        negocioId,
        reservationId: turno.id,
      });

      await loadTurnos();
    } catch (err) {
      console.error("Error cancelando turno:", err);
      setError("No se pudo cancelar el turno.");
    } finally {
      setCancelingTurnoId("");
    }
  }

  function clearFilters() {
    setActiveFilter("todos");
    setSearch("");
    setSelectedDate("");
  }

  async function handleCreateManualTurno() {
    const service = services.find((item) => item.id === manualForm.servicioId);
    const branch = branches.find((item) => item.id === manualForm.branchId);
    const availableStaff =
      branches.length > 0 && branch
        ? staff.filter((item) => item.branchIds.includes(branch.id))
        : staff;
    const person = availableStaff.find((item) => item.id === manualForm.staffId);

    if (!service) {
      setError("Elegí un servicio para cargar el turno manual.");
      return;
    }

    if (branches.length > 0 && !branch) {
      setError("Elegí una sucursal para cargar el turno manual.");
      return;
    }

    if (availableStaff.length > 0 && !person) {
      setError("Elegí un profesional disponible en esa sucursal.");
      return;
    }

    if (!manualForm.fecha || !manualForm.horario || !manualForm.nombre.trim()) {
      setError("Completa fecha, horario y nombre del cliente.");
      return;
    }

    if (!isClearlyValidPhone(manualForm.telefono)) {
      setError("Ingresá el celular del cliente para cargar el turno.");
      return;
    }

    if (!isValidTimeValue(manualForm.horario)) {
      setError("Carga un horario valido con formato HH:MM.");
      return;
    }

    try {
      setManualSaving(true);
      setError("");

      await createBookingReservation({
        negocioId,
        servicioId: service.id,
        servicioNombre: service.nombre,
        precioEstimado: service.precio ?? 0,
        duracionMin: service.duracionMin,
        intervaloMin,
        staffId: person?.id ?? "",
        staffNombre: person?.nombre ?? "",
        branchId: branch?.id ?? "",
        branchNombre: branch?.nombre ?? "",
        branchDireccion: branch?.direccion ?? "",
        fecha: manualForm.fecha,
        horario: manualForm.horario,
        nombre: manualForm.nombre,
        telefono: manualForm.telefono,
        observacion: manualForm.observacion,
        origen: "manual",
      });

      setManualForm({
        servicioId: "",
        branchId: "",
        staffId: "",
        fecha: "",
        horario: "",
        nombre: "",
        telefono: "",
        observacion: "",
      });
      await loadTurnos();
    } catch (err) {
      console.error("Error creando turno manual:", err);
      setError(
        err instanceof Error && err.message === "BOOKING_SLOT_ALREADY_TAKEN"
          ? "Ese horario ya está ocupado."
          : err instanceof Error && err.message === "BOOKING_STAFF_INVALID_FOR_BRANCH"
            ? "Ese profesional no atiende en la sucursal elegida."
            : err instanceof Error && err.message === "BOOKING_STAFF_REQUIRED"
              ? "Elegí un profesional para esta sucursal."
              : err instanceof Error && err.message === "BOOKING_BRANCH_REQUIRED"
                ? "Elegí una sucursal."
                : err instanceof Error && err.message === "BOOKING_PHONE_REQUIRED"
                  ? "Ingresá el celular del cliente."
                : "No se pudo crear el turno manual."
      );
    } finally {
      setManualSaving(false);
    }
  }

  const filteredTurnos = useMemo(() => {
    const query = search.trim().toLowerCase();

    return data.turnos.filter((turno) => {
      const matchesEstado =
        activeFilter === "todos" || turno.estado === activeFilter;

      const matchesDate = !selectedDate || turno.fecha === selectedDate;

      const cliente = turno.cliente?.toLowerCase() ?? "";
      const telefono = turno.telefono?.toLowerCase() ?? "";
      const servicio = turno.servicio?.toLowerCase() ?? "";
      const sucursal = turno.sucursal?.toLowerCase() ?? "";

      const matchesSearch =
        !query ||
        cliente.includes(query) ||
        telefono.includes(query) ||
        servicio.includes(query) ||
        sucursal.includes(query);

      return matchesEstado && matchesDate && matchesSearch;
    });
  }, [activeFilter, data.turnos, search, selectedDate]);

  const turnosVisiblesActivos = useMemo(() => {
    return filteredTurnos.filter((turno) => turno.estado !== "cancelado").length;
  }, [filteredTurnos]);

  const manualBranch = branches.find((item) => item.id === manualForm.branchId);
  const manualAvailableStaff =
    branches.length > 0 && manualBranch
      ? staff.filter((item) => item.branchIds.includes(manualBranch.id))
      : staff;
  const manualBranchWithoutStaff = Boolean(
    branches.length > 0 &&
      manualBranch &&
      staff.length > 0 &&
      manualAvailableStaff.length === 0
  );

  const canCreateManualTurno =
    !manualSaving &&
    services.length > 0 &&
    Boolean(manualForm.servicioId) &&
    (branches.length === 0 || Boolean(manualForm.branchId)) &&
    (manualAvailableStaff.length === 0 || Boolean(manualForm.staffId)) &&
    Boolean(manualForm.fecha) &&
    Boolean(manualForm.horario) &&
    Boolean(manualForm.nombre.trim()) &&
    isClearlyValidPhone(manualForm.telefono);

  return (
    <main>
      <div className="mb-8 md:mb-10">
        <PageIntro
          eyebrow="Admin / Turnos"
          title="Gestión de turnos"
          description="Vista real de las reservas registradas en el negocio."
        />
      </div>

      {loading && (
        <Card>
          <p className="text-neutral-300">Cargando agenda...</p>
        </Card>
      )}

      {!loading && error && (
        <Card>
          <p className="text-red-300">{error}</p>
        </Card>
      )}

      {!loading && !error && (
        <>
          <Card className="mb-6 overflow-hidden border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.16),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] xl:mb-8">
            <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-sky-200">
                  Agenda operativa
                </p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {data.metricas.confirmados} turnos confirmados y{" "}
                  {data.metricas.pendientes} pendientes.
                </h2>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-300 sm:text-base sm:leading-7">
                  Usa esta pantalla para cargar turnos que llegan por mostrador,
                  revisar la agenda real, filtrar clientes y contactar por
                  WhatsApp sin salir del panel.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <a
                  href="#cargar-turno"
                  className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                  Cargar turno
                </a>
                <a
                  href="#agenda"
                  className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                  Ver agenda
                </a>
                <a
                  href="/reservar"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-white/10 bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
                >
                  Ver reserva pública
                </a>
              </div>
            </div>
          </Card>

          <Card id="cargar-turno" className="mb-6 scroll-mt-24 xl:mb-8">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-white sm:text-xl">
                Cargar turno manual
              </h2>
              <p className="mt-1 text-sm text-neutral-400">
                Para reservas que llegan por WhatsApp, teléfono o mostrador.
              </p>
            </div>

            {services.length === 0 ? (
              <div className="mb-4 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-sm leading-6 text-yellow-100">
                Todavía no hay servicios activos. Cargá al menos un servicio en
                Servicios para poder crear turnos manuales.
              </div>
            ) : null}

            <div className="grid gap-4 md:grid-cols-3">
              <label className="grid gap-2 text-sm font-medium text-neutral-200">
                Servicio
                <select
                  value={manualForm.servicioId}
                  onChange={(event) =>
                    setManualForm((current) => ({
                      ...current,
                      servicioId: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition focus:border-neutral-700"
                >
                  <option value="">Elegí un servicio</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.nombre} · {service.duracionMin} min ·{" "}
                      {formatCurrency(service.precio ?? 0)}
                    </option>
                  ))}
                </select>
              </label>

              {branches.length > 0 ? (
                <label className="grid gap-2 text-sm font-medium text-neutral-200">
                  Sucursal
                  <select
                    value={manualForm.branchId}
                    onChange={(event) =>
                      setManualForm((current) => ({
                        ...current,
                        branchId: event.target.value,
                        staffId: "",
                      }))
                    }
                    className="rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition focus:border-neutral-700"
                  >
                    <option value="">Elegí una sucursal</option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.direccion
                          ? `${branch.nombre} · ${branch.direccion}`
                          : branch.nombre}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              <label className="grid gap-2 text-sm font-medium text-neutral-200">
                Profesional
                <select
                  value={manualForm.staffId}
                  onChange={(event) =>
                    setManualForm((current) => ({
                      ...current,
                      staffId: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition focus:border-neutral-700"
                >
                  <option value="">
                    {manualAvailableStaff.length > 0
                      ? "Elegí un profesional"
                      : "Sin profesional asignado"}
                  </option>
                  {manualAvailableStaff.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.nombre}
                    </option>
                  ))}
                </select>
                {manualBranchWithoutStaff ? (
                  <span className="text-xs leading-5 text-neutral-400">
                    Esta sucursal no tiene profesionales asignados. El turno se
                    puede guardar sin profesional.
                  </span>
                ) : null}
              </label>

              <label className="grid gap-2 text-sm font-medium text-neutral-200">
                Fecha
                <input
                  type="date"
                  value={manualForm.fecha}
                  onChange={(event) =>
                    setManualForm((current) => ({
                      ...current,
                      fecha: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition focus:border-neutral-700"
                />
              </label>

              <label className="grid gap-2 text-sm font-medium text-neutral-200">
                Horario
                <input
                  type="time"
                  value={manualForm.horario}
                  onChange={(event) =>
                    setManualForm((current) => ({
                      ...current,
                      horario: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition focus:border-neutral-700"
                />
              </label>

              <label className="grid gap-2 text-sm font-medium text-neutral-200">
                Cliente
                <input
                  type="text"
                  value={manualForm.nombre}
                  onChange={(event) =>
                    setManualForm((current) => ({
                      ...current,
                      nombre: event.target.value,
                    }))
                  }
                  placeholder="Nombre del cliente"
                  className="rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-neutral-700"
                />
              </label>

              <label className="grid gap-2 text-sm font-medium text-neutral-200">
                Teléfono
                <input
                  type="tel"
                  required
                  value={manualForm.telefono}
                  onChange={(event) =>
                    setManualForm((current) => ({
                      ...current,
                      telefono: event.target.value,
                    }))
                  }
                  placeholder="Ej: 381..."
                  autoComplete="tel"
                  inputMode="tel"
                  className="rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-neutral-700"
                />
              </label>

              <label className="grid gap-2 text-sm font-medium text-neutral-200 md:col-span-2">
                Observación
                <input
                  type="text"
                  value={manualForm.observacion}
                  onChange={(event) =>
                    setManualForm((current) => ({
                      ...current,
                      observacion: event.target.value,
                    }))
                  }
                  placeholder="Notas opcionales"
                  className="rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-neutral-700"
                />
              </label>

              <button
                type="button"
                onClick={handleCreateManualTurno}
                disabled={!canCreateManualTurno}
                className="self-end rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {manualSaving ? "Guardando..." : "Guardar turno"}
              </button>
            </div>
          </Card>

          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:mb-8 xl:grid-cols-5">
            <TurnosMetricCard
              label="Turnos totales"
              value={data.metricas.total}
              detail="Reservas registradas en la agenda."
            />
            <TurnosMetricCard
              label="Confirmados"
              value={data.metricas.confirmados}
              detail="Turnos activos para atender."
              tone="good"
            />
            <TurnosMetricCard
              label="Pendientes"
              value={data.metricas.pendientes}
              detail="Reservas que requieren revisión."
              tone="warning"
            />
            <TurnosMetricCard
              label="Cancelados"
              value={data.metricas.cancelados}
              detail="Turnos anulados."
              tone={data.metricas.cancelados > 0 ? "danger" : "neutral"}
            />
            <TurnosMetricCard
              label="Visibles"
              value={turnosVisiblesActivos}
              detail="Resultados activos con filtros aplicados."
            />
          </div>

          <Card id="agenda" className="mb-6 scroll-mt-24 xl:mb-8">
            <div className="flex flex-col gap-5 md:gap-6">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm text-neutral-400">Agenda actual</p>
                  <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                    Turnos reales
                  </h2>
                </div>

                <div className="text-sm text-neutral-400">
                  Mostrando: {filteredTurnos.length}
                </div>
              </div>

              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:gap-3 sm:overflow-visible sm:pb-0">
                <button
                  type="button"
                  onClick={() => setActiveFilter("todos")}
                  className={`shrink-0 rounded-xl border px-4 py-3 text-sm font-medium transition ${getFilterButtonClasses(
                    "todos",
                    activeFilter
                  )}`}
                >
                  Todos
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFilter("confirmado")}
                  className={`shrink-0 rounded-xl border px-4 py-3 text-sm font-medium transition ${getFilterButtonClasses(
                    "confirmado",
                    activeFilter
                  )}`}
                >
                  Confirmados
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFilter("pendiente")}
                  className={`shrink-0 rounded-xl border px-4 py-3 text-sm font-medium transition ${getFilterButtonClasses(
                    "pendiente",
                    activeFilter
                  )}`}
                >
                  Pendientes
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFilter("cancelado")}
                  className={`shrink-0 rounded-xl border px-4 py-3 text-sm font-medium transition ${getFilterButtonClasses(
                    "cancelado",
                    activeFilter
                  )}`}
                >
                  Cancelados
                </button>
              </div>

              <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_auto]">
                <label className="grid gap-2 text-sm font-medium text-neutral-200">
                  Buscar
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cliente, teléfono o servicio"
                    className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-neutral-700"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-neutral-200">
                  Fecha
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(event) => setSelectedDate(event.target.value)}
                    className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-white outline-none transition focus:border-neutral-700"
                  />
                </label>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex w-full items-center justify-center self-end rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-sm font-medium text-neutral-300 transition hover:border-neutral-700 lg:w-auto"
                >
                  Limpiar filtros
                </button>
              </div>
            </div>
          </Card>

          {filteredTurnos.length === 0 ? (
            <Card>
              <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 text-neutral-300">
                <p className="font-semibold text-white">Sin resultados</p>
                <p className="mt-2 text-sm leading-6 text-neutral-400">
                  No hay turnos para los filtros seleccionados. Proba limpiar
                  filtros o cargar un turno manual si la reserva llego por otro
                  canal.
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Limpiar filtros
                  </button>
                  <a
                    href="#cargar-turno"
                    className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
                  >
                    Cargar turno manual
                  </a>
                </div>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredTurnos.map((turno) => {
                const whatsappUrl = buildWhatsappUrl(
                  turno.cliente,
                  turno.telefono
                );

                return (
                  <Card key={turno.id}>
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="grid gap-4 sm:grid-cols-3 sm:gap-5 lg:flex lg:min-w-0 lg:flex-1 lg:flex-row lg:items-center lg:gap-6">
                        <div className="min-w-0">
                          <p className="text-sm text-neutral-400">Fecha</p>
                          <p className="text-base font-semibold text-white">
                            {formatFecha(turno.fecha)}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm text-neutral-400">Hora</p>
                          <p className="text-lg font-semibold text-white">
                            {turno.hora}
                          </p>
                        </div>

                        <div className="min-w-0 sm:col-span-1 lg:min-w-0">
                          <p className="font-semibold text-white">
                            {turno.cliente}
                          </p>
                          <p className="mt-1 text-sm text-neutral-400">
                            {turno.servicio}
                          </p>
                          <p className="mt-1 text-sm text-neutral-500">
                            {turno.duracionMin} min
                            {turno.precioEstimado > 0
                              ? ` · ${formatCurrency(turno.precioEstimado)}`
                              : ""}
                          </p>
                          <p className="mt-1 text-sm text-neutral-500">
                            Profesional: {turno.profesional}
                          </p>
                          {branches.length > 0 ||
                          turno.sucursal !== "Sin sucursal" ? (
                            <p className="mt-1 text-sm text-neutral-500">
                              Sucursal: {turno.sucursal}
                            </p>
                          ) : null}
                          {turno.direccionSucursal ? (
                            <p className="mt-1 text-sm text-neutral-500">
                              Dirección: {turno.direccionSucursal}
                            </p>
                          ) : null}
                          <p className="mt-1 break-words text-sm text-neutral-500">
                            {turno.telefono || "Sin teléfono"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:justify-end">
                        <span
                          className={`inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-medium ${getEstadoClasses(
                            turno.estadoLabel
                          )}`}
                        >
                          {turno.estadoLabel}
                        </span>

                        {turno.estado !== "cancelado" ? (
                          <button
                            type="button"
                            onClick={() => handleCancelTurno(turno)}
                            disabled={cancelingTurnoId === turno.id}
                            className="inline-flex w-full items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                          >
                            {cancelingTurnoId === turno.id
                              ? "Cancelando..."
                              : "Cancelar"}
                          </button>
                        ) : null}

                        {whatsappUrl ? (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex w-full items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20 sm:w-auto"
                          >
                            WhatsApp
                          </a>
                        ) : (
                          <span className="inline-flex w-full items-center justify-center rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-sm text-neutral-500 sm:w-auto">
                            Sin teléfono
                          </span>
                        )}
                      </div>
                    </div>

                    {turno.observacion ? (
                      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                        <p className="mb-1 text-sm text-neutral-400">
                          Observación
                        </p>
                        <p className="break-words text-neutral-200">
                          {turno.observacion}
                        </p>
                      </div>
                    ) : null}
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

