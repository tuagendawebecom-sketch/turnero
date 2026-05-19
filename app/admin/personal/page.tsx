"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Card from "@/components/shared/Card";
import PageIntro from "@/components/shared/PageIntro";
import { getCurrentBusinessId } from "@/lib/business/current";
import {
  createBusinessStaff,
  deleteBusinessStaff,
  getAdminBusinessBranches,
  getAdminBusinessStaff,
  setBusinessStaffActiveState,
  updateBusinessStaff,
  type AdminBusinessBranch,
  type AdminBusinessStaff,
} from "@/lib/firebase/booking";

function StaffMetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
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

export default function PersonalPage() {
  const negocioId = useMemo(() => getCurrentBusinessId(), []);
  const [items, setItems] = useState<AdminBusinessStaff[]>([]);
  const [branches, setBranches] = useState<AdminBusinessBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState({
    nombre: "",
    rol: "",
    branchIds: [] as string[],
    activo: true,
  });

  const loadStaff = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setItems(await getAdminBusinessStaff(negocioId));
    } catch (err) {
      console.error("Error cargando personal:", err);
      setError("No se pudo cargar el personal.");
    } finally {
      setLoading(false);
    }
  }, [negocioId]);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const loadBranches = useCallback(async () => {
    try {
      setLoadingBranches(true);
      setBranches(await getAdminBusinessBranches(negocioId));
    } catch (err) {
      console.error("Error cargando sucursales para personal:", err);
      setError("No se pudieron cargar las sucursales.");
    } finally {
      setLoadingBranches(false);
    }
  }, [negocioId]);

  useEffect(() => {
    void loadBranches();
  }, [loadBranches]);

  const activeStaff = useMemo(
    () => items.filter((item) => item.activo).length,
    [items]
  );

  const inactiveStaff = items.length - activeStaff;
  const activeBranches = useMemo(
    () => branches.filter((branch) => branch.activo),
    [branches]
  );

  function getBranchNames(branchIds: string[]) {
    if (branches.length === 0) {
      return "Sin sucursales configuradas";
    }

    if (!branchIds.length) {
      return "Sin sucursal asignada";
    }

    const names = branchIds
      .map((branchId) => branches.find((branch) => branch.id === branchId)?.nombre)
      .filter(Boolean);

    return names.length > 0 ? names.join(", ") : "Sucursal no encontrada";
  }

  function toggleBranchInForm(branchId: string) {
    setForm((current) => ({
      ...current,
      branchIds: current.branchIds.includes(branchId)
        ? current.branchIds.filter((item) => item !== branchId)
        : [...current.branchIds, branchId],
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nombre = form.nombre.trim();
    const rol = form.rol.trim();

    if (!nombre) {
      setError("Ingresa el nombre del profesional.");
      return;
    }

    const activeBranchIds = new Set(
      branches.filter((branch) => branch.activo).map((branch) => branch.id)
    );
    const branchIds = form.branchIds.filter((branchId) =>
      activeBranchIds.has(branchId)
    );

    if (activeBranchIds.size > 0 && branchIds.length === 0) {
      setError("Elegí al menos una sucursal donde atiende este profesional.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await updateBusinessStaff({
          negocioId,
          staffId: editingId,
          nombre,
          rol,
          branchIds,
        });
      } else {
        await createBusinessStaff({
          negocioId,
          nombre,
          rol,
          branchIds,
          activo: form.activo,
        });
      }

      setSuccess(
        editingId
          ? "Profesional actualizado correctamente."
          : "Profesional creado correctamente."
      );
      setForm({ nombre: "", rol: "", branchIds: [], activo: true });
      setEditingId("");
      await loadStaff();
    } catch (err) {
      console.error("Error guardando personal:", err);
      setError("No se pudo guardar el profesional.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(item: AdminBusinessStaff) {
    setEditingId(item.id);
    setError("");
    setSuccess("");
    setForm({
      nombre: item.nombre,
      rol: item.rol ?? "",
      branchIds: item.branchIds ?? [],
      activo: item.activo,
    });
  }

  async function toggleActive(item: AdminBusinessStaff) {
    try {
      setBusyId(item.id);
      setError("");
      setSuccess("");
      await setBusinessStaffActiveState(negocioId, item.id, !item.activo);
      await loadStaff();
      setSuccess(
        item.activo
          ? "Profesional desactivado correctamente."
          : "Profesional activado correctamente."
      );
    } catch (err) {
      console.error("Error cambiando estado del personal:", err);
      setError("No se pudo cambiar el estado del profesional.");
    } finally {
      setBusyId("");
    }
  }

  async function removeStaff(item: AdminBusinessStaff) {
    const confirmed = window.confirm(`Eliminar a ${item.nombre}?`);

    if (!confirmed) {
      return;
    }

    try {
      setBusyId(item.id);
      setError("");
      setSuccess("");
      await deleteBusinessStaff(negocioId, item.id);
      await loadStaff();
      setSuccess("Profesional eliminado correctamente.");
    } catch (err) {
      console.error("Error eliminando personal:", err);
      setError("No se pudo eliminar el profesional.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <main>
      <div className="mb-7 md:mb-9">
        <PageIntro
          eyebrow="Admin / Personal"
          title="Personal y profesionales"
          description="Configura quienes pueden atender turnos. Si hay personal activo, el cliente podra elegir profesional al reservar."
        />
      </div>

      <Card className="mb-6 overflow-hidden border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(168,85,247,0.16),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))]">
        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-violet-200">
              Equipo de atención
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {activeStaff} profesional{activeStaff === 1 ? "" : "es"} activo
              {activeStaff === 1 ? "" : "s"} para recibir turnos.
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-300 sm:text-base sm:leading-7">
              Mantener esta lista ordenada ayuda a que el cliente elija con
              claridad quien lo atiende y evita turnos mal asignados.
            </p>
          </div>

          <a
            href="#nuevo-profesional"
            className="rounded-xl border border-white/10 bg-white px-4 py-3 text-center text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
          >
            Cargar profesional
          </a>
        </div>
      </Card>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <StaffMetricCard
          label="Total"
          value={items.length}
          detail="Personas cargadas en el negocio."
        />
        <StaffMetricCard
          label="Activos"
          value={activeStaff}
          detail="Aparecen en la reserva pública."
        />
        <StaffMetricCard
          label="Inactivos"
          value={inactiveStaff}
          detail="Quedan ocultos para el cliente final."
        />
      </div>

      <Card id="nuevo-profesional" className="mb-6 scroll-mt-24">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white sm:text-xl">
            {editingId ? "Editar profesional" : "Nuevo profesional"}
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Cargá nombre y especialidad tal como querés que aparezca en la
            reserva pública.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-200">
              Nombre
            </label>
            <input
              type="text"
              value={form.nombre}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  nombre: event.target.value,
                }))
              }
              placeholder="Ej: Matias"
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-200">
              Rol o especialidad
            </label>
            <input
              type="text"
              value={form.rol}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  rol: event.target.value,
                }))
              }
              placeholder="Ej: Barbero, estilista, doctora"
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
            />
          </div>

          <fieldset className="rounded-2xl border border-white/10 bg-white/5 p-4 md:col-span-2">
            <legend className="px-1 text-sm font-medium text-neutral-200">
              Sucursales donde atiende
            </legend>
            <p className="mt-1 text-xs leading-5 text-neutral-500">
              Un profesional solo aparecerá en la reserva de las sucursales que
              tenga asignadas.
            </p>
            {loadingBranches ? (
              <p className="mt-3 text-sm text-neutral-400">Cargando sucursales...</p>
            ) : activeBranches.length === 0 ? (
              <p className="mt-3 text-sm text-neutral-400">
                No hay sucursales activas. El profesional quedará disponible sin
                selección de sucursal.
              </p>
            ) : (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {activeBranches.map((branch) => (
                  <label
                    key={branch.id}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-neutral-950/60 p-3 text-sm text-neutral-200"
                  >
                    <input
                      type="checkbox"
                      checked={form.branchIds.includes(branch.id)}
                      onChange={() => toggleBranchInForm(branch.id)}
                      className="mt-1"
                    />
                    <span>
                      <span className="block font-semibold text-white">
                        {branch.nombre}
                      </span>
                      <span className="mt-1 block text-xs text-neutral-500">
                        {branch.direccion || "Sin dirección"}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          {!editingId ? (
            <label className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-200 md:col-span-2">
              <input
                type="checkbox"
                checked={form.activo}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    activo: event.target.checked,
                  }))
                }
              />
              Crear activo
            </label>
          ) : null}

          {error ? (
            <p className="text-sm text-red-400 md:col-span-2">{error}</p>
          ) : null}
          {success ? (
            <p className="text-sm text-emerald-400 md:col-span-2">
              {success}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black disabled:opacity-60 sm:w-auto"
            >
              {saving
                ? "Guardando..."
                : editingId
                  ? "Guardar cambios"
                  : "Crear profesional"}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId("");
                  setForm({ nombre: "", rol: "", branchIds: [], activo: true });
                }}
                className="w-full rounded-2xl border border-white/10 px-5 py-3 text-sm text-white sm:w-auto"
              >
                Cancelar
              </button>
            ) : null}
          </div>
        </form>
      </Card>

      <Card>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white sm:text-xl">
            Profesionales cargados
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Activa, edita o elimina profesionales desde una vista simple para
            celular.
          </p>
        </div>

        {loading ? (
          <p className="text-neutral-300">Cargando personal...</p>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 text-neutral-300">
            <p className="font-semibold text-white">Todavía no hay personal</p>
            <p className="mt-2 text-sm leading-6 text-neutral-400">
              Cargá al menos un profesional si querés que el cliente pueda
              elegir quien lo atiende.
            </p>
            <a
              href="#nuevo-profesional"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 sm:w-auto"
            >
              Cargar profesional
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-white">{item.nombre}</p>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          item.activo
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                            : "border-neutral-500/20 bg-neutral-500/10 text-neutral-300"
                        }`}
                      >
                        {item.activo ? "Activo" : "Inactivo"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-neutral-400">
                      {item.rol || "Sin especialidad"}
                    </p>
                    <p className="mt-1 text-sm text-neutral-500">
                      Sucursales: {getBranchNames(item.branchIds ?? [])}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      disabled={busyId === item.id}
                      className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActive(item)}
                      disabled={busyId === item.id}
                      className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {busyId === item.id
                        ? "Guardando..."
                        : item.activo
                          ? "Desactivar"
                          : "Activar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeStaff(item)}
                      disabled={busyId === item.id}
                      className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {busyId === item.id ? "Procesando..." : "Eliminar"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </main>
  );
}
