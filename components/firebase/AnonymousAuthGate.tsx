"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { auth } from "@/lib/firebase/auth-client";

type Props = {
  children: React.ReactNode;
};

export default function AnonymousAuthGate({ children }: Props) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let settled = false;

    const timeout = window.setTimeout(() => {
      if (settled) return;
      setError("La conexión está tardando más de lo normal.");
    }, 10000);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (!user) {
          await signInAnonymously(auth);
        }
        settled = true;
        window.clearTimeout(timeout);
        setError("");
        setReady(true);
      } catch (err) {
        console.error(err);
        settled = true;
        window.clearTimeout(timeout);
        setError(
          "No se pudo preparar la reserva. Revisá tu conexión e intentá nuevamente."
        );
      }
    });

    return () => {
      settled = true;
      window.clearTimeout(timeout);
      unsubscribe();
    };
  }, [retryKey]);

  if (ready) {
    return <>{children}</>;
  }

  return (
    <main className="px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-neutral-900 p-5 text-white shadow-2xl shadow-black/30">
        <div className="flex items-start gap-4">
          <span className="mt-1 h-3 w-3 shrink-0 animate-pulse rounded-full bg-emerald-400" />
          <div>
            <p className="text-base font-bold">
              {error ? "No pudimos conectar todavía" : "Preparando la reserva"}
            </p>
            <p className="mt-2 text-sm leading-6 text-neutral-400">
              {error ||
                "Estamos conectando la agenda para mostrar servicios y horarios disponibles."}
            </p>
          </div>
        </div>

        {!error ? (
          <div className="mt-5 grid gap-2">
            <span className="h-3 animate-pulse rounded-full bg-white/10" />
            <span className="h-3 w-2/3 animate-pulse rounded-full bg-white/10" />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setReady(false);
              setError("");
              setRetryKey((current) => current + 1);
            }}
            className="mt-5 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-neutral-950 transition hover:bg-neutral-200"
          >
            Reintentar
          </button>
        )}
      </div>
    </main>
  );
}
