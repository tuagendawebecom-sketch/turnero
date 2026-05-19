"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Card from "@/components/shared/Card";
import PageIntro from "@/components/shared/PageIntro";
import { getCurrentBusinessId } from "@/lib/business/current";
import {
  createBusinessBranch,
  deleteBusinessBranch,
  getAdminBusinessBranches,
  setBusinessBranchActiveState,
  updateBusinessBranch,
  type AdminBusinessBranch,
} from "@/lib/firebase/booking";

const INITIAL_FORM = {
  nombre: "",
  direccion: "",
  activo: true,
};

export default function SucursalesPage() {
  const negocioId = useMemo(() => getCurrentBusinessId(), []);
  const [items, setItems] = useState<AdminBusinessBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);

  const loadBranches = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setItems(await getAdminBusinessBranches(negocioId));
    } catch (err) {
      console.error("Error cargando sucursales:", err);
      setError("No se pudieron cargar las sucursales.");
    } finally {
      setLoading(false);
    }
  }, [negocioId]);

  useEffect(() => {
    void loadBranches();
  }, [loadBranches]);

  const activeItems = items.filter((item) => item.activo).length;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nombre = form.nombre.trim();
    const direccion = form.direccion.trim();

    if (!nombre) {
      setError("Ingresa el nombre de la sucursal.");
      return;
    }

    if (!direccion) {
      setError("Carga la dirección de la sucursal para evitar confusiones en la reserva.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await updateBusinessBranch({
          negocioId,
          branchId: editingId,
          nombre,
          direccion,
        });
        setSuccess("Sucursal actualizada correctamente.");
      } else {
        await createBusinessBranch({
          negocioId,
          nombre,
          direccion,
          activo: form.activo,
        });
        setSuccess("Sucursal creada correctamente.");
      }

      setForm(INITIAL_FORM);
      setEditingId("");
      await loadBranches();
    } catch (err) {
      console.error("Error guardando sucursal:", err);
      setError("No se pudo guardar la sucursal.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(item: AdminBusinessBranch) {
    setEditingId(item.id);
    setError("");
    setSuccess("");
    setForm({
      nombre: item.nombre,
      direccion: item.direccion ?? "",
      activo: item.activo,
    });
  }

  async function toggleActive(item: AdminBusinessBranch) {
    try {
      setBusyId(item.id);
      setError("");
      setSuccess("");
      await setBusinessBranchActiveState(negocioId, item.id, !item.activo);
      await loadBranches();
      setSuccess(
        item.activo
          ? "Sucursal desactivada correctamente."
          : "Sucursal activada correctamente."
      );
    } catch (err) {
      console.error("Error cambiando estado de sucursal:", err);
      setError("No se pudo cambiar el estado de la sucursal.");
    } finally {
      setBusyId("");
    }
  }

  async function removeBranch(item: AdminBusinessBranch) {
    const confirmed = window.confirm(`Eliminar la sucursal "${item.nombre}"?`);

    if (!confirmed) {
      return;
    }

    try {
      setBusyId(item.id);
      setError("");
      setSuccess("");
      await deleteBusinessBranch(negocioId, item.id);
      await loadBranches();
      setSuccess("Sucursal eliminada correctamente.");
    } catch (err) {
      console.error("Error eliminando sucursal:", err);
      setError("No se pudo eliminar la sucursal.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <main>
      <div className="mb-7 md:mb-9">
        <PageIntro
          eyebrow="Admin / Sucursales"
          title="Sucursales"
          description="Configura ubicaciones opcionales. Si hay sucursales activas, el cliente elige una antes de reservar."
        />
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-neutral-400">Total</p>
          <p className="mt-2 text-3xl font-bold text-white">{items.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-neutral-400">Activas</p>
          <p className="mt-2 text-3xl font-bold text-white">{activeItems}</p>
        </Card>
        <Card>
          <p className="text-sm text-neutral-400">Uso en reserva</p>
          <p className="mt-2 text-sm font-semibold text-white">
            {activeItems > 0 ? "Visible para clientes" : "Oculto automáticamente"}
          </p>
        </Card>
      </div>

      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-white">
          {editingId ? "Editar sucursal" : "Nueva sucursal"}
        </h2>
        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-neutral-200">
            Nombre
            <input
              type="text"
              value={form.nombre}
              onChange={(event) =>
                setForm((current) => ({ ...current, nombre: event.target.value }))
              }
              placeholder="Ej: Centro"
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-neutral-200">
            Dirección
            <input
              type="text"
              value={form.direccion}
              onChange={(event) =>
                setForm((current) => ({ ...current, direccion: event.target.value }))
              }
              placeholder="Ej: Av. Siempre Viva 123"
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
              required
            />
            <span className="text-xs font-normal text-neutral-500">
              Se muestra en la confirmación del turno cuando el cliente elige esta sucursal.
            </span>
          </label>
          {!editingId ? (
            <label className="flex items-center gap-2 text-sm font-medium text-neutral-200">
              <input
                type="checkbox"
                checked={form.activo}
                onChange={(event) =>
                  setForm((current) => ({ ...current, activo: event.target.checked }))
                }
              />
              Activa para reservas
            </label>
          ) : null}
          <div className="flex gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Guardando..." : editingId ? "Guardar cambios" : "Crear sucursal"}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId("");
                  setForm(INITIAL_FORM);
                }}
                className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white"
              >
                Cancelar
              </button>
            ) : null}
          </div>
        </form>
        {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}
        {success ? <p className="mt-4 text-sm text-emerald-300">{success}</p> : null}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-white">Sucursales cargadas</h2>
        {loading ? (
          <p className="mt-4 text-sm text-neutral-400">Cargando...</p>
        ) : items.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-400">
            No hay sucursales. La reserva seguirá funcionando sin pedir ubicación.
          </p>
        ) : (
          <div className="mt-5 grid gap-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-semibold text-white">{item.nombre}</p>
                    <p className="mt-1 text-sm text-neutral-400">
                      {item.direccion || "Sin dirección cargada"}
                    </p>
                    <p className="mt-2 text-xs text-neutral-500">
                      {item.activo ? "Activa en reservas" : "Oculta para clientes"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-white"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => toggleActive(item)}
                      className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {item.activo ? "Desactivar" : "Activar"}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => removeBranch(item)}
                      className="rounded-xl border border-red-500/20 px-4 py-2 text-sm font-semibold text-red-300 disabled:opacity-50"
                    >
                      Eliminar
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
