"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Card from "@/components/shared/Card";
import PageIntro from "@/components/shared/PageIntro";
import { getCurrentBusinessId } from "@/lib/business/current";
import {
  createBookingService,
  deleteBookingService,
  getAdminBusinessServices,
  setBookingServiceActiveState,
  swapBookingServicesOrder,
  updateBookingService,
  type AdminBusinessService,
} from "@/lib/firebase/booking";

const INITIAL_FORM = {
  nombre: "",
  duracionMin: "30",
  precio: "0",
  activo: true,
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function MetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: number | string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <p className="text-sm text-neutral-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-white sm:text-3xl">{value}</p>
      <p className="mt-2 text-xs leading-5 text-neutral-500">{detail}</p>
    </div>
  );
}

export default function ServiciosPage() {
  const negocioId = useMemo(() => getCurrentBusinessId(), []);
  const [services, setServices] = useState<AdminBusinessService[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);

  const loadServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setServices(await getAdminBusinessServices(negocioId));
    } catch (err) {
      console.error("Error cargando servicios:", err);
      setError("No se pudieron cargar los servicios.");
    } finally {
      setLoading(false);
    }
  }, [negocioId]);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  const activeServices = services.filter((service) => service.activo).length;
  const inactiveServices = services.length - activeServices;
  const averagePrice =
    services.length > 0
      ? Math.round(
          services.reduce((total, service) => total + service.precio, 0) /
            services.length
        )
      : 0;

  function validateForm() {
    const nombre = form.nombre.trim();
    const duracionMin = Number(form.duracionMin);
    const precio = Number(form.precio);

    if (!nombre) {
      return "Ingresá el nombre del servicio.";
    }

    if (!Number.isFinite(duracionMin) || duracionMin <= 0) {
      return "La duración debe ser mayor a 0 minutos.";
    }

    if (!Number.isFinite(precio) || precio < 0) {
      return "El precio no puede ser negativo.";
    }

    return "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const nombre = form.nombre.trim();
    const duracionMin = Number(form.duracionMin);
    const precio = Number(form.precio);

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await updateBookingService(negocioId, editingId, {
          nombre,
          duracionMin,
          precio,
        });
        setSuccess("Servicio actualizado correctamente.");
      } else {
        await createBookingService({
          negocioId,
          nombre,
          duracionMin,
          precio,
          activo: form.activo,
        });
        setSuccess("Servicio creado correctamente.");
      }

      setEditingId("");
      setForm(INITIAL_FORM);
      await loadServices();
    } catch (err) {
      console.error("Error guardando servicio:", err);
      setError("No se pudo guardar el servicio.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(service: AdminBusinessService) {
    setEditingId(service.id);
    setSuccess("");
    setError("");
    setForm({
      nombre: service.nombre,
      duracionMin: String(service.duracionMin),
      precio: String(service.precio),
      activo: service.activo,
    });
  }

  function cancelEdit() {
    setEditingId("");
    setForm(INITIAL_FORM);
    setError("");
  }

  async function toggleActive(service: AdminBusinessService) {
    try {
      setBusyId(service.id);
      setError("");
      setSuccess("");
      await setBookingServiceActiveState(negocioId, service.id, !service.activo);
      await loadServices();
    } catch (err) {
      console.error("Error cambiando estado:", err);
      setError("No se pudo cambiar el estado del servicio.");
    } finally {
      setBusyId("");
    }
  }

  async function removeService(service: AdminBusinessService) {
    const confirmed = window.confirm(
      `¿Eliminar el servicio "${service.nombre}"? Esta acción no se puede deshacer.`
    );

    if (!confirmed) return;

    try {
      setBusyId(service.id);
      setError("");
      setSuccess("");
      await deleteBookingService(negocioId, service.id);
      if (editingId === service.id) {
        cancelEdit();
      }
      await loadServices();
      setSuccess("Servicio eliminado correctamente.");
    } catch (err) {
      console.error("Error eliminando servicio:", err);
      setError("No se pudo eliminar el servicio.");
    } finally {
      setBusyId("");
    }
  }

  async function moveService(service: AdminBusinessService, direction: "up" | "down") {
    const currentIndex = services.findIndex((item) => item.id === service.id);
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    const target = services[targetIndex];

    if (!target) return;

    try {
      setBusyId(service.id);
      setError("");
      setSuccess("");
      await swapBookingServicesOrder(
        negocioId,
        { id: service.id, orden: service.orden },
        { id: target.id, orden: target.orden }
      );
      await loadServices();
    } catch (err) {
      console.error("Error reordenando servicio:", err);
      setError("No se pudo cambiar el orden del servicio.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <main>
      <div className="mb-7 md:mb-9">
        <PageIntro
          eyebrow="Admin / Servicios"
          title="Servicios, precios y duración"
          description="Gestioná lo que el cliente puede reservar: nombre comercial, tiempo de atención, precio y visibilidad pública."
        />
      </div>

      <Card className="mb-6 overflow-hidden border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.16),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))]">
        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-200">
              Catálogo reservable
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {activeServices} servicio{activeServices === 1 ? "" : "s"} activo
              {activeServices === 1 ? "" : "s"} para vender online.
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-300 sm:text-base sm:leading-7">
              Mantené esta lista simple y clara. Cada servicio activo aparece en la página de reserva.
            </p>
          </div>

          <a
            href="#servicio-form"
            className="rounded-xl border border-white/10 bg-white px-4 py-3 text-center text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
          >
            Cargar servicio
          </a>
        </div>
      </Card>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <MetricCard label="Total" value={services.length} detail="Servicios cargados." />
        <MetricCard label="Activos" value={activeServices} detail="Visibles para reservar." />
        <MetricCard label="Precio promedio" value={formatPrice(averagePrice)} detail={`${inactiveServices} ocultos.`} />
      </div>

      <Card id="servicio-form" className="mb-6 scroll-mt-24">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white sm:text-xl">
            {editingId ? "Editar servicio" : "Nuevo servicio"}
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Usá nombres cortos y precios reales. La duración define qué horarios quedan bloqueados.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="service-name" className="mb-2 block text-sm font-medium text-neutral-200">
              Nombre del servicio
            </label>
            <input
              id="service-name"
              type="text"
              required
              autoComplete="off"
              value={form.nombre}
              onChange={(event) =>
                setForm((current) => ({ ...current, nombre: event.target.value }))
              }
              placeholder="Ej: Corte clásico"
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
            />
          </div>

          <div>
            <label htmlFor="service-duration" className="mb-2 block text-sm font-medium text-neutral-200">
              Duracion en minutos
            </label>
            <input
              id="service-duration"
              type="number"
              min="1"
              required
              inputMode="numeric"
              value={form.duracionMin}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  duracionMin: event.target.value,
                }))
              }
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
            />
          </div>

          <div>
            <label htmlFor="service-price" className="mb-2 block text-sm font-medium text-neutral-200">
              Precio
            </label>
            <input
              id="service-price"
              type="number"
              min="0"
              step="100"
              required
              inputMode="decimal"
              value={form.precio}
              onChange={(event) =>
                setForm((current) => ({ ...current, precio: event.target.value }))
              }
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
            />
          </div>

          {!editingId ? (
            <label className="inline-flex items-center gap-3 text-sm text-neutral-200 md:col-span-2">
              <input
                type="checkbox"
                checked={form.activo}
                onChange={(event) =>
                  setForm((current) => ({ ...current, activo: event.target.checked }))
                }
                className="h-4 w-4 rounded border-white/10 bg-white/5"
              />
              Crear como servicio activo
            </label>
          ) : null}

          {error ? (
            <p role="alert" aria-live="assertive" className="text-sm text-red-400 md:col-span-2">
              {error}
            </p>
          ) : null}
          {success ? (
            <p aria-live="polite" className="text-sm text-emerald-400 md:col-span-2">
              {success}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Guardando..." : editingId ? "Guardar cambios" : "Guardar servicio"}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/5"
              >
                Cancelar edición
              </button>
            ) : null}
          </div>
        </form>
      </Card>

      <Card>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white sm:text-xl">
            Servicios cargados
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Editá, ocultá, eliminá o reordená los servicios que aparecen en la reserva.
          </p>
        </div>

        {loading ? (
          <p className="text-neutral-300">Cargando servicios...</p>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="font-semibold text-white">Todavia no hay servicios cargados.</p>
            <p className="mt-2 text-sm leading-6 text-neutral-400">
              Carga el primer servicio para probar el flujo de reserva online desde cero.
            </p>
            <a
              href="#servicio-form"
              className="mt-4 inline-flex rounded-xl border border-white/10 bg-white px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
            >
              Cargar primer servicio
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {services.map((service, index) => (
              <article
                key={service.id}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-white">{service.nombre}</h3>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          service.activo
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-neutral-500/15 text-neutral-300"
                        }`}
                      >
                        {service.activo ? "Activo" : "Oculto"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-neutral-400">
                      {service.duracionMin} min · {formatPrice(service.precio)} · Orden {service.orden}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
                    <button
                      type="button"
                      onClick={() => moveService(service, "up")}
                      disabled={index === 0 || busyId === service.id}
                      className="rounded-xl border border-white/10 px-3 py-2 text-sm text-white transition hover:bg-white/5 disabled:opacity-40"
                    >
                      Subir
                    </button>
                    <button
                      type="button"
                      onClick={() => moveService(service, "down")}
                      disabled={index === services.length - 1 || busyId === service.id}
                      className="rounded-xl border border-white/10 px-3 py-2 text-sm text-white transition hover:bg-white/5 disabled:opacity-40"
                    >
                      Bajar
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(service)}
                      className="rounded-xl border border-white/10 px-3 py-2 text-sm text-white transition hover:bg-white/5"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActive(service)}
                      disabled={busyId === service.id}
                      className="rounded-xl border border-white/10 px-3 py-2 text-sm text-white transition hover:bg-white/5 disabled:opacity-40"
                    >
                      {service.activo ? "Ocultar" : "Activar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeService(service)}
                      disabled={busyId === service.id}
                      className="rounded-xl border border-red-500/25 px-3 py-2 text-sm text-red-300 transition hover:bg-red-500/10 disabled:opacity-40"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>
    </main>
  );
}
