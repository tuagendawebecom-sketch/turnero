"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Card from "@/components/shared/Card";
import PageIntro from "@/components/shared/PageIntro";
import { getCurrentBusinessId } from "@/lib/business/current";
import {
  createExpense,
  deleteExpense,
  getAdminExpensesData,
  type AdminExpense,
  type AdminExpensesMetrics,
} from "@/lib/firebase/booking";

function getTodayDateKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function ExpenseMetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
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

export default function GastosPage() {
  const negocioId = useMemo(() => getCurrentBusinessId(), []);
  const [gastos, setGastos] = useState<AdminExpense[]>([]);
  const [metricas, setMetricas] = useState<AdminExpensesMetrics>({
    total: 0,
    mesActual: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [form, setForm] = useState({
    fecha: getTodayDateKey(),
    concepto: "",
    categoria: "General",
    monto: "",
  });

  const loadExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAdminExpensesData(negocioId);
      setGastos(data.gastos);
      setMetricas(data.metricas);
    } catch (err) {
      console.error("Error cargando gastos:", err);
      setError("No se pudieron cargar los gastos.");
    } finally {
      setLoading(false);
    }
  }, [negocioId]);

  useEffect(() => {
    void loadExpenses();
  }, [loadExpenses]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const monto = Number(form.monto);

    if (!form.concepto.trim()) {
      setError("Ingresa un concepto.");
      return;
    }

    if (!Number.isFinite(monto) || monto <= 0) {
      setError("Ingresa un monto valido.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await createExpense({
        negocioId,
        fecha: form.fecha,
        concepto: form.concepto.trim(),
        categoria: form.categoria.trim() || "General",
        monto,
      });
      setForm({
        fecha: getTodayDateKey(),
        concepto: "",
        categoria: "General",
        monto: "",
      });
      await loadExpenses();
      setSuccess("Gasto guardado correctamente.");
    } catch (err) {
      console.error("Error guardando gasto:", err);
      setError("No se pudo guardar el gasto.");
    } finally {
      setSaving(false);
    }
  }

  async function removeExpense(expense: AdminExpense) {
    const confirmed = window.confirm(`Eliminar el gasto "${expense.concepto}"?`);

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(expense.id);
      setError("");
      setSuccess("");
      await deleteExpense(negocioId, expense.id);
      await loadExpenses();
      setSuccess("Gasto eliminado correctamente.");
    } catch (err) {
      console.error("Error eliminando gasto:", err);
      setError("No se pudo eliminar el gasto.");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <main>
      <div className="mb-7 md:mb-9">
        <PageIntro
          eyebrow="Admin / Gastos"
          title="Gastos y egresos"
          description="Carga egresos simples para que el dashboard pueda mostrar un balance basico."
        />
      </div>

      <Card className="mb-6 overflow-hidden border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(239,68,68,0.14),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))]">
        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-red-200">
              Control simple de egresos
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Este mes cargaste {formatMoney(metricas.mesActual)} en gastos.
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-300 sm:text-base sm:leading-7">
              Registrá gastos básicos como alquiler, insumos, publicidad o
              servicios para que el dashboard muestre un balance más real.
            </p>
          </div>

          <a
            href="#nuevo-gasto"
            className="rounded-xl border border-white/10 bg-white px-4 py-3 text-center text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
          >
            Cargar gasto
          </a>
        </div>
      </Card>

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <ExpenseMetricCard
          label="Gastos totales"
          value={formatMoney(metricas.total)}
          detail="Todos los egresos cargados en el panel."
        />
        <ExpenseMetricCard
          label="Gastos del mes"
          value={formatMoney(metricas.mesActual)}
          detail="Impactan en el balance simple del dashboard."
        />
      </div>

      <Card id="nuevo-gasto" className="mb-6 scroll-mt-24">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white sm:text-xl">
            Nuevo gasto
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Carga el egreso apenas sucede para mantener el balance actualizado.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-200">
              Fecha
            </label>
            <input
              type="date"
              value={form.fecha}
              onChange={(event) =>
                setForm((current) => ({ ...current, fecha: event.target.value }))
              }
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-200">
              Concepto
            </label>
            <input
              type="text"
              value={form.concepto}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  concepto: event.target.value,
                }))
              }
              placeholder="Ej: Insumos"
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-200">
              Categoria
            </label>
            <input
              type="text"
              value={form.categoria}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  categoria: event.target.value,
                }))
              }
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-200">
              Monto
            </label>
            <input
              type="number"
              min="0"
              step="100"
              value={form.monto}
              onChange={(event) =>
                setForm((current) => ({ ...current, monto: event.target.value }))
              }
              placeholder="0"
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-white/20"
            />
          </div>

          {error ? (
            <p className="text-sm text-red-400 md:col-span-4">{error}</p>
          ) : null}
          {success ? (
            <p className="text-sm text-emerald-400 md:col-span-4">
              {success}
            </p>
          ) : null}

          <div className="md:col-span-4">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black disabled:opacity-60 sm:w-auto"
            >
              {saving ? "Guardando..." : "Guardar gasto"}
            </button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white sm:text-xl">
            Gastos cargados
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Historial simple de egresos para revisar desde el celular.
          </p>
        </div>

        {loading ? (
          <p className="text-neutral-300">Cargando gastos...</p>
        ) : gastos.length === 0 ? (
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 text-neutral-300">
            <p className="font-semibold text-white">Todavía no hay gastos</p>
            <p className="mt-2 text-sm leading-6 text-neutral-400">
              Carga el primer egreso para que el dashboard pueda calcular un
              balance mensual.
            </p>
            <a
              href="#nuevo-gasto"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 sm:w-auto"
            >
              Cargar primer gasto
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {gastos.map((expense) => (
              <div
                key={expense.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-white">
                      {expense.concepto}
                    </p>
                    <p className="mt-1 text-sm text-neutral-400">
                      {expense.fecha} - {expense.categoria}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <p className="font-semibold text-white">
                      {formatMoney(expense.monto)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeExpense(expense)}
                      disabled={deletingId === expense.id}
                      className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingId === expense.id ? "Eliminando..." : "Eliminar"}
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
